const cleanIds = values => Array.isArray(values)
  ? [...new Set(values.filter(value => typeof value === "string").map(value => value.trim()).filter(Boolean))]
  : []

function resolveCanonicalAssociations(ids, linkedAssociations = []) {
  const linkedById = new Map(
    (Array.isArray(linkedAssociations) ? linkedAssociations : [])
      .filter(item => typeof item?.AssocID === "string")
      .map(item => [item.AssocID, item])
  )

  return cleanIds(ids).map(id => linkedById.get(id) || {
    AssocID: id,
    acronym: id,
    unresolved: true,
  })
}

export function getVenueSanctioningAssociations(venue = {}) {
  if (Array.isArray(venue.sanctioningAssociationIds)) {
    return resolveCanonicalAssociations(
      venue.sanctioningAssociationIds,
      venue.canonicalSanctioningAssociations
    )
  }

  const legacyAcronyms = cleanIds(venue.sanctioning)
  return legacyAcronyms.map(acronym =>
    venue.sanctioningAssociations?.find(item => item?.acronym === acronym) || {
      AssocID: acronym,
      acronym,
      unresolved: true,
    }
  )
}

export function getShootSanctioningAssociations(shoot = {}) {
  if (Array.isArray(shoot.sanctioningAssociationIds)) {
    return resolveCanonicalAssociations(
      shoot.sanctioningAssociationIds,
      shoot.sanctioningAssociations
    )
  }

  // Compatibility for pre-V2 records only; organizer associationId is never a sanctioner.
  return shoot.association ? [shoot.association] : []
}

export function getShootSanctioningAssociationIds(shoot = {}) {
  return getShootSanctioningAssociations(shoot).map(item => item.AssocID || item.acronym)
}

export function matchesShootSanctioningAssociation(shoot, associationId) {
  return getShootSanctioningAssociationIds(shoot).includes(associationId)
}

/** Return the organizer independently from the Shoot's sanctioning Associations. */
export function getShootOrganizerReference(shoot = {}) {
  const venueId = typeof shoot.venueId === "string" ? shoot.venueId.trim() : ""
  const associationId = typeof shoot.associationId === "string" ? shoot.associationId.trim() : ""
  if (Boolean(venueId) === Boolean(associationId)) return null
  return venueId
    ? { type: "venue", id: venueId }
    : { type: "association", id: associationId }
}

/** Return an organizer name only from the Shoot's canonical organizer relationship. */
export function getShootOrganizerLabel(shoot = {}) {
  const organizer = getShootOrganizerReference(shoot)
  if (organizer?.type === "venue") {
    const name = shoot.venue?.vname
    return typeof name === "string" && name.trim()
      ? name.trim()
      : "Venue name not listed"
  }

  if (organizer?.type === "association") {
    const association = shoot.organizingAssociation
    const name = association?.assocName || association?.acronym
    return typeof name === "string" && name.trim()
      ? name.trim()
      : "Association name not listed"
  }

  return "Organizer not listed"
}
