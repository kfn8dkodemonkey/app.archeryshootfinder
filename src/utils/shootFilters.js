// src/utils/shootFilters.js
import { getDistance } from "./distance"
import { hasValidLocationCoordinates, resolveShootLocation } from "./shootLocation.mjs"
import { compareShootDates } from "./shootDates.mjs"
import { filterShootsByDateRange } from "./eventDirectoryFilters.mjs"

/** Resolve the location an event should use across lists, filters, and maps. */
export const getEffectiveShootLocation = shoot => {
  return resolveShootLocation(shoot).location
}

/**
 * Safely extracts coordinates from either a Shoot layout or a Venue layout node object.
 */
const extractCoordinates = item => {
  if (!item) return null

  const isShoot = item.shootId != null || item.venue != null
  const location = isShoot ? getEffectiveShootLocation(item) : item.location

  if (!location) return null

  if (!hasValidLocationCoordinates(location)) return null

  return { lat: Number(location.lat), lng: Number(location.lng) }
}

export const filterByDateRange = (shoots, startDate, endDate) => {
  const filtered = filterShootsByDateRange(shoots, startDate, endDate)
  return filtered.sort((a, b) => compareShootDates(a.date, b.date))
}

/**
 * Polymorphic Distance Filter - Streamlined to process BOTH Shoots and Venues
 */
export const filterByDistance = (items = [], userLocation, maxMiles = 50) => {
  const userLat = Number(userLocation?.lat)
  const userLng = Number(userLocation?.lng)

  if (!Number.isFinite(userLat) || !Number.isFinite(userLng)) {
    return []
  }

  const nearby = items.filter(item => {
    const loc = extractCoordinates(item)
    if (!loc) return false
    return getDistance(userLocation, loc) <= maxMiles
  })

  return nearby
}
