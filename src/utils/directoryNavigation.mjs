/** Read a canonical directory ID from its query parameter or matching hash. */
export function getRequestedDirectoryId(location, queryKey, hashPrefix) {
  const params = new URLSearchParams(location?.search || "")
  const queryId = params.get(queryKey)
  if (queryId?.trim()) return queryId.trim()

  const hash = typeof location?.hash === "string" ? location.hash : ""
  const prefix = `#${hashPrefix}`
  if (!hash.startsWith(prefix)) return ""

  const encodedId = hash.slice(prefix.length)
  try {
    return decodeURIComponent(encodedId).trim()
  } catch {
    return encodedId.trim()
  }
}

export function getDirectoryRecordHref(path, queryKey, hashPrefix, canonicalId) {
  const id = String(canonicalId || "").trim()
  if (!id) return path
  const encodedId = encodeURIComponent(id)
  return `${path}?${queryKey}=${encodedId}#${hashPrefix}${encodedId}`
}

/** Return the existing claimed-Venue Spotlight route, if Gatsby creates it. */
export function getVenueSpotlightHref(venue = {}) {
  const venueId = typeof venue.venueId === "string" ? venue.venueId.trim() : ""
  return venue.isClaimed === true && venueId ? `/venues/${venueId}` : ""
}
