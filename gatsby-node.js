require("dotenv").config({
  path: `.env.${process.env.NODE_ENV}`,
})

const fs = require("fs")
const path = require("path")
const { MongoClient } = require("mongodb")
const {
  clearLegacyPublicMongoUris,
  resolveMongoConfig,
} = require("./gatsby-mongo-config.cjs")
const {
  buildCorePrecacheEntries,
  patchNavigationPrecacheLookup,
  verifyWorkboxPrecacheAppend,
} = require("./src/utils/offlineCorePrecache.cjs")
const {
  hasValidShootGroupIdentity,
  mapShootDocument,
  mapVenueDocument,
} = require("./src/utils/mongoNodeMappers.cjs")

clearLegacyPublicMongoUris()

const VENUE_PROJECTION = {
  _id: 1,
  venueId: 1,
  vname: 1,
  name: 1,
  accOwner: 1,
  venueType: 1,
  isClaimed: 1,
  isMembership: 1,
  slug: 1,
  img: 1,
  alt: 1,
  tagline: 1,
  bio: 1,
  behavioralRules: 1,
  gearControl: 1,
  safetyEtiquette: 1,
  safteyEtiquette: 1,
  location: 1,
  "contact.phone": 1,
  "contact.email": 1,
  "contact.website": 1,
  "contact.socials": 1,
  hours: 1,
  rangeType: 1,
  targetType: 1,
  tuningIndoor: 1,
  tuningOutdoor: 1,
  maxDistIndoor: 1,
  maxDistOutdoor: 1,
  laneCapIndoor: 1,
  laneCapOutdoor: 1,
  amenities: 1,
  services: 1,
  sanctioning: 1,
  sanctioningAssociationIds: 1,
  sanctions: 1,
  source: 1,
  bowTypes: 1,
  snipcartUserId: 1,
  subscriptionId: 1,
  subscriptionStatus: 1,
  subscriptionPlan: 1,
  parentAssociationID: 1,
  associationScope: 1,
  inheritsRulesFromParent: 1,
}

const SHOOT_PROJECTION = {
  _id: 1,
  shootId: 1,
  sname: 1,
  seriesName: 1, // Destination circuits / league series title
  slug: 1,
  venueId: 1,
  associationId: 1,
  associationType: 1,
  eventType: 1,
  description: 1,
  shootLocation: 1,
  location: 1,
  eventLocation: 1,
  date: 1,
  endDate: 1,
  startTime: 1,
  endTime: 1,
  schedule: 1,
  shootFormat: 1,
  shootType: 1,
  shootClass: 1,
  bowTypes: 1,
  skillLevel: 1,
  terrain: 1,
  entryFee: 1,
  pricing: 1,
  currency: 1,
  prizes: 1,
  registrationUrl: 1,
  amenities: 1,
  isDestination: 1,
  isVerified: 1,
  associationID: 1,
  isLeague: 1,
  rulesReg: 1,
  guidelines: 1,
  eventLocations: 1,
  group: 1,
  sanctioningAssociationIds: 1,
  source: 1,
}

const SHOOT_GROUP_PROJECTION = {
  _id: 1,
  groupId: 1,
  groupName: 1,
  groupType: 1,
  ownerAssociationId: 1,
  description: 1,
  source: 1,
}

const ASSOCIATION_PROJECTION = {
  _id: 1,
  AssocID: 1,
  assocName: 1,
  acronym: 1,
  membership: 1,
  websiteUrl: 1,
  logoUrl: 1,
  scope: 1,
  state: 1,
  parentID: 1,
  inheritsRulesFromParent: 1,
  // Optional legacy read-model field; not part of the locked V2 Association schema.
  location: 1,
  rulesUrl: 1,
  // Legacy compatibility only; not part of the locked V2 Association schema.
  ruleBooks: 1,
}

function createMongoNode(
  { createNode, createNodeId, createContentDigest },
  { type, prefix, doc, extra = {} }
) {
  const { _id, ...fields } = doc
  const data = { ...fields, ...extra }
  createNode({
    ...data,
    id: createNodeId(`${prefix}-${_id}`),
    parent: null,
    children: [],
    internal: {
      type,
      contentDigest: createContentDigest(data),
    },
  })
}

exports.sourceNodes = async ({
  actions,
  createNodeId,
  createContentDigest,
  reporter,
}) => {
  const { createNode } = actions
  const nodeApi = { createNode, createNodeId, createContentDigest }

  const { target, databaseName, uri } = resolveMongoConfig(process.env)
  reporter.info(`MongoDB data target: ${target} (${databaseName})`)

  const client = new MongoClient(uri, {
    tls: true,
    connectTimeoutMS: 30000,
    socketTimeoutMS: 30000,
    maxPoolSize: 1,
  })

  try {
    await client.connect()
    const db = client.db(databaseName)

    const [venuesData, shootsData, associationsData, shootGroupsData] =
      await Promise.all([
        db
          .collection("venues")
          .find({}, { projection: VENUE_PROJECTION })
          .toArray(),
        db
          .collection("shoots")
          .find({}, { projection: SHOOT_PROJECTION })
          .toArray(),
        db
          .collection("associations")
          .find({}, { projection: ASSOCIATION_PROJECTION })
          .toArray(),
        db
          .collection("shootGroups")
          .find({}, { projection: SHOOT_GROUP_PROJECTION })
          .toArray(),
      ])

    venuesData.forEach(venue => {
      createMongoNode(nodeApi, {
        type: "VenuesJson",
        prefix: "mongo-venue",
        doc: venue,
        extra: mapVenueDocument(venue),
      })
    })

    shootsData.forEach(shoot => {
      const mappedShoot = mapShootDocument(shoot)

      if (!mappedShoot) {
        reporter.warn(
          `Skipping shoot document ${String(shoot._id)} because it has no shootId.`
        )
        return
      }

      createMongoNode(nodeApi, {
        type: "ShootsJson",
        prefix: "mongo-shoot",
        doc: shoot,
        extra: mappedShoot,
      })
    })

    associationsData.forEach(assoc => {
      createMongoNode(nodeApi, {
        type: "AssociationsJson",
        prefix: "mongo-association",
        doc: assoc,
      })
    })

    shootGroupsData.forEach(group => {
      if (!hasValidShootGroupIdentity(group)) {
        reporter.warn(
          `Skipping shoot group document ${String(group._id)} because groupId or groupName is missing.`
        )
        return
      }

      createMongoNode(nodeApi, {
        type: "ShootGroupsJson",
        prefix: "mongo-shoot-group",
        doc: group,
      })
    })

    reporter.info(
      `Successfully sourced node data collections -> Venues: ${venuesData.length} | Shoots: ${shootsData.length} | Associations: ${associationsData.length} | Shoot groups: ${shootGroupsData.length}`
    )
  } catch (error) {
    reporter.panicOnBuild("MongoDB sourceNodes failed", error)
  } finally {
    await client.close()
  }
}

exports.createPages = async ({ graphql, actions, reporter }) => {
  const { createPage } = actions
  const result = await graphql(`
    query GetSpotlightVenues {
      allVenuesJson {
        nodes {
          id
          venueId
          isClaimed
        }
      }
    }
  `)

  if (result.errors) {
    reporter.panicOnBuild("GraphQL query failed in createPages", result.errors)
    return
  }

  const spotlightTemplate = path.resolve("src/templates/spotlight.js")

  result.data.allVenuesJson.nodes
    .filter(venue =>
      venue.isClaimed === true ||
      venue.isClaimed === "true" ||
      venue.isClaimed === 1 ||
      venue.isClaimed === "1"
    )
    .forEach(venue => {
      createPage({
        path: `/venues/${venue.venueId}`,
        component: spotlightTemplate,
        defer: true,
        context: {
          id: venue.id,
          venueId: venue.venueId,
        },
      })
    })
}

exports.onCreatePage = async ({ page, actions }) => {
  const { createPage } = actions
  if (page.path.match(/^\/portal/)) {
    page.matchPath = "/portal/*"
    createPage(page)
  }
}

exports.createSchemaCustomization = ({ actions }) => {
  const { createTypes } = actions
  createTypes(`
    type VenuesJson implements Node {
      venueId: String!
      vname: String
      accOwner: String
      venueType: String
      isClaimed: Boolean!
      isMembership: String
      slug: String
      img: String
      alt: String
      tagline: String
      bio: String
      behavioralRules: [String]
      gearControl: [String]
      safetyEtiquette: [String]
      location: Location
      contact: Contact
      hours: [Hours]
      rangeType: [String]
      targetType: [String]
      tuningIndoor: [String]
      tuningOutdoor: [String]
      maxDistIndoor: String
      maxDistOutdoor: String
      laneCapIndoor: String
      laneCapOutdoor: String
      amenities: [String]
      services: [String]
      sanctioning: [String]
      sanctioningAssociationIds: [String]
      parentAssociationID: String
      associationScope: String
      inheritsRulesFromParent: Boolean
      sanctioningAssociations: [AssociationsJson] @link(by: "acronym", from: "sanctioning")
      canonicalSanctioningAssociations: [AssociationsJson] @link(by: "AssocID", from: "sanctioningAssociationIds")
      sanctions: [String]
      sanctionsAssociations: [AssociationsJson] @link(by: "AssocID", from: "sanctions")
      source: VenueSource
      bowTypes: [String]
      snipcartUserId: String
      subscriptionId: String
      subscriptionStatus: String
      subscriptionPlan: String
    }

    type ShootsJson implements Node {
      shootId: String!
      sname: String
      seriesName: String
      venueId: String
      venue: VenuesJson @link(by: "venueId", from: "venueId")
      associationId: String
      organizingAssociation: AssociationsJson @link(by: "AssocID", from: "associationId")
      description: String
      guidelines: String
      rulesReg: String
      associationType: String
      eventType: String
      associationID: String
      association: AssociationsJson @link(by: "acronym", from: "associationType")
      location: Location
      shootLocation: Location
      eventLocation: EventLocation
      date: String
      endDate: String
      startTime: String
      endTime: String
      schedule: [ShootSchedule]
      shootFormat: [String]
      shootType: [String]
      shootClass: [String]
      bowTypes: [String]
      skillLevel: [String]
      terrain: [String]
      currency: String
      entryFee: String
      pricing: [ShootPrice]
      prizes: String
      registrationUrl: String
      amenities: [String]
      isDestination: Boolean
      isVerified: Boolean
      isLeague: Boolean
      groupId: String
      eventLocations: [EventLocation]
      group: ShootGroupMetadata
      shootGroup: ShootGroupsJson @link(by: "groupId", from: "groupId")
      sanctioningAssociationIds: [String]
      sanctioningAssociations: [AssociationsJson] @link(by: "AssocID", from: "sanctioningAssociationIds")
      source: ShootSource
    }

    type ShootGroupsJson implements Node {
      groupId: String!
      groupName: String!
      groupType: String
      ownerAssociationId: String
      ownerAssociation: AssociationsJson @link(by: "AssocID", from: "ownerAssociationId")
      description: String
      source: ShootSource
    }

    type AssociationsJson implements Node {
      AssocID: String
      assocName: String
      acronym: String!
      membership: String
      websiteUrl: String
      logoUrl: String
      scope: String
      state: String
      parentID: String
      inheritsRulesFromParent: Boolean
      location: Location
      rulesUrl: String
      ruleBooks: JSON
    }

    type Location {
      address: String
      city: String
      state: String
      zip: String
      lat: Float
      lng: Float
    }

    type EventLocation {
      name: String
      address: String
      city: String
      state: String
      zip: String
      lat: Float
      lng: Float
    }

    type ShootGroupMetadata {
      groupId: String
      groupName: String
      groupType: String
      ownerAssociationId: String
    }

    type ShootSource {
      name: String
      url: String
      externalId: String
      relatedUrls: [String]
      lastSeenAt: Date
    }

    type VenueSource {
      name: String
      url: String
      externalId: String
    }

    type Contact {
      phone: String
      email: String
      website: String
      socials: [Social]
    }

    type Social {
      name: String
      url: String
    }

    type Hours {
      day: [String]
      open: String
      close: String
    }

    type ShootPrice {
      tier: String
      note: String
      cost1Day: Float
      cost2Days: Float
      cost3Days: Float
      cost4Days: Float
    }

    type ShootSchedule {
      date: String
      label: String
      startTime: String
      endTime: String
    }
  `)
}

exports.onPostBuild = ({ pathPrefix, reporter }) => {
  const publicDir = path.resolve(process.cwd(), "public")
  const workerPath = path.resolve(process.cwd(), "public/sw.js")
  if (!fs.existsSync(workerPath)) {
    throw new Error("Gatsby Offline did not generate public/sw.js.")
  }

  const workerSource = fs.readFileSync(workerPath, "utf8")
  const expectedEntries = buildCorePrecacheEntries({ publicDir, pathPrefix })
  if (!verifyWorkboxPrecacheAppend(workerSource, expectedEntries)) {
    throw new Error(
      "The generated service worker does not contain the complete revisioned ASFinder core precache list."
    )
  }

  const patchedWorker = patchNavigationPrecacheLookup(workerSource)
  if (!patchedWorker.includes("workbox.precaching.getCacheKeyForURL(resource)")) {
    throw new Error(
      "The generated service worker does not resolve revisioned route-resource cache keys."
    )
  }

  if (patchedWorker !== workerSource) {
    fs.writeFileSync(workerPath, patchedWorker)
    reporter.info(
      "Added revision-aware route-resource lookup to the Gatsby Offline navigation handler."
    )
  }
}
