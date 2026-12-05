const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const test = require("node:test")

const root = path.resolve(__dirname, "../..")
const read = file => fs.readFileSync(path.join(root, file), "utf8")

test("approved Shoot fields are sourced, typed, queried, and missing Type stays hidden", () => {
  const gatsbyNode = read("gatsby-node.js")
  const eventPage = read("src/pages/events.js")
  const shootModel = read("models/Shoot.js")
  const map = read("src/components/map/map.js")

  assert.match(gatsbyNode, /const SHOOT_PROJECTION\s*=\s*\{[\s\S]*?eventType:\s*1[\s\S]*?shootType:\s*1/)
  assert.match(gatsbyNode, /type ShootsJson implements Node\s*\{[\s\S]*?eventType:\s*String[\s\S]*?shootType:\s*\[String\]/)
  assert.match(eventPage, /shootFormat\s+shootType/)
  assert.match(eventPage, /description[\s\S]*?eventType/)
  assert.match(gatsbyNode, /description:\s*String[\s\S]*?shootFormat:\s*\[String\][\s\S]*?entryFee:\s*String[\s\S]*?registrationUrl:\s*String/)
  assert.match(shootModel, /shootFormat:\s*\[String\][\s\S]*?shootType:\s*\[String\]/)
  assert.match(shootModel, /registrationUrl:\s*String[\s\S]*?entryFee:\s*String[\s\S]*?description:\s*String/)
  assert.match(shootModel, /venueId:\s*\{\s*type:\s*String\s*\}[\s\S]*?associationId:\s*\{\s*type:\s*String\s*\}/)
  assert.match(shootModel, /eventLocation:\s*\{/)
  assert.match(shootModel, /eventLocations:\s*\{[\s\S]*?locations\.length\s*<=\s*1/)
  assert.doesNotMatch(map, /shoot\.shootType\?\.\[0\]\s*\?\?\s*["']General["']/)
})

test("Association rulesUrl is projected and explicitly typed by Gatsby", () => {
  const gatsbyNode = read("gatsby-node.js")

  assert.match(gatsbyNode, /const ASSOCIATION_PROJECTION\s*=\s*\{[\s\S]*?rulesUrl:\s*1/)
  assert.match(gatsbyNode, /type AssociationsJson implements Node\s*\{[\s\S]*?rulesUrl:\s*String/)
})

test("V2 rulesUrl is selected in Event, Association, and Spotlight GraphQL paths", () => {
  const eventPage = read("src/pages/events.js")
  const associationPage = read("src/pages/associations.js")
  const spotlight = read("src/templates/spotlight.js")

  assert.match(eventPage, /association\s*\{[\s\S]*?rulesUrl/)
  assert.match(eventPage, /sanctioningAssociations\s*\{[\s\S]*?rulesUrl/)
  assert.match(associationPage, /allAssociationsJson\s*\{[\s\S]*?rulesUrl/)
  assert.match(spotlight, /sanctioningAssociations\s*\{[\s\S]*?rulesUrl/)
  assert.match(spotlight, /canonicalSanctioningAssociations\s*\{[\s\S]*?rulesUrl/)
})

test("linked ShootGroup.description is sourced, typed, selected, and used for grouped About", () => {
  const gatsbyNode = read("gatsby-node.js")
  const eventPage = read("src/pages/events.js")
  const details = read("src/components/list/GroupedShootAccordionDetails.js")

  assert.match(gatsbyNode, /const SHOOT_GROUP_PROJECTION\s*=\s*\{[\s\S]*?description:\s*1/)
  assert.match(gatsbyNode, /type ShootGroupsJson implements Node\s*\{[\s\S]*?description:\s*String/)
  assert.match(eventPage, /shootGroup\s*\{\s*description/)
  assert.match(details, /getAboutDescription\(canonical,\s*\{\s*isExplicitGroup\s*\}\)/)
})

test("Series descriptions use the complete mode set and occurrence details preserve official event data", () => {
  const eventLayout = read("src/components/layout/EventLayout.js")
  const details = read("src/components/list/GroupedShootAccordionDetails.js")

  assert.match(eventLayout, /allEligibleShoots\s*=\s*useMemo\([\s\S]*?filterCurrentShoots\(masterRawShoots, todayKey\)/)
  assert.match(eventLayout, /canonicalShoots\s*=\s*useMemo\([\s\S]*?filterShootsByMode\(allEligibleShoots, mode\)/)
  assert.match(details, /Type:\s*listValue\(shoot\?\.shootType\)/)
  assert.match(details, /safeExternalUrl\(shoot\.registrationUrl/)
  assert.doesNotMatch(details, /locationName\s*\|\|\s*\(isOrganizingVenueFallback/)
})

test("schedule is sourced, typed, and selected by the Events query", () => {
  const gatsbyNode = read("gatsby-node.js")
  const eventPage = read("src/pages/events.js")
  const details = read("src/components/list/GroupedShootAccordionDetails.js")

  assert.match(gatsbyNode, /const SHOOT_PROJECTION\s*=\s*\{[\s\S]*?schedule:\s*1/)
  assert.match(gatsbyNode, /type ShootsJson implements Node\s*\{[\s\S]*?schedule:\s*\[ShootSchedule\]/)
  assert.match(gatsbyNode, /type ShootSchedule\s*\{\s*date:\s*String\s+label:\s*String\s+startTime:\s*String\s+endTime:\s*String/)
  assert.match(eventPage, /schedule\s*\{\s*date\s+label\s+startTime\s+endTime\s*\}/)
  assert.match(details, /getSharedShootSchedule\(canonical\)/)
  assert.match(details, /hasVaryingSchedule\s*\?\s*getShootSchedule\(shoot\)/)
})
