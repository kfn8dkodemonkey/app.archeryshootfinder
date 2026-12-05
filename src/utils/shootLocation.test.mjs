import test from "node:test"
import assert from "node:assert/strict"
import {
  getLocationProvenanceLabel,
  hasValidLocationCoordinates,
  isValidDisplayLocation,
  resolveShootLocation,
} from "./shootLocation.mjs"

test("map coordinate validation rejects malformed and out-of-range positions", () => {
  assert.equal(hasValidLocationCoordinates({ lat: 0, lng: 0 }), true)
  assert.equal(hasValidLocationCoordinates({ lat: "39.7", lng: "-104.9" }), true)
  assert.equal(hasValidLocationCoordinates({ lat: "", lng: -104.9 }), false)
  assert.equal(hasValidLocationCoordinates({ lat: Number.NaN, lng: -104.9 }), false)
  assert.equal(hasValidLocationCoordinates({ lat: 91, lng: -104.9 }), false)
  assert.equal(hasValidLocationCoordinates({ lat: 39.7, lng: 181 }), false)
})

const eventLocation = {
  name: "Event Hall",
  city: "Denver",
  state: "CO",
  lat: 0,
  lng: 0,
}

test("prefers a valid V2 eventLocation and preserves it", () => {
  const shoot = {
    eventLocation,
    venueId: "clubdenverco",
    venue: { location: { city: "Boulder", state: "CO", lat: 40, lng: -105 } },
  }

  assert.deepEqual(resolveShootLocation(shoot), {
    location: eventLocation,
    provenance: "event",
  })
  assert.deepEqual(shoot.eventLocation, eventLocation)
})

test("uses a valid organizing Venue location when event location is unavailable", () => {
  const location = { city: "Boulder", state: "CO", lat: 40, lng: -105 }
  assert.deepEqual(resolveShootLocation({
    eventLocation: null,
    venueId: "clubboulderco",
    venue: { location },
  }), { location, provenance: "organizingVenue" })
  assert.equal(
    getLocationProvenanceLabel("organizingVenue"),
    "Host location — event site not confirmed."
  )
})

test("uses a valid organizing Association location only for an Association organizer", () => {
  const location = { city: "Colorado Springs", state: "CO", lat: 38, lng: -104 }
  assert.deepEqual(resolveShootLocation({
    associationId: "STATE_ASSOC",
    organizingAssociation: { location },
  }), { location, provenance: "organizingAssociation" })
  assert.equal(
    getLocationProvenanceLabel("organizingAssociation"),
    "Host location — event site not confirmed."
  )

  assert.deepEqual(resolveShootLocation({
    associationId: "STATE_ASSOC",
    association: { location },
  }), { location: null, provenance: "unavailable" })
})

test("rejects placeholders, invalid coordinates, and ambiguous organizers", () => {
  assert.equal(isValidDisplayLocation({ city: "TBD", state: "N/A" }), false)
  assert.equal(isValidDisplayLocation({ city: "Not provided" }), false)
  assert.deepEqual(resolveShootLocation({
    venueId: "clubco",
    associationId: "ASSOC",
    venue: { location: { city: "Denver", state: "CO" } },
  }), { location: null, provenance: "unavailable" })
})

test("uses legacy event-location shapes before organizer fallbacks", () => {
  const location = { city: "Golden", state: "CO" }
  assert.deepEqual(resolveShootLocation({
    shootLocation: location,
    venueId: "clubgoldenco",
    venue: { location: { city: "Denver", state: "CO" } },
  }), { location, provenance: "event" })
  assert.deepEqual(resolveShootLocation({
    eventLocations: [{}, location],
    venueId: "clubgoldenco",
  }), { location, provenance: "event" })
})

test("returns unavailable when neither event nor organizer location is valid", () => {
  assert.deepEqual(resolveShootLocation({
    eventLocation: { city: "TBD", state: "N/A" },
    venueId: "clubco",
    venue: { location: { lat: 95, lng: -105 } },
  }), { location: null, provenance: "unavailable" })
})
