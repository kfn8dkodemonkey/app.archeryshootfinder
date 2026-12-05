const test = require("node:test")
const assert = require("node:assert/strict")
const {
  hasValidShootGroupIdentity,
  mapShootDocument,
  mapVenueDocument,
} = require("./mongoNodeMappers.cjs")

test("Venue mapping preserves claim state and prepared Venue fields", () => {
  const venue = mapVenueDocument({
    _id: "fixture-venue-id",
    vname: "Fixture Range",
    isClaimed: true,
    hours: { day: ["Saturday"], open: "09:00", close: "16:00" },
    safetyEtiquette: ["Follow range commands"],
    sanctioningAssociationIds: ["FIXTURE-ASSOC-URL"],
  })

  assert.equal(venue.venueId, "fixture-venue-id")
  assert.equal(venue.isClaimed, true)
  assert.deepEqual(venue.hours, [
    { day: ["Saturday"], open: "09:00", close: "16:00" },
  ])
  assert.deepEqual(venue.safetyEtiquette, ["Follow range commands"])
})

test("Shoot mapping keeps organizer, canonical location, sanctioners, and group separate", () => {
  const source = {
    shootId: " fixture:venue-shoot ",
    venueId: " fixture-venue ",
    associationId: null,
    group: {
      groupId: "fixture-series",
      groupName: "Fixture Series",
      groupType: "series",
      ownerAssociationId: "FIXTURE-ASSOC-OBJECT",
    },
    eventLocation: { city: "Denver", state: "CO", lat: 39.7, lng: -104.9 },
    sanctioningAssociationIds: [
      "FIXTURE-ASSOC-URL",
      "FIXTURE-ASSOC-OBJECT",
      "FIXTURE-MISSING",
    ],
  }

  const mapped = mapShootDocument(source)
  assert.deepEqual(mapped, {
    shootId: "fixture:venue-shoot",
    venueId: "fixture-venue",
    associationId: null,
    groupId: "fixture-series",
  })
  assert.deepEqual(source.eventLocation, {
    city: "Denver",
    state: "CO",
    lat: 39.7,
    lng: -104.9,
  })
  assert.equal(source.sanctioningAssociationIds.length, 3)

  const associationOrganized = mapShootDocument({
    shootId: "fixture:association-shoot",
    venueId: null,
    associationId: "FIXTURE-ASSOC-OBJECT",
  })
  assert.equal(associationOrganized.venueId, null)
  assert.equal(associationOrganized.associationId, "FIXTURE-ASSOC-OBJECT")
  assert.equal(mapShootDocument({ shootId: "  " }), null)
})

test("ShootGroup relationship nodes require a stable ID and display name", () => {
  assert.equal(
    hasValidShootGroupIdentity({
      groupId: "fixture-series",
      groupName: "Fixture Series",
    }),
    true
  )
  assert.equal(hasValidShootGroupIdentity({ groupId: "fixture-series" }), false)
  assert.equal(
    hasValidShootGroupIdentity({ groupName: "Fixture Series" }),
    false
  )
})
