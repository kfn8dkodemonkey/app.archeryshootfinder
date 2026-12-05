const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

const makeUtcDate = (year, month, day) => {
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  date.setUTCHours(0, 0, 0, 0)
  return date
}

/** Parse canonical date-only values without interpreting them in a local timezone. */
export function parseShootDate(value) {
  if (typeof value !== "string") return null
  const match = DATE_ONLY_PATTERN.exec(value)
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const check = makeUtcDate(year, month, day)
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null
  return { year, month, day, key: value }
}

/** Convert a canonical date string or a local calendar Date to YYYY-MM-DD. */
export function toShootDateKey(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null
    return [String(value.getFullYear()).padStart(4, "0"), String(value.getMonth() + 1).padStart(2, "0"), String(value.getDate()).padStart(2, "0")].join("-")
  }
  return parseShootDate(value)?.key || null
}

export function getLocalTodayKey(now = new Date()) {
  return toShootDateKey(now)
}

/** Compare valid date-only values; invalid values sort after valid values. */
export function compareShootDates(a, b, direction = "asc") {
  const aKey = toShootDateKey(a)
  const bKey = toShootDateKey(b)
  if (aKey === bKey) return 0
  if (aKey == null) return bKey == null ? 0 : 1
  if (bKey == null) return -1
  const comparison = aKey < bKey ? -1 : 1
  return direction === "desc" ? -comparison : comparison
}

/** Shoots remain active through the inclusive end date (or start date). */
export function isShootCurrentOrUpcoming(shoot, today = getLocalTodayKey()) {
  const endKey = toShootDateKey(shoot?.endDate) || toShootDateKey(shoot?.date)
  const todayKey = toShootDateKey(today)
  return Boolean(endKey && todayKey && endKey >= todayKey)
}

const formatParts = (parts, includeYear = false) => {
  const date = makeUtcDate(parts.year, parts.month, parts.day)
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    ...(includeYear ? { year: "numeric" } : {}),
  }).format(date)
}

/** Return compact, timezone-stable parts for the Range Ready event date tile. */
export function formatShootDateBlock(start, end) {
  const startParts = parseShootDate(start)
  const endParts = parseShootDate(end || start) || startParts
  if (!startParts || !endParts || endParts.key < startParts.key) {
    return { month: "DATE", days: "Not provided", weekdays: "Not provided" }
  }

  const monthName = parts => new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
  }).format(makeUtcDate(parts.year, parts.month, parts.day)).toUpperCase()
  const weekdayName = parts => new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    weekday: "short",
  }).format(makeUtcDate(parts.year, parts.month, parts.day)).toUpperCase()
  const sameDay = startParts.key === endParts.key
  const sameMonth = startParts.year === endParts.year && startParts.month === endParts.month

  return {
    month: sameMonth ? monthName(startParts) : "DATE RANGE",
    isCrossMonth: !sameMonth,
    rangeLabel: sameMonth ? "" : formatShootDateRange(start, end),
    days: sameDay
      ? String(startParts.day)
      : sameMonth
      ? `${startParts.day}–${endParts.day}`
      : `${monthName(startParts)} ${startParts.day}–${monthName(endParts)} ${endParts.day}`,
    weekdays: sameDay
      ? weekdayName(startParts)
      : `${weekdayName(startParts)}–${weekdayName(endParts)}`,
  }
}

/** Compact timezone-stable month/year range for a grouped Shoot header tile. */
export function formatShootMonthBlock(start, end) {
  const startParts = parseShootDate(start)
  const endParts = parseShootDate(end || start)
  if (!startParts || !endParts || endParts.key < startParts.key) {
    return { months: "DATES", years: "Not provided" }
  }

  const monthName = parts => new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
  }).format(makeUtcDate(parts.year, parts.month, parts.day)).toUpperCase()
  const sameMonth = startParts.year === endParts.year && startParts.month === endParts.month
  const sameYear = startParts.year === endParts.year

  return {
    months: sameMonth ? monthName(startParts) : `${monthName(startParts)}–${monthName(endParts)}`,
    years: sameYear ? String(startParts.year) : `${startParts.year}–${endParts.year}`,
  }
}

/** Format a single-day or date range without timezone-dependent shifts. */
export function formatShootDateRange(start, end) {
  const startParts = parseShootDate(start)
  const endParts = parseShootDate(end || start)
  if (!startParts || !endParts) return "Not provided"
  if (startParts.key === endParts.key) return formatParts(startParts)
  if (startParts.year === endParts.year && startParts.month === endParts.month) {
    return `${formatParts(startParts)} - ${endParts.day}`
  }
  const crossesYear = startParts.year !== endParts.year
  return `${formatParts(startParts, crossesYear)} – ${formatParts(endParts, true)}`
}
