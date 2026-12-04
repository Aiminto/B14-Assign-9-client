"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { api, errorMessage } from "@/lib/api"

export interface UseApiResult<T> {
  data: T | null
  error: string | null
  isLoading: boolean
  /** Re-runs the request (after a mutation, say). */
  refetch: () => void
}

interface Result<T> {
  /** `${path}#${attempt}` the result belongs to, or `null` before any run. */
  key: string | null
  data: T | null
  error: string | null
}

/**
 * Minimal read hook over `lib/api`.
 *
 * Pass `null` to disable the request (e.g. while an id is still unknown).
 * The path is the full API path including any query string, so callers stay
 * in control of caching keys — build them with `toQuery()`.
 *
 * `isLoading` and `error` are derived from whether the latest result matches
 * the request currently being watched, rather than being written from inside
 * the effect. That means a path change reads as "loading" on the very render
 * that introduces it — no intermediate frame of stale state — and the effect
 * itself never has to reset anything.
 */
export function useApi<T>(path: string | null): UseApiResult<T> {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result<T>>({ key: null, data: null, error: null })
  const latest = useRef(0)

  const key = path === null ? null : `${path}#${attempt}`

  useEffect(() => {
    if (path === null) {
      // Disabling the hook retires any request still in the air, so its
      // response can never land on a path nobody is watching any more.
      latest.current += 1
      return
    }

    const ticket = ++latest.current

    api
      .get<T>(path)
      .then((value) => {
        if (latest.current !== ticket) return
        setResult({ key, data: value, error: null })
      })
      .catch((cause: unknown) => {
        if (latest.current !== ticket) return
        setResult({ key, data: null, error: errorMessage(cause, "Could not load data.") })
      })
  }, [path, attempt, key])

  const refetch = useCallback(() => setAttempt((n) => n + 1), [])

  const settled = result.key === key

  return {
    data: result.data,
    error: settled ? result.error : null,
    isLoading: key !== null && !settled,
    refetch,
  }
}
