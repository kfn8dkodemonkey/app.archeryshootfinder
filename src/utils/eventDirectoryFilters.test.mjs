import assert from "node:assert/strict"
import test from "node:test"
import {
  filterCurrentShoots,
  filterShootsByMode,
  filterShootsBySearch,
  filterShootsByDateRange,
  filterShootsByState,
  getEventDateRange,
  getLocationRadius,
} from "./eventDirectoryFilters.mjs"

test("search returns matching shoots independently in Events and Destination modes", () => {
  const shoots = [
    {
      shootId: "event",
      isDestination: false,
      sname: "Aspen 3D Shoot",
      venue: { vname: "Aspen Archery Club" },
      effectiveLocation: { city: "Aspen", state: "CO" },
    },
    {
      shootId: "destination",
      isDestination: true,
      sname: "Aspen Mountain Weekend",
      effectiveLocation: { city: "Aspen", state: "CO" },
    },
    { shootId: "other", isDestination: false, sname: "Other Range Shoot" },
  ]

  assert.deepEqual(
    filterShootsBySearch(filterShootsByMode(shoots, "events"), "  ASPEN, CO ")
      .map(shoot => shoot.shootId),
    ["event"]
  )
  assert.deepEqual(
    filterShootsBySearch(filterShootsByMode(shoots, "destination"), "aspen")
      .map(shoot => shoot.shootId),
    ["destination"]
  )
  assert.deepEqual(
    filterShootsByMode([{ shootId: "missing-mode" }], "events").map(shoot => shoot.shootId),
    ["missing-mode"]
  )
})

test("a mixed-expiration group remains represented by its non-expired shoot", () => {
  const group = [
    { shootId: "past", groupId: "series-a", date: "2026-04-01", endDate: "2026-04-02" },
    { shootId: "active", groupId: "series-a", date: "2026-06-01", endDate: "2026-06-03" },
  ]
  const visible = filterCurrentShoots(group, "2026-06-03")
  const visibleGroupIds = new Set(visible.map(shoot => shoot.groupId))

  assert.deepEqual(visible.map(shoot => shoot.shootId), ["active"])
  assert(visibleGroupIds.has("series-a"))
})

test("date range includes multi-day events that overlap either boundary", () => {
  const shoots = [
    { shootId: "before", date: "2026-06-01", endDate: "2026-06-04" },
    { shootId: "inside", date: "2026-06-05", endDate: "2026-06-06" },
    { shootId: "after", date: "2026-06-11", endDate: "2026-06-14" },
    { shootId: "outside", date: "2026-06-01", endDate: "2026-06-03" },
  ]
  assert.deepEqual(
    filterShootsByDateRange(shoots, "2026-06-04", "2026-06-11").map(s => s.shootId),
    ["before", "inside", "after"]
  )
})

test("single-day events and exact range endpoints are inclusive", () => {
  const shoots = [
    { shootId: "first", date: "2026-06-04" },
    { shootId: "last", date: "2026-06-11" },
    { shootId: "miss", date: "2026-06-12" },
  ]
  assert.deepEqual(
    filterShootsByDateRange(shoots, "2026-06-04", "2026-06-11").map(s => s.shootId),
    ["first", "last"]
  )
})

test("weekend range uses the current weekend on Saturday and Sunday", () => {
  assert.deepEqual(getEventDateRange("weekend", "2026-06-06"), {
    start: "2026-06-06", end: "2026-06-07",
  })
  assert.deepEqual(getEventDateRange("weekend", "2026-06-07"), {
    start: "2026-06-06", end: "2026-06-07",
  })
  assert.deepEqual(getEventDateRange("weekend", "2026-06-08"), {
    start: "2026-06-13", end: "2026-06-14",
  })
})

test("next 30 days includes today and the 29th following day", () => {
  assert.deepEqual(getEventDateRange("next30", "2026-12-20"), {
    start: "2026-12-20", end: "2027-01-18",
  })
})

test("state matching uses prepared event location state values", () => {
  const shoots = [
    { shootId: "event", venueId: "venue-co", eventLocation: { state: "CO" } },
    { shootId: "other-case", associationId: "assoc-co", eventLocation: { state: "co" } },
    { shootId: "missing", venueId: "venue-co", venue: { location: { state: "CO" } } },
  ]
  assert.deepEqual(filterShootsByState(shoots, "CO").map(s => s.shootId), ["event", "other-case"])
})

test("local and regional modes use the approved radii", () => {
  assert.equal(getLocationRadius("local"), 25)
  assert.equal(getLocationRadius("regional"), 50)
  assert.equal(getLocationRadius("all"), null)
  assert.equal(getLocationRadius("state"), null)
})

test("invalid custom ranges safely return no events", () => {
  assert.deepEqual(filterShootsByDateRange([{ date: "2026-06-05" }], "bad", "2026-06-10"), [])
  assert.deepEqual(filterShootsByDateRange([{ date: "2026-06-05" }], "2026-06-10", "2026-06-01"), [])
})
