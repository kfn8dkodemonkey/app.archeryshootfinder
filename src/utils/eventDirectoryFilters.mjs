import { isShootCurrentOrUpcoming, toShootDateKey } from "./shootDates.mjs"
import { resolveShootLocation } from "./shootLocation.mjs"

export function filterCurrentShoots(shoots = [], today) {
  return shoots.filter(shoot => isShootCurrentOrUpcoming(shoot, today))
}

export function filterShootsByMode(shoots = [], mode = "events") {
  return shoots.filter(shoot => {
    const isDestination = shoot?.isDestination ?? shoot?.is_destination
    return mode === "destination"
      ? isDestination === true || isDestination === "true"
      : isDestination !== true && isDestination !== "true"
  })
}

export function filterShootsBySearch(shoots = [], query = "") {
  const normalizedQuery = String(query)
    .replace(/,/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim()
  if (!normalizedQuery) return shoots

  return shoots.filter(shoot => [
    shoot?.group?.groupName,
    shoot?.seriesName,
    shoot?.sname,
    shoot?.venue?.vname,
    shoot?.effectiveLocation?.address,
    shoot?.effectiveLocation?.city,
    shoot?.effectiveLocation?.state,
    shoot?.effectiveLocation?.zip,
  ].join(" ").toLowerCase().includes(normalizedQuery))
}

const shiftLocalDate = (dateKey, days) => {
  const [year, month, day] = dateKey.split("-").map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-")
}

export function getEventDateRange(selection, today = toShootDateKey(new Date())) {
  const todayKey = toShootDateKey(today)
  if (!todayKey || selection === "all" || !selection) return null

  if (selection === "next30") {
    return { start: todayKey, end: shiftLocalDate(todayKey, 29) }
  }

  if (selection === "weekend") {
    const [year, month, day] = todayKey.split("-").map(Number)
    const todayDate = new Date(year, month - 1, day)
    const weekday = todayDate.getDay()
    const saturdayOffset = weekday === 0 ? -1 : 6 - weekday
    const start = shiftLocalDate(todayKey, saturdayOffset)
    return { start, end: shiftLocalDate(start, 1) }
  }

  return null
}

/** Include a Shoot when its scheduled interval overlaps the selected range. */
export function filterShootsByDateRange(shoots = [], startDate, endDate) {
  const rangeStart = toShootDateKey(startDate)
  const rangeEnd = toShootDateKey(endDate)
  if (!rangeStart || !rangeEnd || rangeStart > rangeEnd) return []

  return shoots.filter(shoot => {
    const start = toShootDateKey(shoot?.date)
    const end = toShootDateKey(shoot?.endDate) || start
    return Boolean(start && end && start <= rangeEnd && end >= rangeStart)
  })
}

export function filterShootsByState(shoots = [], selectedState) {
  if (!selectedState) return shoots
  return shoots.filter(shoot => {
    const resolved = resolveShootLocation(shoot)
    if (resolved.provenance !== "event") return false
    const state = resolved.location?.state
    return String(state || "").trim().toUpperCase() === String(selectedState).trim().toUpperCase()
  })
}

export function getLocationRadius(locationMode) {
  if (locationMode === "local") return 25
  if (locationMode === "regional") return 50
  return null
}
