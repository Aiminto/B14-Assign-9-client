const LOCAL_ORIGIN = "https://local.invalid"

export function safeLocalPath(raw: string | null | undefined): string | null {
  if (!raw?.startsWith("/") || raw.startsWith("//")) return null

  try {
    const destination = new URL(raw, LOCAL_ORIGIN)
    if (
      destination.origin !== LOCAL_ORIGIN ||
      destination.pathname.startsWith("//")
    ) {
      return null
    }

    return `${destination.pathname}${destination.search}${destination.hash}`
  } catch {
    return null
  }
}
