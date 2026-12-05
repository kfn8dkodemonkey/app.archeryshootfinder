import assert from "node:assert/strict"
import test from "node:test"
import {
  getDirectoryRecordHref,
  getRequestedDirectoryId,
  getVenueSpotlightHref,
} from "./directoryNavigation.mjs"

test("builds canonical-ID directory routes without using display names", () => {
  assert.equal(
    getDirectoryRecordHref("/associations", "associationId", "association-", "assoc:state/wa"),
    "/associations?associationId=assoc%3Astate%2Fwa#association-assoc%3Astate%2Fwa"
  )
})

test("reads a canonical target from a query parameter or matching hash", () => {
  assert.equal(
    getRequestedDirectoryId({ search: "?venueId=venue-123", hash: "#venue-other" }, "venueId", "venue-"),
    "venue-123"
  )
  assert.equal(
    getRequestedDirectoryId({ search: "", hash: "#association-assoc%3Astate%2Fwa" }, "associationId", "association-"),
    "assoc:state/wa"
  )
  assert.equal(getRequestedDirectoryId({ search: "", hash: "#unrelated" }, "associationId", "association-"), "")
})

test("returns Spotlight only for a claimed Venue with an existing route identity", () => {
  assert.equal(getVenueSpotlightHref({ venueId: "archery-club-co", isClaimed: true }), "/venues/archery-club-co")
  assert.equal(getVenueSpotlightHref({ venueId: "unclaimed-range", isClaimed: false }), "")
  assert.equal(getVenueSpotlightHref({ venueId: "", isClaimed: true }), "")
})
