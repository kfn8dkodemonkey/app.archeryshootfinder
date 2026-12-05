const hasText = value =>
  typeof value === "string" &&
  Boolean(value.trim()) &&
  !/^(?:tbd|not provided|unknown|n\/?a|not listed)$/i.test(value.trim())

export const hasValidLocationCoordinates = location => {
  if (!location || typeof location !== "object" || Array.isArray(location)) return false
  if (location.lat == null || location.lng == null || location.lat === "" || location.lng === "") return false

  const lat = Number(location.lat)
  const lng = Number(location.lng)
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  )
}

export const isValidDisplayLocation = location => {
  if (!location || typeof location !== "object" || Array.isArray(location)) return false
  return (
    [location.name, location.address, location.city, location.state, location.zip].some(hasText) ||
    hasValidLocationCoordinates(location)
  )
}

const firstValidLocation = locations => {
  if (!Array.isArray(locations)) return null
  return locations.find(isValidDisplayLocation) || null
}

/** Resolve one display location without mutating the Shoot's canonical eventLocation. */
export const resolveShootLocation = shoot => {
  if (!shoot || typeof shoot !== "object") {
    return { location: null, provenance: "unavailable" }
  }

  const eventLocation = [
    shoot.eventLocation,
    shoot.shootLocation,
    firstValidLocation(shoot.eventLocations),
  ].find(isValidDisplayLocation)

  if (eventLocation) return { location: eventLocation, provenance: "event" }

  const venueId = typeof shoot.venueId === "string" && shoot.venueId.trim()
  const associationId = typeof shoot.associationId === "string" && shoot.associationId.trim()

  if (Boolean(venueId) === Boolean(associationId)) {
    return { location: null, provenance: "unavailable" }
  }

  if (venueId && isValidDisplayLocation(shoot.venue?.location)) {
    return { location: shoot.venue.location, provenance: "organizingVenue" }
  }

  const organizingAssociation = shoot.organizingAssociation
  if (associationId && isValidDisplayLocation(organizingAssociation?.location)) {
    return { location: organizingAssociation.location, provenance: "organizingAssociation" }
  }

  return { location: null, provenance: "unavailable" }
}

export const getLocationProvenanceLabel = provenance => {
  if (provenance === "organizingVenue" || provenance === "organizingAssociation") {
    return "Host location — event site not confirmed."
  }
  return ""
}
