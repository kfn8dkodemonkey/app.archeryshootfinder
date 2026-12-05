const TARGET_CONFIG = {
  development: {
    databaseName: "ASFinder-Dev",
    uriVariable: "ASFINDER_MONGODB_URI_DEVELOPMENT",
  },
  production: {
    databaseName: "ASFinder",
    uriVariable: "ASFINDER_MONGODB_URI_PRODUCTION",
  },
}

function clearLegacyPublicMongoUris(env = process.env) {
  delete env.GATSBY_MONGO_URI
  delete env.GATSBY_MONGODB_URI
}

function resolveMongoConfig(env = process.env) {
  const target = env.ASFINDER_DATA_TARGET
  const targetConfig = TARGET_CONFIG[target]

  if (!targetConfig) {
    throw new Error(
      "ASFINDER_DATA_TARGET must be explicitly set to development or production"
    )
  }

  if (
    env.MONGODB_DATABASE &&
    env.MONGODB_DATABASE !== targetConfig.databaseName
  ) {
    throw new Error(
      "MONGODB_DATABASE conflicts with ASFINDER_DATA_TARGET; remove it or set the matching database"
    )
  }

  const uri = env[targetConfig.uriVariable]
  if (typeof uri !== "string" || !uri.trim()) {
    throw new Error(`${targetConfig.uriVariable} is required for this data target`)
  }

  let parsedUri
  try {
    parsedUri = new URL(uri.trim())
  } catch {
    throw new Error(`${targetConfig.uriVariable} must be a valid MongoDB URI`)
  }

  if (
    !["mongodb:", "mongodb+srv:"].includes(parsedUri.protocol) ||
    !parsedUri.hostname
  ) {
    throw new Error(`${targetConfig.uriVariable} must be a valid MongoDB URI`)
  }

  let uriDatabase
  try {
    uriDatabase = decodeURIComponent(parsedUri.pathname.replace(/^\/+/, ""))
  } catch {
    throw new Error(`${targetConfig.uriVariable} contains an invalid database path`)
  }

  if (uriDatabase && uriDatabase !== targetConfig.databaseName) {
    throw new Error(
      "MongoDB URI database path conflicts with ASFINDER_DATA_TARGET"
    )
  }

  return {
    target,
    databaseName: targetConfig.databaseName,
    uri: uri.trim(),
  }
}

module.exports = { clearLegacyPublicMongoUris, resolveMongoConfig }
