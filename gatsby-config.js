// gatsby-config.js
const fs = require("fs")
const path = require("path")
const dotenv = require("dotenv")
const { clearLegacyPublicMongoUris } = require("./gatsby-mongo-config.cjs")

const inheritedTargetUris = {
  development: process.env.ASFINDER_MONGODB_URI_DEVELOPMENT,
  production: process.env.ASFINDER_MONGODB_URI_PRODUCTION,
}

dotenv.config({
  path: `.env.${process.env.NODE_ENV}`,
})

const targetUriVariables = {
  development: "ASFINDER_MONGODB_URI_DEVELOPMENT",
  production: "ASFINDER_MONGODB_URI_PRODUCTION",
}
const dataTarget = process.env.ASFINDER_DATA_TARGET
const targetUriVariable = targetUriVariables[dataTarget]

// Load only the selected target URI from its matching env file. This keeps a
// production-mode Gatsby build able to source development data without using
// the URI from .env.production as a fallback.
if (targetUriVariable && !inheritedTargetUris[dataTarget]) {
  const targetEnvPath = path.join(__dirname, `.env.${dataTarget}`)
  delete process.env[targetUriVariable]

  if (fs.existsSync(targetEnvPath)) {
    const targetEnv = dotenv.parse(fs.readFileSync(targetEnvPath))
    if (targetEnv[targetUriVariable]) {
      process.env[targetUriVariable] = targetEnv[targetUriVariable]
    }
  }
}

clearLegacyPublicMongoUris()

/**
 * @type {import('gatsby').GatsbyConfig}
 */
module.exports = {
  siteMetadata: {
    title: `ASFinder`,
    description: `Find your Next Target!`,
    author: `@archeryshootfinder`,
    siteUrl: `https://app.archeryshootfinder.com`,
  },
  plugins: [
    `gatsby-plugin-image`,
    {
      resolve: `gatsby-source-filesystem`,
      options: {
        name: `images`,
        path: `${__dirname}/src/images`,
      },
    },
    `gatsby-plugin-netlify`,
    `gatsby-transformer-sharp`,
    `gatsby-plugin-sharp`,
    {
      resolve: `gatsby-plugin-manifest`,
      options: {
        name: `Archery Shoot Finder`,
        short_name: `ASFinder`,
        description: `Find archery shoots, tournaments, and events near you`,
        start_url: `/`,
        scope: `/`,
        display: `standalone`,
        orientation: `portrait`,
        background_color: `#f4efe4`,
        theme_color: `#33281f`,
        lang: `en`,
        categories: [`sports`, `events`, `outdoors`],
        icon: `src/images/logo-sticker-512.png`,
        icon_options: {
          purpose: `any maskable`,
        },
        // REMOVE the manual icons array entirely
      },
    },
    // gatsby-config.js
    {
      resolve: "asfinder-offline-precache",
    },
    {
      resolve: `gatsby-plugin-offline`,
      options: {
        // Pre-cache the shared shell and primary public directory page assets.
        // Venue detail routes are cached at runtime after a user visits them.
        precachePages: [`/`, `/events/`, `/venues/`, `/associations/`],
        appendScript: path.join(
          __dirname,
          "public/.asfinder-offline-core-precache.js"
        ),
        workboxConfig: {
          // Cache only public directory page data; never cache portal/account JSON.
          // Keep this array aligned with Gatsby Offline's default rules because
          // the plugin merges Workbox arrays by index.
          runtimeCaching: [
            ...(process.env.CYPRESS_SUPPORT
              ? [{ urlPattern: /\/__cypress\//, handler: `NetworkOnly` }]
              : []),
            {
              urlPattern: /(\.js$|\.css$|static\/)/,
              handler: `CacheFirst`,
            },
            {
              urlPattern:
                /^https?:.*(?:\/page-data\/(?:app-data\.json|(?:index|events|venues|associations|venues\/[^/]+)\/page-data\.json|sq\/d\/\d+\.json)|\/webpack\.stats\.json)$/,
              handler: `StaleWhileRevalidate`,
            },
            {
              urlPattern:
                /^https?:.*\.(?:png|jpg|jpeg|webp|avif|svg|gif|tiff|woff|woff2|webmanifest)(?:\?.*)?$/,
              handler: `StaleWhileRevalidate`,
            },
            {
              urlPattern: /^https?:\/\/fonts\.googleapis\.com\/css/,
              handler: `StaleWhileRevalidate`,
            },
          ],
        },
      },
    },
    `gatsby-transformer-json`,
  ],
}
