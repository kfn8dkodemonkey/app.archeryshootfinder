const assert = require("node:assert/strict")
const crypto = require("node:crypto")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const test = require("node:test")
const vm = require("node:vm")
const {
  CORE_DIRECTORY_ROUTES,
  CORE_PRECACHE_MARKER,
  buildCorePrecacheEntries,
  createWorkboxPrecacheAppend,
  patchNavigationPrecacheLookup,
  verifyWorkboxPrecacheAppend,
} = require("./offlineCorePrecache.cjs")

const createBuildFixture = root => {
  const publicDir = path.join(root, "public")
  const files = new Map([
    ["page-data/app-data.json", "{}"],
    [
      "manifest.webmanifest",
      JSON.stringify({ icons: [{ src: "/icons/app.png" }] }),
    ],
    ["webpack.stats.json", ""],
    ["images/logo-sticker-pop.png", "logo"],
    ["offline-plugin-app-shell-fallback/index.html", "shell"],
    ["icons/app.png", "icon"],
    ["app.js", "app script"],
    ["app.css", "app styles"],
    ["shell.js", "shell component"],
    ["index.js", "home component"],
    ["events.js", "events component"],
    ["venues.js", "venues component"],
    ["associations.js", "associations component"],
    ["page-data/sq/d/1001.json", "home query"],
    ["page-data/sq/d/1002.json", "directory query"],
    ["page-data/sq/d/1003.json", "venue query"],
    ["page-data/sq/d/1004.json", "association query"],
  ])

  const chunkNames = {
    app: ["app.js", "app.css"],
    "component---cache-caches-gatsby-plugin-offline-app-shell-js": ["shell.js"],
    "component---src-pages-index-js": ["index.js"],
    "component---src-pages-events-js": ["events.js"],
    "component---src-pages-venues-js": ["venues.js"],
    "component---src-pages-associations-js": ["associations.js"],
  }
  files.set(
    "webpack.stats.json",
    JSON.stringify({ assetsByChunkName: chunkNames })
  )

  CORE_DIRECTORY_ROUTES.forEach((route, index) => {
    const pageData = {
      componentChunkName: Object.keys(chunkNames).find(name =>
        name.endsWith(
          route.route === "/" ? "index-js" : `${route.route.slice(1, -1)}-js`
        )
      ),
      staticQueryHashes: [String(1001 + index)],
    }
    files.set(route.pageData.slice(1), JSON.stringify(pageData))
  })

  for (const [relativePath, content] of files) {
    const filePath = path.join(publicDir, relativePath)
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    fs.writeFileSync(filePath, content)
  }

  return publicDir
}

test("core precache inventory includes public route data, static queries, and route assets only", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "asfinder-workbox-"))
  try {
    const publicDir = createBuildFixture(root)
    const entries = buildCorePrecacheEntries({ publicDir })
    const urls = entries.map(entry => entry.url)

    assert(urls.includes("/page-data/app-data.json"))
    assert(urls.includes("/page-data/index/page-data.json"))
    assert(urls.includes("/page-data/events/page-data.json"))
    assert(urls.includes("/page-data/venues/page-data.json"))
    assert(urls.includes("/page-data/associations/page-data.json"))
    assert(urls.includes("/page-data/sq/d/1001.json"))
    assert(urls.includes("/page-data/sq/d/1004.json"))
    assert(urls.includes("/events.js"))
    assert(urls.includes("/venues.js"))
    assert(urls.includes("/associations.js"))
    assert(urls.includes("/app.js"))
    assert(urls.includes("/app.css"))
    assert(urls.includes("/icons/app.png"))
    assert(!urls.some(url => url.includes("portal")))
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test("precache entries use content revisions and honor Gatsby pathPrefix", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "asfinder-workbox-"))
  try {
    const publicDir = createBuildFixture(root)
    const entries = buildCorePrecacheEntries({
      publicDir,
      pathPrefix: "/preview",
    })
    const routeData = entries.find(
      entry => entry.url === "/preview/page-data/events/page-data.json"
    )
    const bytes = fs.readFileSync(
      path.join(publicDir, "page-data/events/page-data.json")
    )

    assert.equal(
      routeData.revision,
      crypto.createHash("sha256").update(bytes).digest("hex")
    )
    assert(entries.every(entry => /^[a-f0-9]{64}$/.test(entry.revision)))
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test("precache inventory fails when a core route chunk or static query asset is missing", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "asfinder-workbox-"))
  try {
    const publicDir = createBuildFixture(root)
    const statsPath = path.join(publicDir, "webpack.stats.json")
    const stats = JSON.parse(fs.readFileSync(statsPath, "utf8"))
    delete stats.assetsByChunkName["component---src-pages-venues-js"]
    fs.writeFileSync(statsPath, JSON.stringify(stats))
    assert.throws(
      () => buildCorePrecacheEntries({ publicDir }),
      /Core offline build chunk is missing: component---src-pages-venues-js/
    )

    const restoredPublicDir = createBuildFixture(path.join(root, "restored"))
    fs.rmSync(path.join(restoredPublicDir, "page-data/sq/d/1003.json"))
    assert.throws(
      () => buildCorePrecacheEntries({ publicDir: restoredPublicDir }),
      /Required public offline resource is missing: \/page-data\/sq\/d\/1003\.json/
    )
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test("precache inventory rejects invalid static-query hashes and icon paths", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "asfinder-workbox-"))
  try {
    const publicDir = createBuildFixture(root)
    const eventsPath = path.join(publicDir, "page-data/events/page-data.json")
    const events = JSON.parse(fs.readFileSync(eventsPath, "utf8"))
    events.staticQueryHashes = ["../private"]
    fs.writeFileSync(eventsPath, JSON.stringify(events))
    assert.throws(
      () => buildCorePrecacheEntries({ publicDir }),
      /Core page data contains an invalid static-query hash/
    )

    const restoredPublicDir = createBuildFixture(path.join(root, "restored"))
    const manifestPath = path.join(restoredPublicDir, "manifest.webmanifest")
    fs.writeFileSync(
      manifestPath,
      JSON.stringify({ icons: [{ src: "https://outside.invalid/icon.png" }] })
    )
    assert.throws(
      () => buildCorePrecacheEntries({ publicDir: restoredPublicDir }),
      /invalid offline icon path/
    )
  } finally {
    fs.rmSync(root, { recursive: true, force: true })
  }
})

test("Workbox append extends the generated manifest through the shared precache controller", () => {
  const append = createWorkboxPrecacheAppend([
    { url: "/page-data/events/page-data.json", revision: "abc123" },
  ])

  assert(append.includes(CORE_PRECACHE_MARKER))
  assert(
    append.includes("self.__precacheManifest = existing.concat(additions)")
  )
  assert(append.includes("workbox.precaching.precache(additions)"))
  assert(!append.includes("precacheAndRoute"))
})

test("appended IIFE is separated from Gatsby Offline route registration", () => {
  const append = createWorkboxPrecacheAppend([
    { url: "/page-data/events/page-data.json", revision: "sha256-events" },
  ])
  const generatedBoundary = `workbox.routing.registerRoute(navigationRoute)\n${append}`
  const self = {
    location: { href: "https://asfinder.example/sw.js" },
    __precacheManifest: [],
  }

  assert.doesNotThrow(() =>
    vm.runInNewContext(generatedBoundary, {
      self,
      URL,
      navigationRoute: {},
      workbox: {
        routing: { registerRoute: () => undefined },
        precaching: { precache: () => {} },
      },
    })
  )
  assert.equal(self.__asfinderCorePrecacheEntryCount, 1)
})

test("generated worker verification requires the complete revisioned resource list", () => {
  const entries = [
    { url: "/page-data/events/page-data.json", revision: "sha256-events" },
    { url: "/component---src-pages-events-js.js", revision: "sha256-chunk" },
  ]
  const worker = `workbox.precaching.precacheAndRoute([]);${createWorkboxPrecacheAppend(
    entries
  )}`

  assert.equal(verifyWorkboxPrecacheAppend(worker, entries), true)
  assert.equal(verifyWorkboxPrecacheAppend(worker, entries.slice(0, 1)), false)
  assert.equal(verifyWorkboxPrecacheAppend(worker, []), false)
})

test("Workbox extension preserves generated entries and adds only missing URLs", () => {
  const generatedEntry = { url: "/existing.js", revision: null }
  const additions = [
    { url: "/existing.js", revision: "should-not-replace-generated" },
    { url: "/page-data/events/page-data.json", revision: "sha256-events" },
  ]
  const self = {
    location: { href: "https://asfinder.example/sw.js" },
    __precacheManifest: [generatedEntry],
  }
  let precacheInput

  vm.runInNewContext(createWorkboxPrecacheAppend(additions), {
    self,
    URL,
    workbox: {
      precaching: {
        precache: entries => {
          precacheInput = entries
        },
      },
    },
  })

  assert.equal(self.__precacheManifest[0].revision, null)
  assert.equal(self.__precacheManifest.length, 2)
  assert.equal(self.__precacheManifest[1].url, additions[1].url)
  assert.equal(precacheInput.length, 1)
  assert.equal(precacheInput[0].url, additions[1].url)
})

test("Gatsby Offline navigation resolves revisioned Workbox cache keys", () => {
  const source =
    "for (const resource of resources) {\n    if (!(await caches.match(resource))) {\n  }"
  const patched = patchNavigationPrecacheLookup(source)

  assert(
    patched.includes(
      "workbox.precaching.getCacheKeyForURL(resource) || resource"
    )
  )
  assert(patched.includes("caches.match(cacheKey)"))
  assert.equal(patchNavigationPrecacheLookup(patched), patched)
  assert.throws(() => patchNavigationPrecacheLookup("no Gatsby route check"))
})
