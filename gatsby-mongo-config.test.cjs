const test = require("node:test")
const assert = require("node:assert/strict")
const {
  clearLegacyPublicMongoUris,
  resolveMongoConfig,
} = require("./gatsby-mongo-config.cjs")

const developmentUri = "mongodb://dev-user:dev-pass@localhost:27017/ASFinder-Dev"
const productionUri = "mongodb+srv://prod-user:prod-pass@example.invalid/ASFinder"

test("development target selects only the development URI and database", () => {
  const config = resolveMongoConfig({
    ASFINDER_DATA_TARGET: "development",
    ASFINDER_MONGODB_URI_DEVELOPMENT: developmentUri,
    ASFINDER_MONGODB_URI_PRODUCTION: productionUri,
    NODE_ENV: "production",
  })

  assert.deepEqual(config, {
    target: "development",
    databaseName: "ASFinder-Dev",
    uri: developmentUri,
  })
})

test("production target selects only the production URI and database", () => {
  const config = resolveMongoConfig({
    ASFINDER_DATA_TARGET: "production",
    ASFINDER_MONGODB_URI_PRODUCTION: productionUri,
    NODE_ENV: "development",
  })

  assert.deepEqual(config, {
    target: "production",
    databaseName: "ASFinder",
    uri: productionUri,
  })
})

test("missing and unsupported data targets fail closed", () => {
  assert.throws(() => resolveMongoConfig({}), /ASFINDER_DATA_TARGET/)
  assert.throws(
    () => resolveMongoConfig({ ASFINDER_DATA_TARGET: "staging" }),
    /ASFINDER_DATA_TARGET/
  )
})

test("a matching target-specific URI is required; generic URI variables are ignored", () => {
  assert.throws(
    () => resolveMongoConfig({
      ASFINDER_DATA_TARGET: "development",
      MONGO_URI: productionUri,
      GATSBY_MONGO_URI: productionUri,
      GATSBY_MONGODB_URI: productionUri,
    }),
    /ASFINDER_MONGODB_URI_DEVELOPMENT/
  )
})

test("legacy GATSBY-prefixed Mongo URIs are removed before browser bundling", () => {
  const env = {
    GATSBY_MONGO_URI: productionUri,
    GATSBY_MONGODB_URI: productionUri,
    MONGO_URI: productionUri,
  }

  clearLegacyPublicMongoUris(env)

  assert.equal(env.GATSBY_MONGO_URI, undefined)
  assert.equal(env.GATSBY_MONGODB_URI, undefined)
  assert.equal(env.MONGO_URI, productionUri)
})

test("a legacy database override must agree with the explicit target", () => {
  assert.throws(
    () => resolveMongoConfig({
      ASFINDER_DATA_TARGET: "development",
      ASFINDER_MONGODB_URI_DEVELOPMENT: developmentUri,
      MONGODB_DATABASE: "ASFinder",
    }),
    /conflicts with ASFINDER_DATA_TARGET/
  )
})

test("a URI database path must agree with the explicit target", () => {
  assert.throws(
    () => resolveMongoConfig({
      ASFINDER_DATA_TARGET: "development",
      ASFINDER_MONGODB_URI_DEVELOPMENT: productionUri,
    }),
    /database path conflicts/
  )
})

test("invalid MongoDB URI schemes fail without including the URI in errors", () => {
  assert.throws(
    () => resolveMongoConfig({
      ASFINDER_DATA_TARGET: "development",
      ASFINDER_MONGODB_URI_DEVELOPMENT: "https://secret.example.invalid",
    }),
    error => {
      assert.match(error.message, /valid MongoDB URI/)
      assert.doesNotMatch(error.message, /secret\.example/)
      return true
    }
  )
})
