import assert from "node:assert/strict"
import test from "node:test"
import {
  getInitialShootOccurrences,
  getShootGroupDateBounds,
  groupShootOccurrences,
  GROUPED_SHOOT_INITIAL_LIMIT,
  hasSingleCanonicalShoot,
} from "./shootGroups.mjs"

test("groups occurrences only by explicit group identity and preserves each record", () => {
  const occurrences = [
    { shootId: "occurrence-a", sname: "NFAA Indoor National Series 2027", group: { groupId: "nfaa-indoor-2027", groupName: "NFAA Indoor National Series 2027" } },
    { shootId: "occurrence-b", sname: "NFAA Indoor National Series 2027", groupId: "nfaa-indoor-2027", group: { groupName: "NFAA Indoor National Series 2027" } },
    { shootId: "occurrence-c", sname: "NFAA Indoor National Series 2027", venueId: "different-venue" },
    { shootId: "occurrence-c", sname: "NFAA Indoor National Series 2027", venueId: "another-venue" },
  ]

  const groups = groupShootOccurrences(occurrences)

  assert.equal(groups.length, 3)
  assert.equal(groups[0].groupId, "nfaa-indoor-2027")
  assert.equal(groups[0].isExplicitGroup, true)
  assert.deepEqual(groups[0].shoots.map(shoot => shoot.shootId), ["occurrence-a", "occurrence-b"])
  assert.equal(groups[1].isExplicitGroup, false)
  assert.deepEqual(groups[1].shoots, [occurrences[2]])
  assert.deepEqual(groups[2].shoots, [occurrences[3]])
})

test("group date span uses the earliest start and latest inclusive occurrence end", () => {
  assert.deepEqual(getShootGroupDateBounds([
    { date: "2027-07-31", endDate: "2027-08-01" },
    { date: "2027-03-12", endDate: "2027-03-12" },
    { date: "2027-09-04", endDate: "2027-09-06" },
  ]), { start: "2027-03-12", end: "2027-09-06" })
  assert.deepEqual(getShootGroupDateBounds([{ date: "invalid", endDate: "invalid" }]), { start: null, end: null })
})

test("group schedules initially show five matching shoots without mutating the supplied order", () => {
  const occurrences = Array.from({ length: 8 }, (_, index) => ({ shootId: `shoot-${index + 1}` }))

  const visible = getInitialShootOccurrences(occurrences)

  assert.equal(GROUPED_SHOOT_INITIAL_LIMIT, 5)
  assert.deepEqual(visible.map(shoot => shoot.shootId), ["shoot-1", "shoot-2", "shoot-3", "shoot-4", "shoot-5"])
  assert.equal(occurrences.length, 8)
})

test("show all reveals the entire matching group and malformed inputs stay safe", () => {
  const occurrences = Array.from({ length: 7 }, (_, index) => ({ shootId: `shoot-${index + 1}` }))

  assert.deepEqual(getInitialShootOccurrences(occurrences, true), occurrences)
  assert.deepEqual(getInitialShootOccurrences(null), [])
  assert.deepEqual(getInitialShootOccurrences(occurrences.slice(0, 3)), occurrences.slice(0, 3))
})

test("single-Shoot presentation uses canonical membership, not the filtered match count", () => {
  assert.equal(hasSingleCanonicalShoot([{ shootId: "only-shoot" }]), true)
  assert.equal(hasSingleCanonicalShoot([{ shootId: "shoot-a" }, { shootId: "shoot-b" }]), false)
  assert.equal(hasSingleCanonicalShoot([]), false)
  assert.equal(hasSingleCanonicalShoot(null), false)
})
