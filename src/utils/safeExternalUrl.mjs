/** Return a safe absolute HTTP(S) URL for a user-facing external link. */
export function safeExternalUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null
  try {
    const url = new URL(value.trim())
    if (!/^https?:$/.test(url.protocol) || url.username || url.password) return null
    return url.href
  } catch {
    return null
  }
}
