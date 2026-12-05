import { betterAuth } from "better-auth";
import { MongoClient, type Db } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { nextCookies } from "better-auth/next-js";
import {
    isPublicUserRole,
    userAdditionalFields,
} from "@/lib/auth-fields";

const MONGO_URI =
    process.env.MONGO_DB_AUTH_URI ||
    process.env.MONGODB_URI ||
    "mongodb://localhost:27017/assign-9";

/**
 * Better Auth and the Express API MUST resolve to the same database: the JWT
 * the API verifies carries Better Auth's user id, and `requireAuth` looks that
 * id up in the API's `user` collection. A URI with no database in its path
 * makes the driver silently fall back to `test`, after which every API call
 * answers 401 "User no longer exists" even though sign-in succeeded.
 *
 * Order: explicit env var → database named in the URI → the documented default
 * (what `assign-9-server`'s `MONGODB_URI` falls back to as well).
 *
 * The path is sliced out by hand rather than with `new URL()`: WHATWG `URL`
 * cannot parse multi-host Atlas URIs (`host1:27017,host2:27017` makes it
 * throw). Mirrors `assign-9-server/src/lib/db.ts`.
 */
function dbFromUri(uri: string): string | null {
    const withoutScheme = uri.replace(/^mongodb(\+srv)?:\/\//i, "");
    const pathStart = withoutScheme.indexOf("/");
    if (pathStart === -1) return null;
    return withoutScheme.slice(pathStart + 1).split(/[?#]/)[0] || null;
}

const MONGO_DB_NAME =
    process.env.MONGODB_DB_NAME || dbFromUri(MONGO_URI) || "assign-9";

/**
 * The MongoDB driver permanently closes its topology when a connection
 * attempt fails (a transient Atlas/network hiccup is enough) and never
 * reconnects: every later query then throws `MongoTopologyClosedError`, which
 * is what made sign-up / sign-in answer with a 500.
 *
 * To survive that we:
 *  1. keep a single client on `globalThis` so dev hot reloads don't leak
 *     clients (a new module instance reuses the running one), and
 *  2. detect a destroyed topology and transparently replace the client with a
 *     fresh one on the next use.
 *
 * `mongodbAdapter` captures the `db`/`client` it is given at creation time, so
 * both are handed over as proxies that always resolve to the current client.
 */
type MongoStore = {
    client: MongoClient;
    /** Set while a `connect()` attempt is in flight, cleared once it settles. */
    connecting: Promise<unknown> | null;
};

const globalForMongo = globalThis as typeof globalThis & {
    __hireloopMongo?: MongoStore;
};

function createStore(): MongoStore {
    const client = new MongoClient(MONGO_URI);
    const store: MongoStore = { client, connecting: null };
    store.connecting = client
        .connect()
        .catch((error) => {
            // Swallowed: the store is rebuilt on the next use, the failure
            // itself surfaces through the first query after it.
            console.error("[mongo] initial connection failed:", error);
        })
        .finally(() => {
            store.connecting = null;
        });
    return store;
}

function getStore(): MongoStore {
    const existing = globalForMongo.__hireloopMongo;
    if (!existing) {
        const store = createStore();
        globalForMongo.__hireloopMongo = store;
        return store;
    }

    const topology = (existing.client as unknown as {
        topology?: { isDestroyed?: () => boolean } | null;
    }).topology;

    // `isDestroyed()` is only true once the driver closed the client for good
    // (failed connect or `close()`); an in-flight connect stays "connecting".
    if (topology?.isDestroyed?.() && existing.connecting === null) {
        void existing.client.close().catch(() => undefined);
        const store = createStore();
        globalForMongo.__hireloopMongo = store;
        return store;
    }

    return existing;
}

function currentClient(): MongoClient {
    return getStore().client;
}

function currentDb(): Db {
    return getStore().client.db(MONGO_DB_NAME);
}

/** Resolves to the live client on every property access. */
const clientProxy = new Proxy({} as MongoClient, {
    get: (_target, property) => {
        const client = currentClient();
        const value = Reflect.get(client as object, property);
        return typeof value === "function" ? value.bind(client) : value;
    },
});

/** Resolves to a database of the live client on every property access. */
const dbProxy = new Proxy({} as Db, {
    get: (_target, property) => {
        const db = currentDb();
        const value = Reflect.get(db as object, property);
        return typeof value === "function" ? value.bind(db) : value;
    },
});

export const auth = betterAuth({
    baseURL: process.env.BETTER_AUTH_URL,

    emailAndPassword: {
        enabled: true,
    },

    user: {
        // Shared with the sign-up form + client types via lib/auth-fields.ts
        additionalFields: userAdditionalFields,
    },

    socialProviders: {
        ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
            ? {
                  google: {
                      clientId: process.env.GOOGLE_CLIENT_ID,
                      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
                  },
              }
            : {}),
        ...(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET
            ? {
                  github: {
                      clientId: process.env.GITHUB_CLIENT_ID,
                      clientSecret: process.env.GITHUB_CLIENT_SECRET,
                  },
              }
            : {}),
    },

    database: mongodbAdapter(dbProxy, {
        client: clientProxy,
        transaction: false,
    }),

    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    const { registrationRole, ...data } = user
                    return {
                        data: {
                            ...data,
                            role: isPublicUserRole(registrationRole)
                                ? registrationRole
                                : "customer",
                            isBlocked: false,
                        },
                    }
                },
            },
            update: {
                before: async (user) => {
                    const safe: Record<string, unknown> = {
                        ...(user as Record<string, unknown>),
                    }
                    delete safe.role
                    delete safe.registrationRole
                    delete safe.isBlocked
                    return { data: safe }
                },
            },
        },
    },

    plugins: [nextCookies()],
});
