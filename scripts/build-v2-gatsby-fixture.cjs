const assert = require("node:assert/strict")
const { spawnSync } = require("node:child_process")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")

const repositoryRoot = path.resolve(__dirname, "..")
const fixtureSource = path.join(
  repositoryRoot,
  "tests/fixtures/v2-gatsby-data.json"
)
const pageSource = path.join(
  repositoryRoot,
  "tests/fixtures/v2-contract-check.jsx"
)
const sourceNodeModule = path.join(
  repositoryRoot,
  "src/utils/mongoNodeMappers.cjs"
)
const temporaryRoot = fs.mkdtempSync(
  path.join(os.tmpdir(), "asfinder-v2-gatsby-fixture-")
)
const fixtureApp = path.join(temporaryRoot, "app")

function copyApplication(source, destination) {
  fs.cpSync(source, destination, {
    recursive: true,
    filter: sourcePath => {
      const relative = path.relative(source, sourcePath)
      if (!relative) return true
      const parts = relative.split(path.sep)
      return (
        !parts.some(part =>
          [".git", ".cache", "public", "node_modules"].includes(part)
        ) && !parts.some(part => part.startsWith(".env"))
      )
    },
  })
  fs.symlinkSync(
    path.join(source, "node_modules"),
    path.join(destination, "node_modules"),
    "dir"
  )
}

function installFixtureSourceNodes() {
  if (!fs.existsSync(fixtureSource)) {
    throw new Error("The sanitized V2 fixture dataset is missing")
  }

  const nodeFile = path.join(fixtureApp, "gatsby-node.js")
  let source = fs.readFileSync(nodeFile, "utf8")
  const start = source.indexOf("exports.sourceNodes = async ({")
  const end = source.indexOf("\nexports.createPages = async", start)
  if (start < 0 || end < 0) {
    throw new Error(
      "Could not locate the expected sourceNodes/createPages boundary"
    )
  }

  const fixtureSourceNodes = `exports.sourceNodes = async ({ actions, createNodeId, createContentDigest }) => {
  const fixtures = require("./tests/fixtures/v2-gatsby-data.json")
  const nodeApi = { createNode: actions.createNode, createNodeId, createContentDigest }
  fixtures.venues.forEach(doc => createMongoNode(nodeApi, {
    type: "VenuesJson", prefix: "mongo-venue", doc,
    extra: mapVenueDocument(doc),
  }))
  fixtures.shoots.forEach(doc => {
    const extra = mapShootDocument(doc)
    if (extra) createMongoNode(nodeApi, {
      type: "ShootsJson", prefix: "mongo-shoot", doc, extra,
    })
  })
  fixtures.associations.forEach(doc => createMongoNode(nodeApi, {
    type: "AssociationsJson", prefix: "mongo-association", doc,
  }))
  fixtures.shootGroups.forEach(doc => {
    if (hasValidShootGroupIdentity(doc)) createMongoNode(nodeApi, {
      type: "ShootGroupsJson", prefix: "mongo-shoot-group", doc,
    })
  })
}
`

  source = `${source.slice(0, start)}${fixtureSourceNodes}${source.slice(end)}`
  const deferPattern = /defer: true,\n\s*context:/g
  const matches = source.match(deferPattern) || []
  if (matches.length !== 1) {
    throw new Error(
      `Expected one claimed-Venue deferred page setting; found ${matches.length}`
    )
  }
  source = source.replace(deferPattern, match =>
    match.replace("defer: true", "defer: false")
  )
  fs.writeFileSync(nodeFile, source)

  const fixtureSourceSection = source.slice(
    source.indexOf("exports.sourceNodes = async ({"),
    source.indexOf("\nexports.createPages = async")
  )
  if (
    !fixtureSourceSection.includes(
      'require("./tests/fixtures/v2-gatsby-data.json")'
    ) ||
    /resolveMongoConfig|new MongoClient|\.connect\(\)/.test(
      fixtureSourceSection
    )
  ) {
    throw new Error(
      "Fixture source safety check failed; Gatsby build was not started"
    )
  }

  const copiedMapper = path.join(fixtureApp, "src/utils/mongoNodeMappers.cjs")
  if (!fs.existsSync(copiedMapper) || !fs.existsSync(sourceNodeModule)) {
    throw new Error("The shared production source-node mapper is missing")
  }
}

function installFixtureQueryPage() {
  const pagesDir = path.join(fixtureApp, "src/pages")
  fs.copyFileSync(
    pageSource,
    path.join(pagesDir, "v2-fixture-contract-check.jsx")
  )
}

function getPageData(relativePath) {
  const file = path.join(
    fixtureApp,
    "public/page-data",
    relativePath,
    "page-data.json"
  )
  assert.ok(
    fs.existsSync(file),
    `Expected generated page data: ${relativePath}`
  )
  const payload = JSON.parse(fs.readFileSync(file, "utf8"))
  return payload.result?.data || payload.data || payload
}

function verifyGeneratedData() {
  const contractData = getPageData("v2-fixture-contract-check")
  const associationNodes = contractData.allAssociationsJson.nodes
  const urlAssociation = associationNodes.find(
    node => node.AssocID === "FIXTURE-URL-ASSOC"
  )
  const objectAssociation = associationNodes.find(
    node => node.AssocID === "FIXTURE-OBJECT-ASSOC"
  )
  assert.deepEqual(urlAssociation.ruleBooks, [
    "https://example.invalid/fua-rules.pdf",
  ])
  assert.deepEqual(objectAssociation.ruleBooks, [
    {
      ruleName: "Fixture Range Rules",
      rulebookUrl: "https://example.invalid/foa-rules.pdf",
    },
  ])

  const shoots = contractData.allShootsJson.nodes
  const venueShoot = shoots.find(
    node => node.shootId === "fixture:venue-organized"
  )
  const associationShoot = shoots.find(
    node => node.shootId === "fixture:association-organized"
  )
  assert.equal(venueShoot.venueId, "fixture-claimed-range")
  assert.equal(venueShoot.venue.venueId, "fixture-claimed-range")
  assert.equal(venueShoot.associationId, null)
  assert.equal(venueShoot.eventLocation.city, "Aurora")
  assert.deepEqual(venueShoot.sanctioningAssociationIds, [
    "FIXTURE-URL-ASSOC",
    "FIXTURE-OBJECT-ASSOC",
    "FIXTURE-MISSING-ASSOC",
  ])
  const shootSanctioningLinks = venueShoot.sanctioningAssociations || []
  assert.deepEqual(
    shootSanctioningLinks
      .filter(Boolean)
      .map(association => association.AssocID)
      .sort(),
    ["FIXTURE-OBJECT-ASSOC", "FIXTURE-URL-ASSOC"]
  )
  assert.equal(shootSanctioningLinks.filter(link => link == null).length, 1)
  assert.equal(venueShoot.groupId, "fixture-series-001")
  assert.deepEqual(venueShoot.shootGroup, {
    groupId: "fixture-series-001",
    groupName: "Fixture Series",
  })
  assert.equal(associationShoot.venueId, null)
  assert.equal(associationShoot.venue, null)
  assert.equal(associationShoot.associationId, "FIXTURE-OBJECT-ASSOC")
  assert.equal(
    associationShoot.organizingAssociation.AssocID,
    "FIXTURE-OBJECT-ASSOC"
  )
  assert.equal(associationShoot.eventLocation.city, "Boulder")

  const venueNodes = contractData.allVenuesJson.nodes
  const claimedVenue = venueNodes.find(
    node => node.venueId === "fixture-claimed-range"
  )
  assert.equal(claimedVenue.isClaimed, true)
  assert.deepEqual(claimedVenue.sanctioningAssociationIds, [
    "FIXTURE-URL-ASSOC",
    "FIXTURE-MISSING-ASSOC",
  ])
  const venueSanctioningLinks =
    claimedVenue.canonicalSanctioningAssociations || []
  assert.deepEqual(
    venueSanctioningLinks
      .filter(Boolean)
      .map(association => association.AssocID),
    ["FIXTURE-URL-ASSOC"]
  )
  assert.equal(venueSanctioningLinks.filter(link => link == null).length, 1)

  const spotlightData = getPageData("venues/fixture-claimed-range")
  assert.equal(
    spotlightData.venuesJson.vname,
    "Fixture Claimed Range",
    "Claimed-Venue Spotlight query should execute against the fixture node"
  )

  const spotlightHtml = path.join(
    fixtureApp,
    "public/venues/fixture-claimed-range/index.html"
  )
  assert.ok(
    fs.existsSync(spotlightHtml),
    "Claimed-Venue Spotlight route should be generated"
  )
  console.log(
    "PASS: V2 fixture GraphQL shapes and claimed-Venue Spotlight route verified"
  )
  console.log(
    "Aggregate fixture checks: 2 organizer types; 2 rulebook shapes; 3 sanctioner IDs; 1 unresolved reference; 1 ShootGroup; 1 Spotlight route"
  )
}

copyApplication(repositoryRoot, fixtureApp)
installFixtureSourceNodes()
installFixtureQueryPage()

const environment = {
  ...process.env,
  NODE_ENV: "production",
  ASFINDER_DATA_TARGET: "fixture",
}
for (const key of [
  "ASFINDER_MONGODB_URI_DEVELOPMENT",
  "ASFINDER_MONGODB_URI_PRODUCTION",
  "ASFINDER_MONGODB_URI",
  "MONGO_URI",
  "GATSBY_MONGO_URI",
  "GATSBY_MONGODB_URI",
]) {
  delete environment[key]
}

const gatsbyCli = path.join(fixtureApp, "node_modules/.bin/gatsby")
const build = spawnSync(gatsbyCli, ["build"], {
  cwd: fixtureApp,
  env: environment,
  stdio: "inherit",
})
if (build.error) throw build.error
if (build.status !== 0) {
  process.exitCode = build.status || 1
} else {
  verifyGeneratedData()
  console.log(`Disposable Gatsby fixture build: ${fixtureApp}`)
}
