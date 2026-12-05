import test from "node:test"
import assert from "node:assert/strict"
import {
  formatScheduleEntry,
  getSharedShootSchedule,
  getShootSchedule,
} from "./shootSchedule.mjs"

test("supports an individual Shoot schedule", () => {
  const shoot = { schedule: [{ date: "2027-03-06", label: "Registration", startTime: "08:00" }] }
  assert.equal(getSharedShootSchedule([shoot]).status, "shared")
  assert.deepEqual(getShootSchedule(shoot), [{
    date: "2027-03-06", label: "Registration", startTime: "08:00", endTime: "",
  }])
  assert.deepEqual(formatScheduleEntry(shoot.schedule[0]), {
    label: "Registration",
    date: "Mar 6, 2027",
    time: "8:00 AM",
  })
})

test("shares identical ordered schedules across a Series", () => {
  const schedule = [
    { date: "2027-03-06", label: "Shooting Line 1", startTime: "08:00", endTime: "12:00" },
    { date: "2027-03-07", label: "Shooting Line 2", startTime: "08:00", endTime: "12:00" },
  ]
  assert.deepEqual(getSharedShootSchedule([{ schedule }, { schedule: structuredClone(schedule) }]), {
    status: "shared",
    schedule,
  })
})

test("keeps different Series schedules at occurrence level", () => {
  assert.equal(getSharedShootSchedule([
    { schedule: [{ label: "Morning line", startTime: "08:00" }] },
    { schedule: [{ label: "Afternoon line", startTime: "13:00" }] },
  ]).status, "varies")
})

test("preserves alternative-date qualifiers, activity labels, and multiple activities", () => {
  const entries = [
    { label: "Saturday (alternative date)", date: "2027-03-06", startTime: "13:15", endTime: "16:45" },
    { label: "Shooting Line 2", startTime: "18:00" },
  ]
  assert.deepEqual(entries.map(formatScheduleEntry), [
    { label: "Saturday (alternative date)", date: "Mar 6, 2027", time: "1:15 PM–4:45 PM" },
    { label: "Shooting Line 2", date: "", time: "6:00 PM" },
  ])
})

test("does not infer missing schedule dates or times and hides empty entries", () => {
  assert.deepEqual(getShootSchedule({ schedule: [{ label: "Check-in" }, {}, null] }), [{
    date: "", label: "Check-in", startTime: "", endTime: "",
  }])
  assert.deepEqual(formatScheduleEntry({ label: "", date: "", startTime: "", endTime: "" }), {
    label: "", date: "", time: "",
  })
})

test("a missing Series schedule does not match a populated schedule", () => {
  assert.deepEqual(getSharedShootSchedule([
    { schedule: [{ label: "Open", startTime: "09:00" }] },
    {},
  ]), { status: "varies", schedule: [] })
  assert.deepEqual(getSharedShootSchedule([{}, { schedule: [] }]), { status: "missing", schedule: [] })
})
