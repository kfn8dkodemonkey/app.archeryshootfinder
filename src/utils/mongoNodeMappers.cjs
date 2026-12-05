function mapVenueDocument(venue) {
  return {
    venueId: venue.venueId || String(venue._id),
    vname: venue.vname || venue.name,
    isClaimed:
      venue.isClaimed === true ||
      venue.isClaimed === "true" ||
      venue.isClaimed === 1 ||
      venue.isClaimed === "1",
    hours: Array.isArray(venue.hours)
      ? venue.hours
      : venue.hours && typeof venue.hours === "object"
      ? [venue.hours]
      : [],
    safetyEtiquette: Array.isArray(venue.safetyEtiquette)
      ? venue.safetyEtiquette
      : Array.isArray(venue.safteyEtiquette)
      ? venue.safteyEtiquette
      : [],
  }
}

function mapShootDocument(shoot) {
  const shootId = shoot.shootId == null ? "" : String(shoot.shootId).trim()
  if (!shootId) return null

  const venueId =
    typeof shoot.venueId === "string" ? shoot.venueId.trim() : null
  const associationId =
    typeof shoot.associationId === "string" ? shoot.associationId.trim() : null

  return {
    shootId,
    venueId: venueId || null,
    associationId: associationId || null,
    groupId: shoot.group?.groupId,
  }
}

function hasValidShootGroupIdentity(group) {
  return Boolean(
    typeof group?.groupId === "string" &&
      group.groupId.trim() &&
      typeof group.groupName === "string" &&
      group.groupName.trim()
  )
}

module.exports = {
  hasValidShootGroupIdentity,
  mapShootDocument,
  mapVenueDocument,
}
