/**
 * HTTP layer for the WedPlan API.
 *
 * Authenticated calls obtain an HS256 JWT from `/api/token` (a Next route
 * handler that exchanges the Better Auth cookie) and send it as a Bearer
 * token. The server answers every route with
 * `{ success, data }` or `{ success, error }`, which this module unwraps.
 *
 * See `../../assign-9-server/README.md` for the full endpoint contract.
 */

import { API_URL } from "./constants"
import type { ApiEnvelope } from "./types"

/* --------------------------------------------------------------- errors */

export class ApiError extends Error {
  readonly status: number
  readonly details: unknown

  constructor(status: number, message: string, details?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.details = details
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

/** Human-readable message for any thrown value — safe to show in a toast. */
export function errorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (error instanceof Error && error.message) return error.message
  return fallback
}

/* ----------------------------------------------------------------- urls */

function joinUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  return `${API_URL.replace(/\/$/, "")}/${path.replace(/^\//, "")}`
}

function toQuery(params: Record<string, string | number | boolean | undefined | null>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue
    search.set(key, String(value))
  }
  const query = search.toString()
  return query ? `?${query}` : ""
}

/* --------------------------------------------------------------- tokens */

const TOKEN_ENDPOINT = "/api/token"

let cachedToken: string | null = null
let pendingToken: Promise<string | null> | null = null

async function requestToken(): Promise<string | null> {
  try {
    const res = await fetch(TOKEN_ENDPOINT, { credentials: "include", cache: "no-store" })
    if (!res.ok) return null
    const json = (await res.json()) as { token?: string }
    return typeof json.token === "string" ? json.token : null
  } catch {
    return null
  }
}

/** Drops the cached JWT so the next call mints a fresh one. */
export function invalidateToken(): void {
  cachedToken = null
  pendingToken = null
}

async function getToken(fresh = false): Promise<string | null> {
  if (fresh) invalidateToken()
  if (cachedToken) return cachedToken
  if (!pendingToken) {
    pendingToken = requestToken()
      .then((token) => {
        cachedToken = token
        return token
      })
      .finally(() => {
        pendingToken = null
      })
  }
  return pendingToken
}

/* ------------------------------------------------------------ responses */

async function toApiError(res: Response): Promise<ApiError> {
  let message = res.statusText || `Request failed (${res.status})`
  let details: unknown

  try {
    const json = (await res.json()) as { error?: unknown; details?: unknown }
    if (json && typeof json === "object") {
      if (typeof json.error === "string" && json.error) message = json.error
      if (json.details !== undefined) details = json.details
    }
  } catch {
    /* non-JSON body — keep the status text */
  }

  return new ApiError(res.status, message, details)
}

async function unwrap<T>(res: Response): Promise<T> {
  if (!res.ok) throw await toApiError(res)
  if (res.status === 204) return undefined as T

  const payload = (await res.json()) as ApiEnvelope<T> | T

  if (payload && typeof payload === "object" && "success" in payload) {
    const envelope = payload as ApiEnvelope<T>
    if (!envelope.success) {
      throw new ApiError(res.status, envelope.error, envelope.details)
    }
    return envelope.data
  }

  return payload as T
}

/* --------------------------------------------------------------- client */

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

export interface RequestOptions {
  method?: HttpMethod
  /** Plain objects are JSON-encoded; `FormData` is sent as-is. */
  body?: unknown
  headers?: Record<string, string>
  /** Attach the Bearer token (default `true`). */
  auth?: boolean
  signal?: AbortSignal
}

/**
 * Calls the Express API. On the first 401 the token is refreshed once and the
 * request retried, so an expired 24h JWT never surfaces to the UI.
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers = {}, auth = true, signal } = options

  const send = (token: string | null): Promise<Response> => {
    const finalHeaders: Record<string, string> = { ...headers }
    const isForm = typeof FormData !== "undefined" && body instanceof FormData

    if (body !== undefined && !isForm && !finalHeaders["Content-Type"]) {
      finalHeaders["Content-Type"] = "application/json"
    }
    if (auth && token) finalHeaders.Authorization = `Bearer ${token}`

    return fetch(joinUrl(path), {
      method,
      headers: finalHeaders,
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      signal,
      cache: "no-store",
    })
  }

  let token = auth ? await getToken() : null
  let res = await send(token)

  if (auth && res.status === 401) {
    const refreshed = await getToken(true)
    if (refreshed) {
      token = refreshed
      res = await send(token)
    }
  }

  return unwrap<T>(res)
}

/** Convenience helpers so call sites stay readable. */
export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: Omit<RequestOptions, "method" | "body">) =>
    apiFetch<T>(path, { ...options, method: "DELETE" }),
}

/* ------------------------------------------------------- server + upload */

/**
 * Unauthenticated fetch for Server Components (home, browse, details).
 * Never attaches a token — those routes are public on the server.
 */
export async function publicFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(joinUrl(path), { ...init, cache: "no-store" })
  return unwrap<T>(res)
}

/** `publicFetch` with query params built from an object. */
export function publicQuery<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined | null> = {},
  init?: RequestInit
): Promise<T> {
  return publicFetch<T>(`${path}${toQuery(params)}`, init)
}

/** Uploads one image to `POST /api/upload` and resolves its URL. */
export async function uploadImage(file: File): Promise<string> {
  const form = new FormData()
  form.append("image", file)
  const data = await apiFetch<{ url: string }>("/upload", {
    method: "POST",
    body: form,
  })
  return data.url
}

export { toQuery }
