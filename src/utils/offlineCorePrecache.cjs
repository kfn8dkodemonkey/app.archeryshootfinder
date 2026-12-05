const crypto = require("crypto")
const fs = require("fs")
const path = require("path")

const CORE_DIRECTORY_ROUTES = [
  { route: "/", pageData: "/page-data/index/page-data.json" },
  { route: "/events/", pageData: "/page-data/events/page-data.json" },
  { route: "/venues/", pageData: "/page-data/venues/page-data.json" },
  {
    route: "/associations/",
    pageData: "/page-data/associations/page-data.json",
  },
]

const REQUIRED_PUBLIC_PATHS = [
  "/page-data/app-data.json",
  "/manifest.webmanifest",
  "/webpack.stats.json",
  "/images/logo-sticker-pop.png",
  "/offline-plugin-app-shell-fallback/index.html",
]

const LOCAL_ORIGIN = "https://asfinder.invalid"
const CORE_PRECACHE_MARKER = "asfinder-core-directory-precache-v2"

const readJson = filePath => JSON.parse(fs.readFileSync(filePath, "utf8"))

const normalizePublicPath = value => {
  let url
  try {
    url = new URL(value, LOCAL_ORIGIN)
  } catch {
    return null
  }

  if (url.origin !== LOCAL_ORIGIN) return null
  return `${url.pathname}${url.search}`
}

const getAssetNames = value => {
  const assets = Array.isArray(value) ? value : [value]
  return assets
    .map(asset => (typeof asset === "string" ? asset : asset?.name))
    .filter(asset => typeof asset === "string")
}

const addStatsAssets = (paths, stats, chunkName) => {
  const assets = getAssetNames(stats.assetsByChunkName?.[chunkName])
  if (assets.length === 0) {
    throw new Error(`Core offline build chunk is missing: ${chunkName}`)
  }

  for (const asset of assets) {
    const assetPath = normalizePublicPath(asset)
    if (!assetPath) {
      throw new Error(`Core offline build asset has an invalid path: ${asset}`)
    }
    paths.add(assetPath)
  }
}

const collectCorePublicPaths = publicDir => {
  const paths = new Set(REQUIRED_PUBLIC_PATHS)
  const pageDataByPath = {}

  for (const page of CORE_DIRECTORY_ROUTES) {
    const filePath = path.join(publicDir, page.pageData.replace(/^\//, ""))
    if (!fs.existsSync(filePath)) {
      throw new Error(
        `Core page data is missing from the build output: ${page.pageData}`
      )
    }
    pageDataByPath[page.pageData] = readJson(filePath)
    if (!pageDataByPath[page.pageData]?.componentChunkName) {
      throw new Error(
        `Core page data is missing its component chunk: ${page.pageData}`
      )
    }
    paths.add(page.pageData)
  }

  for (const publicPath of REQUIRED_PUBLIC_PATHS) {
    const filePath = path.join(publicDir, publicPath.replace(/^\//, ""))
    if (!fs.existsSync(filePath)) {
      throw new Error(
        `Required public offline resource is missing: ${publicPath}`
      )
    }
  }

  const manifest = readJson(path.join(publicDir, "manifest.webmanifest"))
  const stats = readJson(path.join(publicDir, "webpack.stats.json"))
  if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) {
    throw new Error("The app manifest does not list any offline icon assets.")
  }

  for (const pageData of Object.values(pageDataByPath)) {
    const hashes =
      pageData.staticQueryHashes || pageData.result?.staticQueryHashes || []
    if (!Array.isArray(hashes)) {
      throw new Error("Core page data contains an invalid static-query list.")
    }
    for (const hash of hashes) {
      if (!/^\d+$/.test(String(hash))) {
        throw new Error(
          `Core page data contains an invalid static-query hash: ${hash}`
        )
      }
      paths.add(`/page-data/sq/d/${hash}.json`)
    }
    addStatsAssets(paths, stats, pageData.componentChunkName)
  }

  addStatsAssets(paths, stats, "app")
  addStatsAssets(
    paths,
    stats,
    "component---cache-caches-gatsby-plugin-offline-app-shell-js"
  )

  for (const icon of manifest.icons || []) {
    const iconPath = icon?.src && normalizePublicPath(icon.src)
    if (!iconPath) {
      throw new Error("The app manifest contains an invalid offline icon path.")
    }
    paths.add(iconPath)
  }

  for (const publicPath of paths) {
    const filePath = path.resolve(publicDir, `.${publicPath.split("?")[0]}`)
    if (!filePath.startsWith(`${path.resolve(publicDir)}${path.sep}`)) {
      throw new Error(
        `Offline resource resolves outside the build output: ${publicPath}`
      )
    }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      throw new Error(
        `Required public offline resource is missing: ${publicPath}`
      )
    }
  }

  return [...paths].sort()
}

const applyPathPrefix = (publicPath, pathPrefix = "") => {
  const prefix =
    pathPrefix && pathPrefix !== "/"
      ? `/${pathPrefix.replace(/^\/+|\/+$/g, "")}`
      : ""
  return `${prefix}${publicPath}`
}

const buildCorePrecacheEntries = ({ publicDir, pathPrefix = "" }) =>
  collectCorePublicPaths(publicDir).map(publicPath => {
    const filePath = path.resolve(publicDir, `.${publicPath.split("?")[0]}`)
    const revision = crypto
      .createHash("sha256")
      .update(fs.readFileSync(filePath))
      .digest("hex")

    return {
      url: applyPathPrefix(publicPath, pathPrefix),
      revision,
    }
  })

const createWorkboxPrecacheAppend = entries => `
/* ${CORE_PRECACHE_MARKER}: revisioned public route data and matching assets. */
;(() => {
  const entries = ${JSON.stringify(entries)}
  const existing = Array.isArray(self.__precacheManifest)
    ? self.__precacheManifest
    : []
  const existingUrls = new Set(
    existing.map(entry =>
      new URL(typeof entry === "string" ? entry : entry.url, self.location.href).href
    )
  )
  const additions = entries.filter(entry =>
    !existingUrls.has(new URL(entry.url, self.location.href).href)
  )
  self.__precacheManifest = existing.concat(additions)
  self.__asfinderCorePrecacheEntryCount = additions.length
  workbox.precaching.precache(additions)
})()
`

const verifyWorkboxPrecacheAppend = (workerSource, entries) => {
  const markerCount = workerSource.split(CORE_PRECACHE_MARKER).length - 1
  if (markerCount !== 1) return false

  return (
    workerSource.includes(";(() => {") &&
    workerSource.includes(`const entries = ${JSON.stringify(entries)}`) &&
    workerSource.includes(
      "self.__precacheManifest = existing.concat(additions)"
    ) &&
    workerSource.includes("workbox.precaching.precache(additions)")
  )
}

const patchNavigationPrecacheLookup = workerSource => {
  const oldLookup = "if (!(await caches.match(resource))) {"
  const newLookup =
    "const cacheKey = workbox.precaching.getCacheKeyForURL(resource) || resource\n    if (!(await caches.match(cacheKey))) {"
  const occurrences = workerSource.split(oldLookup).length - 1

  if (
    occurrences === 0 &&
    workerSource.includes("getCacheKeyForURL(resource)")
  ) {
    return workerSource
  }
  if (occurrences !== 1) {
    throw new Error(
      `Expected one Gatsby Offline route-resource cache check; found ${occurrences}.`
    )
  }

  return workerSource.replace(oldLookup, newLookup)
}

module.exports = {
  CORE_DIRECTORY_ROUTES,
  CORE_PRECACHE_MARKER,
  REQUIRED_PUBLIC_PATHS,
  buildCorePrecacheEntries,
  collectCorePublicPaths,
  createWorkboxPrecacheAppend,
  patchNavigationPrecacheLookup,
  verifyWorkboxPrecacheAppend,
}
