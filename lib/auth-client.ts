
import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"
// Type-only import: pulls in the inferred additional-fields types without
// bundling the server auth instance (MongoDB client, secrets, ...) into the browser.
import type { auth } from "./auth"

/**
 * Tell the client about the extra `user` fields (e.g. `role`) defined on the
 * server config, so they are accepted and correctly typed on
 * `authClient.signUp.email` and returned on the session user.
 */
export const authClient = createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: process.env.BETTER_AUTH_URL,
    plugins: [inferAdditionalFields<typeof auth>()],
})

export const { signIn, signUp, signOut, useSession } = authClient;