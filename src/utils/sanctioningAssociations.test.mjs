import assert from "node:assert/strict"
import test from "node:test"
import {
  getShootOrganizerReference,
  getShootOrganizerLabel,
  getShootSanctioningAssociations,
  getVenueSanctioningAssociations,
  matchesShootSanctioningAssociation,
} from "./sanctioningAssociations.mjs"

const association = (AssocID, acronym = AssocID) => ({
  AssocID,
  acronym,
  assocName: `${acronym} Association`,
})

test("resolves one or multiple Venue sanctioning Associations by canonical ID", () => {
  const assocA = association("NFAA", "NFAA")
  const assocB = association("USA-ARCHERY", "USA Archery")
  assert.deepEqual(
    getVenueSanctioningAssociations({
      sanctioningAssociationIds: ["NFAA"],
      canonicalSanctioningAssociations: [assocA],
    }),
    [assocA]
  )
  assert.deepEqual(
    getVenueSanctioningAssociations({
      sanctioningAssociationIds: ["NFAA", "USA-ARCHERY"],
      canonicalSanctioningAssociations: [assocA, assocB],
    }),
    [assocA, assocB]
  )
})

test("resolves multiple Shoot sanctioning Associations and supports filtering", () => {
  const shoot = {
    sanctioningAssociationIds: ["NFAA", "USA-ARCHERY"],
    sanctioningAssociations: [association("NFAA"), association("USA-ARCHERY")],
  }
  assert.equal(getShootSanctioningAssociations(shoot).length, 2)
  assert.equal(matchesShootSanctioningAssociation(shoot, "USA-ARCHERY"), true)
  assert.equal(matchesShootSanctioningAssociation(shoot, "OTHER"), false)
})

test("keeps unresolved canonical references visible and tolerates missing references", () => {
  assert.deepEqual(
    getVenueSanctioningAssociations({ sanctioningAssociationIds: ["MISSING"] }),
    [{ AssocID: "MISSING", acronym: "MISSING", unresolved: true }]
  )
  assert.deepEqual(
    getShootSanctioningAssociations({ sanctioningAssociationIds: ["MISSING"] }),
    [{ AssocID: "MISSING", acronym: "MISSING", unresolved: true }]
  )
  assert.deepEqual(
    getShootSanctioningAssociations({ sanctioningAssociationIds: [] }),
    []
  )
  assert.deepEqual(
    getVenueSanctioningAssociations({ sanctioningAssociationIds: [] }),
    []
  )
})

test("treats Gatsby null links for unresolved canonical IDs as unresolved Associations", () => {
  const known = association("KNOWN")
  assert.deepEqual(
    getShootSanctioningAssociations({
      sanctioningAssociationIds: ["KNOWN", "MISSING"],
      sanctioningAssociations: [known, null],
    }),
    [known, { AssocID: "MISSING", acronym: "MISSING", unresolved: true }]
  )
  assert.deepEqual(
    getVenueSanctioningAssociations({
      sanctioningAssociationIds: ["KNOWN", "MISSING"],
      canonicalSanctioningAssociations: [known, null],
    }),
    [known, { AssocID: "MISSING", acronym: "MISSING", unresolved: true }]
  )
})

test("keeps Venue and Association organizers separate from sanctioners", () => {
  const venueOrganized = {
    venueId: "club-one",
    sanctioningAssociationIds: ["NFAA"],
    sanctioningAssociations: [association("NFAA")],
  }
  const associationOrganized = {
    associationId: "NFAA",
    sanctioningAssociationIds: ["NFAA"],
    sanctioningAssociations: [association("NFAA")],
  }
  assert.deepEqual(getShootOrganizerReference(venueOrganized), {
    type: "venue",
    id: "club-one",
  })
  assert.deepEqual(getShootOrganizerReference(associationOrganized), {
    type: "association",
    id: "NFAA",
  })
  assert.deepEqual(
    getShootSanctioningAssociations(venueOrganized).map(item => item.AssocID),
    ["NFAA"]
  )
  assert.deepEqual(
    getShootSanctioningAssociations(associationOrganized).map(
      item => item.AssocID
    ),
    ["NFAA"]
  )
  assert.equal(
    getShootOrganizerReference({ venueId: "club", associationId: "NFAA" }),
    null
  )
})

test("displays the linked canonical organizer without substituting event location or sanctioner", () => {
  assert.equal(getShootOrganizerLabel({
    venueId: "club-one",
    venue: { venueId: "club-one", vname: "Club One" },
    eventLocation: { city: "Denver", state: "CO" },
  }), "Club One")

  assert.equal(getShootOrganizerLabel({
    associationId: "STATE-ARCHERY",
    organizingAssociation: { AssocID: "STATE-ARCHERY", assocName: "State Archery Association" },
    eventLocation: { city: "Denver", state: "CO" },
    sanctioningAssociations: [association("NFAA")],
  }), "State Archery Association")

  assert.equal(getShootOrganizerLabel({
    associationId: "STATE-ARCHERY",
    association: association("NFAA"),
    eventLocation: { city: "Denver", state: "CO" },
  }), "Association name not listed")
  assert.equal(getShootOrganizerLabel({ eventLocation: { city: "Denver" } }), "Organizer not listed")
})

test("does not infer sanctioning from an Association organizer", () => {
  const shoot = { associationId: "NFAA", sanctioningAssociationIds: [] }
  assert.deepEqual(getShootSanctioningAssociations(shoot), [])
})
