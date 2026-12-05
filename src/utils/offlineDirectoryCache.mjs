export const OFFLINE_DIRECTORY_PAGES = [
  { label: "Home", route: "/", path: "/page-data/index/page-data.json" },
  {
    label: "Events and Destination",
    route: "/events/",
    path: "/page-data/events/page-data.json",
  },
  {
    label: "Venues",
    route: "/venues/",
    path: "/page-data/venues/page-data.json",
  },
  {
    label: "Associations",
    route: "/associations/",
    path: "/page-data/associations/page-data.json",
  },
]

export const OFFLINE_PREPARATION_STORAGE_KEY =
  "asfinder-public-offline-preparation-v1"

export const getDirectoryResourcePaths = (
  pageDataByPath,
  manifest,
  origin,
  webpackStats
) => {
  const paths = new Set([
    "/page-data/app-data.json",
    ...OFFLINE_DIRECTORY_PAGES.map(page => page.path),
    "/manifest.webmanifest",
    "/webpack.stats.json",
    "/images/logo-sticker-pop.png",
  ])

  Object.values(pageDataByPath).forEach(pageData => {
    const hashes =
      pageData?.staticQueryHashes || pageData?.result?.staticQueryHashes || []
    hashes.forEach(hash => {
      if (/^\d+$/.test(String(hash))) {
        paths.add(`/page-data/sq/d/${hash}.json`)
      }
    })
  })

  const icons = manifest?.icons || []
  icons.forEach(icon => {
    if (!icon?.src) return

    try {
      const iconUrl = new URL(icon.src, origin)
      if (iconUrl.origin === origin)
        paths.add(`${iconUrl.pathname}${iconUrl.search}`)
    } catch {
      // Invalid optional manifest icons do not block the public directory data.
    }
  })

  const assetsByChunkName = webpackStats?.assetsByChunkName || {}
  Object.values(pageDataByPath).forEach(pageData => {
    const chunkName = pageData?.componentChunkName
    const assets = assetsByChunkName[chunkName]
    const chunkAssets = Array.isArray(assets) ? assets : [assets]

    chunkAssets.forEach(asset => {
      if (typeof asset !== "string") return

      try {
        const assetUrl = new URL(asset, origin)
        if (
          assetUrl.origin === origin &&
          /\.(?:js|css)$/.test(assetUrl.pathname)
        ) {
          paths.add(`${assetUrl.pathname}${assetUrl.search}`)
        }
      } catch {
        // Invalid optional build-asset entries do not become cache requests.
      }
    })
  })

  return [...paths]
}

export const readPreparationMetadata = storage => {
  try {
    const value = JSON.parse(
      storage?.getItem(OFFLINE_PREPARATION_STORAGE_KEY) || "null"
    )
    return value && typeof value.preparedAt === "string" ? value : null
  } catch {
    return null
  }
}

export const formatPreparationTime = value => {
  if (!value) return "the save time is unavailable"

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "the save time is unavailable"

  return date.toLocaleString()
}

export const hasSameRouteResources = (expected, stored) => {
  if (
    !Array.isArray(expected) ||
    !Array.isArray(stored) ||
    expected.length !== stored.length
  ) {
    return false
  }

  const expectedSet = new Set(expected)
  return (
    expectedSet.size === expected.length &&
    stored.every(resource => expectedSet.has(resource))
  )
}
