import test from "node:test"
import assert from "node:assert/strict"
import {
  OFFLINE_DIRECTORY_PAGES,
  OFFLINE_PREPARATION_STORAGE_KEY,
  formatPreparationTime,
  getDirectoryResourcePaths,
  hasSameRouteResources,
  readPreparationMetadata,
} from "./offlineDirectoryCache.mjs"

test("offline preparation includes all four public directory page-data routes", () => {
  assert.deepEqual(
    OFFLINE_DIRECTORY_PAGES.map(page => page.route),
    ["/", "/events/", "/venues/", "/associations/"]
  )
  assert.deepEqual(
    OFFLINE_DIRECTORY_PAGES.map(page => page.path),
    [
      "/page-data/index/page-data.json",
      "/page-data/events/page-data.json",
      "/page-data/venues/page-data.json",
      "/page-data/associations/page-data.json",
    ]
  )
})

test("resource list includes public static queries, logo, manifest, and same-origin icons", () => {
  const paths = getDirectoryResourcePaths(
    {
      "/page-data/events/page-data.json": {
        staticQueryHashes: ["12345", "invalid"],
      },
      "/page-data/venues/page-data.json": {
        staticQueryHashes: ["67890"],
        componentChunkName: "component---src-pages-venues-js",
      },
    },
    {
      icons: [
        { src: "/icons/icon-192.png?v=1" },
        { src: "https://external.example/icon.png" },
      ],
    },
    "https://asfinder.example",
    {
      assetsByChunkName: {
        "component---src-pages-venues-js": [
          "framework-abcd.js",
          "component---src-pages-venues-js-1234.js",
          "https://external.example/chunk.js",
          "notes.txt",
        ],
      },
    }
  )

  assert(paths.includes("/page-data/sq/d/12345.json"))
  assert(paths.includes("/page-data/sq/d/67890.json"))
  assert(paths.includes("/page-data/app-data.json"))
  assert(paths.includes("/webpack.stats.json"))
  assert(paths.includes("/manifest.webmanifest"))
  assert(paths.includes("/images/logo-sticker-pop.png"))
  assert(paths.includes("/icons/icon-192.png?v=1"))
  assert(paths.includes("/framework-abcd.js"))
  assert(paths.includes("/component---src-pages-venues-js-1234.js"))
  assert(!paths.some(path => path.includes("external.example")))
  assert(!paths.some(path => path.includes("invalid")))
})

test("preparation metadata accepts only a valid stored timestamp record", () => {
  const storage = {
    getItem: key =>
      key === OFFLINE_PREPARATION_STORAGE_KEY
        ? JSON.stringify({ preparedAt: "2026-11-19T12:00:00.000Z" })
        : null,
  }

  assert.equal(
    readPreparationMetadata(storage)?.preparedAt,
    "2026-11-19T12:00:00.000Z"
  )
  assert.equal(readPreparationMetadata({ getItem: () => "not-json" }), null)
  assert.equal(readPreparationMetadata(null), null)
})

test("saved-time formatting handles unavailable and invalid values", () => {
  assert.equal(formatPreparationTime(null), "the save time is unavailable")
  assert.equal(
    formatPreparationTime("not-a-date"),
    "the save time is unavailable"
  )
  assert.notEqual(
    formatPreparationTime("2026-11-19T12:00:00.000Z"),
    "the save time is unavailable"
  )
})

test("Gatsby route metadata must match the current route resource list", () => {
  assert.equal(
    hasSameRouteResources(
      ["/route.js", "/page-data/events/page-data.json"],
      ["/page-data/events/page-data.json", "/route.js"]
    ),
    true
  )
  assert.equal(hasSameRouteResources(["/route.js"], []), false)
  assert.equal(hasSameRouteResources(["/route.js"], ["/stale-route.js"]), false)
  assert.equal(
    hasSameRouteResources(
      ["/route.js", "/route.js"],
      ["/route.js", "/route.js"]
    ),
    false
  )
  assert.equal(hasSameRouteResources(null, ["/route.js"]), false)
})
