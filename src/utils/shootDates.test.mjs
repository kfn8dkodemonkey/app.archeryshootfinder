import assert from "node:assert/strict"
import test from "node:test"
import {
  compareShootDates,
  formatShootDateRange,
  formatShootDateBlock,
  formatShootMonthBlock,
  getLocalTodayKey,
  isShootCurrentOrUpcoming,
  parseShootDate,
} from "./shootDates.mjs"

test("parses and formats a single-day event", () => {
  assert.deepEqual(parseShootDate("2026-06-04"), {
    year: 2026,
    month: 6,
    day: 4,
    key: "2026-06-04",
  })
  assert.equal(formatShootDateRange("2026-06-04"), "Jun 4")
})

test("formats multi-day events within and across months", () => {
  assert.equal(formatShootDateRange("2026-06-04", "2026-06-06"), "Jun 4 - 6")
  assert.equal(formatShootDateRange("2026-06-30", "2026-07-02"), "Jun 30 – Jul 2, 2026")
  assert.equal(formatShootDateRange("2027-07-31", "2027-08-01"), "Jul 31 – Aug 1, 2027")
})

test("formats Range Ready date blocks for single-day and multi-day events", () => {
  assert.deepEqual(formatShootDateBlock("2026-03-15"), {
    month: "MAR", isCrossMonth: false, rangeLabel: "", days: "15", weekdays: "SUN",
  })
  assert.deepEqual(formatShootDateBlock("2026-03-15", "2026-03-16"), {
    month: "MAR", isCrossMonth: false, rangeLabel: "", days: "15–16", weekdays: "SUN–MON",
  })
  assert.deepEqual(formatShootDateBlock("2026-03-31", "2026-04-02"), {
    month: "DATE RANGE", isCrossMonth: true, rangeLabel: "Mar 31 – Apr 2, 2026",
    days: "MAR 31–APR 2", weekdays: "TUE–THU",
  })
  assert.deepEqual(formatShootDateBlock("2027-07-31", "2027-08-01"), {
    month: "DATE RANGE", isCrossMonth: true, rangeLabel: "Jul 31 – Aug 1, 2027",
    days: "JUL 31–AUG 1", weekdays: "SAT–SUN",
  })
})

test("formats grouped month/year tiles across boundaries", () => {
  assert.deepEqual(formatShootMonthBlock("2027-01-16", "2027-02-28"), {
    months: "JAN–FEB",
    years: "2027",
  })
  assert.deepEqual(formatShootMonthBlock("2027-01-16", "2027-01-30"), {
    months: "JAN",
    years: "2027",
  })
  assert.deepEqual(formatShootMonthBlock("2026-12-31", "2027-01-02"), {
    months: "DEC–JAN",
    years: "2026–2027",
  })
  assert.deepEqual(formatShootMonthBlock("invalid", "2027-01-02"), {
    months: "DATES",
    years: "Not provided",
  })
})

test("includes the end date when determining whether a shoot is current", () => {
  const shoot = { date: "2026-06-04", endDate: "2026-06-06" }
  assert.equal(isShootCurrentOrUpcoming(shoot, "2026-06-06"), true)
  assert.equal(isShootCurrentOrUpcoming(shoot, "2026-06-07"), false)
  assert.equal(isShootCurrentOrUpcoming({ date: "2026-06-06" }, "2026-06-06"), true)
})

test("sorts correctly across month and year boundaries", () => {
  assert.equal(compareShootDates("2026-12-31", "2027-01-01"), -1)
  assert.equal(compareShootDates("2027-01-01", "2026-12-31", "desc"), -1)
  assert.equal(formatShootDateRange("2026-12-31", "2027-01-02"), "Dec 31, 2026 – Jan 2, 2027")
})

test("date-only formatting is stable across time zones", () => {
  const originalTz = process.env.TZ
  try {
    const outputs = ["America/Los_Angeles", "Pacific/Honolulu", "Asia/Tokyo"].map(tz => {
      process.env.TZ = tz
      return [
        formatShootDateRange("2026-01-01"),
        formatShootDateRange("2026-12-31", "2027-01-02"),
        formatShootDateBlock("2026-03-15", "2026-03-16"),
        getLocalTodayKey(new Date(2026, 0, 1, 12)),
      ]
    })
    assert.deepEqual(outputs[0], outputs[1])
    assert.deepEqual(outputs[1], outputs[2])
    assert.deepEqual(outputs[0], ["Jan 1", "Dec 31, 2026 – Jan 2, 2027", { month: "MAR", isCrossMonth: false, rangeLabel: "", days: "15–16", weekdays: "SUN–MON" }, "2026-01-01"])
  } finally {
    if (originalTz === undefined) delete process.env.TZ
    else process.env.TZ = originalTz
  }
})

test("handles missing and invalid dates safely", () => {
  for (const value of [undefined, null, "", "2026-02-29", "2026-13-01", "2026-01-01T00:00:00Z"]) {
    assert.equal(parseShootDate(value), null)
    assert.equal(formatShootDateRange(value), "Not provided")
  }
  assert.equal(isShootCurrentOrUpcoming({ date: "not-a-date" }, "2026-01-01"), false)
  assert.equal(compareShootDates("not-a-date", "2026-01-01"), 1)
  assert.equal(compareShootDates("not-a-date", "2026-01-01", "desc"), 1)
  assert.deepEqual(formatShootDateBlock("invalid"), {
    month: "DATE",
    days: "Not provided",
    weekdays: "Not provided",
  })
})
