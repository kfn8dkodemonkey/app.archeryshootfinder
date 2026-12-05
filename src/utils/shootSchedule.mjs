const clean = value => typeof value === "string" ? value.trim() : ""

const normalizeEntry = entry => ({
  date: clean(entry?.date),
  label: clean(entry?.label),
  startTime: clean(entry?.startTime),
  endTime: clean(entry?.endTime),
})

export function getShootSchedule(shoot = {}) {
  return Array.isArray(shoot.schedule)
    ? shoot.schedule.map(normalizeEntry).filter(entry => Object.values(entry).some(Boolean))
    : []
}

export function getSharedShootSchedule(shoots = []) {
  const schedules = shoots.map(getShootSchedule)
  if (!schedules.length || !schedules.some(schedule => schedule.length)) {
    return { status: "missing", schedule: [] }
  }
  const signature = schedule => JSON.stringify(schedule)
  const shared = schedules.every(schedule => schedule.length > 0) &&
    schedules.every(schedule => signature(schedule) === signature(schedules[0]))
  return shared
    ? { status: "shared", schedule: schedules[0] }
    : { status: "varies", schedule: [] }
}

export function formatScheduleTime(value) {
  const time = clean(value)
  const match = /^(\d{2}):(\d{2})$/.exec(time)
  if (!match) return ""
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return ""
  const period = hours >= 12 ? "PM" : "AM"
  const displayHours = hours % 12 || 12
  return `${displayHours}:${match[2]} ${period}`
}

export function formatScheduleDate(value) {
  const date = clean(value)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  if (!match) return ""
  const [, year, month, day] = match
  const parsed = new Date(Number(year), Number(month) - 1, Number(day))
  if (parsed.getFullYear() !== Number(year) || parsed.getMonth() !== Number(month) - 1 || parsed.getDate() !== Number(day)) return ""
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(parsed)
}

export function formatScheduleEntry(entry) {
  const label = clean(entry?.label)
  const date = formatScheduleDate(entry?.date)
  const startTime = formatScheduleTime(entry?.startTime)
  const endTime = formatScheduleTime(entry?.endTime)
  const time = startTime && endTime ? `${startTime}–${endTime}` : startTime || endTime
  return { label, date, time }
}
