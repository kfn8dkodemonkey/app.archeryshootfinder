import { compareShootDates, toShootDateKey } from "./shootDates.mjs"

export const GROUPED_SHOOT_INITIAL_LIMIT = 5

/** Keep long group schedules compact without changing the matching occurrence set. */
export function getInitialShootOccurrences(occurrences = [], showAll = false) {
  const safeOccurrences = Array.isArray(occurrences) ? occurrences : []
  return showAll ? safeOccurrences : safeOccurrences.slice(0, GROUPED_SHOOT_INITIAL_LIMIT)
}

/** A filtered match count must not make a multi-Shoot canonical group look standalone. */
export function hasSingleCanonicalShoot(canonicalShoots = []) {
  return Array.isArray(canonicalShoots) && canonicalShoots.length === 1
}

/**
 * Group occurrences only through an explicit ShootGroup identity.
 * Titles and matching venue/location text are never treated as relationships.
 */
export function groupShootOccurrences(shoots = []) {
  const groups = new Map()

  shoots.forEach((shoot, index) => {
    const groupId = getShootGroupId(shoot)
    const shootId = String(shoot?.shootId || shoot?.id || `occurrence-${index}`)
    const key = groupId ? `group-${groupId}` : `shoot-${shootId}-${index}`
    const existing = groups.get(key)

    if (existing) {
      existing.shoots.push(shoot)
      return
    }

    groups.set(key, {
      key,
      groupId: groupId || null,
      isExplicitGroup: Boolean(groupId),
      shoots: [shoot],
    })
  })

  return [...groups.values()]
}

export function getShootGroupId(shoot) {
  return String(shoot?.groupId || shoot?.group?.groupId || "").trim()
}

/** Find the true first start and final end across grouped occurrence intervals. */
export function getShootGroupDateBounds(shoots = []) {
  const occurrences = shoots
    .map(shoot => ({
      start: toShootDateKey(shoot?.date),
      end: toShootDateKey(shoot?.endDate) || toShootDateKey(shoot?.date),
    }))
    .filter(occurrence => occurrence.start)
  if (!occurrences.length) return { start: null, end: null }

  return {
    start: occurrences.reduce((earliest, occurrence) =>
      compareShootDates(occurrence.start, earliest) < 0 ? occurrence.start : earliest,
    occurrences[0].start),
    end: occurrences.reduce((latest, occurrence) =>
      occurrence.end && compareShootDates(occurrence.end, latest) > 0 ? occurrence.end : latest,
    occurrences[0].end || occurrences[0].start),
  }
}
