import test from "node:test"
import assert from "node:assert/strict"
import {
  getAboutDescription,
  getDescriptionPresentation,
  getOccurrenceDescription,
  summarizeGroupedValue,
  NOT_PROVIDED,
  SEE_SHOOT_DETAILS,
} from "./groupedShootDisplay.mjs"

test("shows Not provided only when every canonical occurrence is missing a value", () => {
  assert.equal(summarizeGroupedValue([{}, {}], item => item.format), NOT_PROVIDED)
})

test("shows shared sourced values once, including normalized lists", () => {
  assert.equal(
    summarizeGroupedValue([{ format: ["Indoor", "Field"] }, { format: ["Indoor", "Field"] }], item => item.format),
    "Indoor, Field"
  )
})

test("marks different or partially missing occurrence values as varying", () => {
  assert.equal(SEE_SHOOT_DETAILS, "See shoot details.")
  assert.equal(summarizeGroupedValue([{ format: "Indoor" }, { format: "Field" }], item => item.format), SEE_SHOOT_DETAILS)
  assert.equal(summarizeGroupedValue([{ format: "Indoor" }, {}], item => item.format), SEE_SHOOT_DETAILS)
})

test("uses linked ShootGroup description for grouped About content", () => {
  const shoots = [
    { description: "Individual stop A", shootGroup: { description: "Overall series description" } },
    { description: "Individual stop B", shootGroup: { description: "Overall series description" } },
  ]

  assert.equal(getAboutDescription(shoots, { isExplicitGroup: true }), "Overall series description")
  assert.equal(getOccurrenceDescription(shoots[0], "Overall series description", { isExplicitGroup: true }), "Individual stop A")
})

test("promotes a shared Shoot description when the explicit group has no description", () => {
  const shoots = [{ description: "Individual stop description", shootGroup: {} }]
  const about = getAboutDescription(shoots, { isExplicitGroup: true })

  assert.equal(about, "Individual stop description")
  assert.equal(getOccurrenceDescription(shoots[0], about, { isExplicitGroup: true }), "")
})

test("uses Shoot descriptions for non-group About content", () => {
  assert.equal(getAboutDescription([{ description: "Single event description" }]), "Single event description")
})

test("promotes identical complete descriptions once and clears occurrence copies", () => {
  const result = getDescriptionPresentation([
    { description: "Shared paragraph.\n\nNext paragraph." },
    { description: "Shared paragraph.\n\nNext paragraph." },
  ])
  assert.equal(result.about, "Shared paragraph.\n\nNext paragraph.")
  assert.deepEqual(result.occurrenceDescriptions, ["", ""])
})

test("promotes exact shared sentences and retains occurrence-specific sentences", () => {
  const result = getDescriptionPresentation([
    { description: "Shared intro.  Stop Alpha details." },
    { description: " Shared   intro.\nStop Beta details." },
  ])
  assert.equal(result.about, "Shared intro.")
  assert.deepEqual(result.occurrenceDescriptions, ["Stop Alpha details.", "Stop Beta details."])
})

test("preserves paragraph boundaries in occurrence-specific narrative", () => {
  const result = getDescriptionPresentation([
    { description: "Shared sentence. Alpha detail.\n\nAlpha second paragraph." },
    { description: "Shared sentence. Beta detail.\n\nBeta second paragraph." },
  ])
  assert.equal(result.about, "Shared sentence.")
  assert.deepEqual(result.occurrenceDescriptions, ["Alpha detail.\n\nAlpha second paragraph.", "Beta detail.\n\nBeta second paragraph."])
})

test("does not extract shared content when any Shoot description is missing", () => {
  const result = getDescriptionPresentation([
    { description: "Same opening. First unique." },
    { description: "Same opening. Second unique." },
    {},
  ])
  assert.equal(result.about, NOT_PROVIDED)
  assert.deepEqual(result.occurrenceDescriptions, [
    "Same opening. First unique.",
    "Same opening. Second unique.",
    "",
  ])
})

test("preserves explicit ShootGroup description without duplicating its shared sentence", () => {
  const result = getDescriptionPresentation([
    { description: "Group overview. Shared stop detail. Alpha stop.", shootGroup: { description: "Group overview." } },
    { description: "Group overview. Shared stop detail. Beta stop.", shootGroup: { description: "Group overview." } },
  ], { isExplicitGroup: true })
  assert.equal(result.about, "Group overview.\n\nShared stop detail.")
  assert.deepEqual(result.occurrenceDescriptions, ["Alpha stop.", "Beta stop."])
})
