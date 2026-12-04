# WedPlan — Client

Front end for **WedPlan**, a wedding marketplace where couples find and book
vendors and vendors list and manage their services. Built with the Next.js 16
App Router.

It talks to the Express + MongoDB API in `../assign-9-server` (default
`http://localhost:5000/api`) and shares the database named by the MongoDB
connection URI, where Better Auth stores its own collections.

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS v4, shadcn/ui primitives on **Base UI** |
| Motion | Framer Motion |
| Auth | Better Auth + `@better-auth/mongo-adapter` |
| Data | Server components for public reads, client `fetch` + `jose` JWT for authenticated reads |
| Toasts | Sonner (no `alert()`) |

## Getting started

Prerequisites: Node 20+, MongoDB on `localhost:27017`, and the API from
`../assign-9-server` already running on port **5000**.

```bash
cp .env.example .env   # then fill in the values
npm install
npm run dev            # http://localhost:3000
```

`.env`:

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Signs sessions and the HS256 JWT bridge. **Must be identical** to `assign-9-server/.env`. |
| `BETTER_AUTH_URL` | Public origin of this app (`http://localhost:3000`). |
| `NEXT_PUBLIC_APP_URL` | Public app origin for Stripe Checkout return URLs; set this to the deployed origin. Defaults to `http://localhost:3000`. |
| `MONGO_DB_AUTH_URI` | Optional full MongoDB connection URI for Better Auth; defaults to `MONGODB_URI`, then local MongoDB at `/assign-9`. The URI path selects the database. |
| `NEXT_PUBLIC_API_URL` | Express API base, no trailing slash. |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google OAuth credentials. |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | Optional GitHub OAuth credentials. |

## Scripts

```bash
npm run dev        # dev server on :3000
npm run build      # production build
npm run start      # serve the production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
npm run format     # prettier
```

## Project layout

```
app/
  (marketing)/     public: home, browse services, service details, payment, profile
  (auth)/          sign in / sign up
  (dashboard)/     vendor / customer / admin dashboards
  dashboard/       post-sign-in redirect that resolves the session to its role root
  api/auth/        Better Auth catch-all handler
  api/token/       mints the HS256 JWT the Express API expects
components/        shared UI + dashboard building blocks
hooks/             client data hooks
lib/               auth, session, API client, types, constants
```

### Routing and access control

`proxy.ts` guards `/vendor`, `/customer`, `/admin`, `/profile`, `/payment` and
`/services` on session-cookie presence, so unauthenticated requests never reach
a dashboard. Inside `(dashboard)`, `lib/session.ts` does the authoritative
check: `requireSession()` runs in the layout, `RoleGate` runs in each role's
layout, and `requireRole()` runs at the top of every page — **before** any data
fetch. A mismatched role is redirected to its own dashboard root, so editing
the URL by hand cannot reach another role's data, and the API independently
verifies the JWT on every request.

### Data fetching

Public pages (`/`, `/browse-services`, `/services/[id]`) fetch on the server
through `lib/server-api.ts`, so they render without a client round trip.
Authenticated pages use `hooks/use-api.ts` in the client with a Bearer JWT
minted by `/api/token`; `isLoading` and `error` are derived from whether the
latest response matches the request currently in flight.

## Notes

- **Image uploads (ImgBB)** and **Stripe** are configured server-side in
  `assign-9-server`. Unconfigured, the UI degrades gracefully: a URL field is
  offered instead of a file upload and checkout returns a toast.
- Admin accounts cannot be created through public registration — one has to be
  promoted from the database.
- When changing the MongoDB URI path from the legacy `assign-9` database,
  migrate existing auth records and verify the migration before directing
  login traffic to the new database.
- Next 16 blocks dev-only resources (including the HMR WebSocket) from origins
  other than `localhost`, so `next.config.ts` lists this machine's addresses in
  `allowedDevOrigins`. Remove that entry if you only ever open `localhost`.
