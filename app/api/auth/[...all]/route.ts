import { toNextJsHandler } from "better-auth/next-js"

import { auth } from "@/lib/auth"

/** Mounts Better Auth at `/api/auth/*` (all verbs it needs). */
export const { GET, POST, PATCH, PUT, DELETE } = toNextJsHandler(auth)
