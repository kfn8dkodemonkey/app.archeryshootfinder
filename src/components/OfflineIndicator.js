import * as React from "react"
import {
  OFFLINE_DIRECTORY_PAGES,
  OFFLINE_PREPARATION_STORAGE_KEY,
  formatPreparationTime,
  getDirectoryResourcePaths,
  hasSameRouteResources,
  readPreparationMetadata,
} from "../utils/offlineDirectoryCache.mjs"

const APP_SHELL_PATH = "/offline-plugin-app-shell-fallback/index.html"
const CACHE_CHECK_ATTEMPTS = 12
const CACHE_CHECK_DELAY_MS = 150

const absoluteUrl = path => new URL(path, window.location.origin).href

const getRevisionedPrecacheResponse = async requestPath => {
  const expected = new URL(absoluteUrl(requestPath))
  const cacheNames = (await caches.keys()).filter(
    name => name.includes("gatsby-plugin-offline") && name.includes("precache-v2")
  )

  for (const name of cacheNames) {
    const cache = await caches.open(name)
    const requests = await cache.keys()
    const request = requests.find(candidate => {
      const cachedUrl = new URL(candidate.url)
      if (
        cachedUrl.origin !== expected.origin ||
        cachedUrl.pathname !== expected.pathname ||
        !cachedUrl.searchParams.has("__WB_REVISION__")
      ) {
        return false
      }

      cachedUrl.searchParams.delete("__WB_REVISION__")
      return cachedUrl.href === expected.href
    })

    if (request) return cache.match(request)
  }

  return null
}

const getCachedResponse = async path => {
  const revisionedPrecacheResponse = await getRevisionedPrecacheResponse(path)
  if (revisionedPrecacheResponse) return revisionedPrecacheResponse

  return caches.match(absoluteUrl(path))
}

const waitForCoreRouteResourceRegistrar = async () => {
  for (let attempt = 0; attempt < CACHE_CHECK_ATTEMPTS; attempt += 1) {
    const ensureRouteResources = window.__asfinderEnsureCoreRouteResources
    if (typeof ensureRouteResources === "function") return ensureRouteResources

    await new Promise(resolve =>
      window.setTimeout(resolve, CACHE_CHECK_DELAY_MS)
    )
  }

  throw new Error("Gatsby route metadata is unavailable for core directories.")
}

const readGatsbyRouteResources = routes =>
  new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("Gatsby offline route metadata storage is unavailable."))
      return
    }

    const request = window.indexedDB.open("keyval-store")
    request.onupgradeneeded = event => {
      if (event.oldVersion === 0) request.transaction.abort()
    }
    request.onerror = () =>
      reject(
        request.error || new Error("Gatsby route metadata could not be read.")
      )
    request.onsuccess = () => {
      const database = request.result
      if (!database.objectStoreNames.contains("keyval")) {
        database.close()
        reject(new Error("Gatsby route metadata store is unavailable."))
        return
      }

      const transaction = database.transaction("keyval", "readonly")
      const store = transaction.objectStore("keyval")
      const values = {}
      routes.forEach(route => {
        const getRequest = store.get(`resources:${route.path}`)
        getRequest.onsuccess = () => {
          values[route.path] = getRequest.result
        }
        getRequest.onerror = () => transaction.abort()
      })
      transaction.oncomplete = () => {
        database.close()
        resolve(values)
      }
      transaction.onerror = () => {
        database.close()
        reject(
          transaction.error ||
            new Error("Gatsby route metadata could not be read.")
        )
      }
      transaction.onabort = () => {
        database.close()
        reject(
          transaction.error ||
            new Error("Gatsby route metadata could not be read.")
        )
      }
    }
  })

const verifyGatsbyRouteResources = async routes => {
  if (
    !Array.isArray(routes) ||
    routes.length !== OFFLINE_DIRECTORY_PAGES.length
  )
    return false

  for (let attempt = 0; attempt < CACHE_CHECK_ATTEMPTS; attempt += 1) {
    try {
      const storedResources = await readGatsbyRouteResources(routes)
      const isComplete = routes.every(route =>
        hasSameRouteResources(route.resources, storedResources[route.path])
      )
      if (isComplete) return true
    } catch {
      return false
    }

    await new Promise(resolve =>
      window.setTimeout(resolve, CACHE_CHECK_DELAY_MS)
    )
  }

  return false
}

const readCachedDirectoryResources = async () => {
  if (!("serviceWorker" in navigator) || !navigator.serviceWorker.controller) {
    return { ready: false, missing: "active service worker" }
  }

  const pageDataByPath = {}
  const sources = {}

  for (const page of OFFLINE_DIRECTORY_PAGES) {
    const response = await getCachedResponse(page.path)
    if (!response) return { ready: false, missing: page.label }

    try {
      pageDataByPath[page.path] = await response.clone().json()
      const lastModified = response.headers.get("last-modified")
      if (lastModified) sources[page.label] = lastModified
    } catch {
      return { ready: false, missing: `${page.label} data` }
    }
  }

  const manifestResponse = await getCachedResponse("/manifest.webmanifest")
  if (!manifestResponse) return { ready: false, missing: "app manifest" }

  let manifest
  try {
    manifest = await manifestResponse.clone().json()
  } catch {
    return { ready: false, missing: "app manifest" }
  }

  const webpackStatsResponse = await getCachedResponse("/webpack.stats.json")
  if (!webpackStatsResponse)
    return { ready: false, missing: "Gatsby route asset manifest" }

  let webpackStats
  try {
    webpackStats = await webpackStatsResponse.clone().json()
  } catch {
    return { ready: false, missing: "Gatsby route asset manifest" }
  }

  const paths = getDirectoryResourcePaths(
    pageDataByPath,
    manifest,
    window.location.origin,
    webpackStats
  )
  paths.push(APP_SHELL_PATH)

  for (const path of paths) {
    if (!(await getCachedResponse(path))) {
      return { ready: false, missing: path }
    }
  }

  let routeResources
  try {
    const ensureRouteResources = window.__asfinderEnsureCoreRouteResources
    if (typeof ensureRouteResources !== "function") {
      return { ready: false, missing: "Gatsby core-route resource metadata" }
    }
    routeResources = await ensureRouteResources()
  } catch {
    return { ready: false, missing: "Gatsby core-route resource metadata" }
  }

  if (!(await verifyGatsbyRouteResources(routeResources))) {
    try {
      routeResources = await window.__asfinderEnsureCoreRouteResources({
        refresh: true,
      })
    } catch {
      return { ready: false, missing: "Gatsby core-route resource metadata" }
    }

    if (!(await verifyGatsbyRouteResources(routeResources))) {
      return { ready: false, missing: "Gatsby core-route resource metadata" }
    }
  }

  for (const route of routeResources) {
    for (const resource of route.resources) {
      if (!(await getCachedResponse(resource))) {
        return { ready: false, missing: resource }
      }
    }
  }

  return { ready: true, paths, sources }
}

const waitForController = async () => {
  if (!("serviceWorker" in navigator)) {
    throw new Error("Offline storage is unavailable in this browser.")
  }

  const registration = await navigator.serviceWorker.ready
  const scopeUrl = new URL(registration.scope)
  if (
    scopeUrl.origin !== window.location.origin ||
    !window.location.pathname.startsWith(scopeUrl.pathname)
  ) {
    throw new Error(
      "The offline service worker does not cover this ASFinder page."
    )
  }
  if (navigator.serviceWorker.controller) return

  await new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange
      )
      reject(
        new Error(
          "The offline service worker is not controlling this page yet."
        )
      )
    }, 8000)

    const onControllerChange = () => {
      window.clearTimeout(timeoutId)
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        onControllerChange
      )
      resolve()
    }

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      onControllerChange
    )
    if (navigator.serviceWorker.controller) onControllerChange()
  })
}

const waitForCacheWrites = async () => {
  for (let attempt = 0; attempt < CACHE_CHECK_ATTEMPTS; attempt += 1) {
    const cached = await readCachedDirectoryResources()
    if (cached.ready) return cached
    await new Promise(resolve =>
      window.setTimeout(resolve, CACHE_CHECK_DELAY_MS)
    )
  }

  return readCachedDirectoryResources()
}

const fetchPublicResource = async path => {
  const response = await fetch(absoluteUrl(path), {
    cache: "no-cache",
    credentials: "omit",
  })

  if (!response.ok) {
    throw new Error(
      `A required public resource could not be saved (${response.status}).`
    )
  }

  return response
}

const preparePublicDirectories = async () => {
  await waitForController()

  const ensureRouteResources = await waitForCoreRouteResourceRegistrar()
  const routeResources = await ensureRouteResources()

  const pageDataByPath = {}
  const pageSources = {}

  for (const page of OFFLINE_DIRECTORY_PAGES) {
    const response = await fetchPublicResource(page.path)
    try {
      pageDataByPath[page.path] = await response.clone().json()
    } catch {
      throw new Error(`${page.label} data could not be read.`)
    }

    const lastModified = response.headers.get("last-modified")
    if (lastModified) pageSources[page.label] = lastModified
  }

  const manifestResponse = await fetchPublicResource("/manifest.webmanifest")
  let manifest
  try {
    manifest = await manifestResponse.clone().json()
  } catch {
    throw new Error("The app manifest could not be read.")
  }

  const webpackStatsResponse = await fetchPublicResource("/webpack.stats.json")
  let webpackStats
  try {
    webpackStats = await webpackStatsResponse.clone().json()
  } catch {
    throw new Error("The Gatsby route asset manifest could not be read.")
  }

  const resourcePaths = getDirectoryResourcePaths(
    pageDataByPath,
    manifest,
    window.location.origin,
    webpackStats
  )
  routeResources.forEach(route => resourcePaths.push(...route.resources))
  resourcePaths.push(APP_SHELL_PATH)

  const alreadyFetched = new Set([
    ...OFFLINE_DIRECTORY_PAGES.map(page => page.path),
    "/manifest.webmanifest",
    "/webpack.stats.json",
  ])
  for (const path of resourcePaths) {
    if (alreadyFetched.has(path)) continue
    await fetchPublicResource(path)
  }

  const verified = await waitForCacheWrites()
  if (!verified.ready) {
    throw new Error(
      "The browser did not confirm that all required public resources were stored."
    )
  }

  return {
    ...verified,
    sources: { ...verified.sources, ...pageSources },
  }
}

const describeSourceTimes = sources => {
  const entries = Object.entries(sources || {})
    .map(([label, value]) => {
      const timestamp = new Date(value)
      return Number.isNaN(timestamp.getTime())
        ? null
        : `${label}: ${timestamp.toLocaleString()}`
    })
    .filter(Boolean)

  return entries.length
    ? `Source timestamps available — ${entries.join("; ")}.`
    : "A source-data update timestamp was not provided by the server."
}

const OfflineIndicator = () => {
  const [online, setOnline] = React.useState(true)
  const [phase, setPhase] = React.useState("checking")
  const [savedAt, setSavedAt] = React.useState(null)
  const [sourceTimes, setSourceTimes] = React.useState({})
  const [message, setMessage] = React.useState("")
  const preparingRef = React.useRef(false)

  const prepare = React.useCallback(async () => {
    if (preparingRef.current) return
    if (!navigator.onLine) {
      setPhase("incomplete")
      setMessage(
        "You’re offline. Directory preparation will retry when you reconnect."
      )
      return
    }

    preparingRef.current = true
    setPhase("preparing")
    setMessage(
      "Preparing public directories for offline use. You can keep using ASFinder."
    )

    try {
      const result = await preparePublicDirectories()
      const verifiedAt = new Date().toISOString()
      setSavedAt(verifiedAt)
      setSourceTimes(result.sources)
      setPhase("ready")
      setMessage(
        "Public directories and required app resources are stored on this device."
      )

      try {
        localStorage.setItem(
          OFFLINE_PREPARATION_STORAGE_KEY,
          JSON.stringify({ preparedAt: verifiedAt, sources: result.sources })
        )
      } catch {
        // Cache verification remains valid if browser metadata storage is unavailable.
      }
    } catch (error) {
      let previousResourcesReady = false
      try {
        previousResourcesReady = (await readCachedDirectoryResources()).ready
      } catch {
        previousResourcesReady = false
      }
      setPhase("failed")
      setMessage(
        `${
          error?.message || "Public directories could not be fully prepared."
        } ${
          previousResourcesReady
            ? "The previously stored public directory resources remain available offline."
            : "The required offline resource set is not verified; do not rely on offline directory access yet."
        }`
      )
    } finally {
      preparingRef.current = false
    }
  }, [])

  React.useEffect(() => {
    let active = true
    const updateConnection = () => setOnline(navigator.onLine)

    const initialize = async () => {
      setOnline(navigator.onLine)

      if (!("caches" in window)) {
        setPhase("failed")
        setMessage(
          "This browser does not provide the storage needed for offline directories."
        )
        return
      }

      let metadata = null
      try {
        metadata = readPreparationMetadata(window.localStorage)
      } catch {
        // The browser may deny local metadata access while still allowing CacheStorage.
      }
      setSavedAt(metadata?.preparedAt || null)
      setSourceTimes(metadata?.sources || {})

      try {
        const stored = await readCachedDirectoryResources()
        if (!active) return

        if (stored.ready) {
          setPhase("ready")
          setMessage(
            "Public directories and required app resources are stored on this device."
          )
        } else if (navigator.onLine) {
          prepare()
        } else {
          setPhase("incomplete")
          setMessage(
            "You’re offline. Some public directories are not saved on this device yet."
          )
        }
      } catch {
        if (!active) return
        if (navigator.onLine) prepare()
        else {
          setPhase("incomplete")
          setMessage(
            "You’re offline. Saved directory resources could not be verified."
          )
        }
      }
    }

    const handleOnline = () => {
      updateConnection()
      prepare()
    }
    const handleOffline = () => updateConnection()

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    initialize()

    return () => {
      active = false
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [prepare])

  if (!message && phase === "checking") return null

  const timeLabel = savedAt
    ? `Required resources last verified on this device: ${formatPreparationTime(
        savedAt
      )}.`
    : "The local save time is unavailable."
  const isReady = phase === "ready"

  return (
    <section
      className={`offline-directory-status offline-directory-status--${phase}`}
      aria-label="Offline directory preparation"
    >
      <p
        className="offline-directory-status__message"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {message}
        {isReady && ` ${timeLabel} ${describeSourceTimes(sourceTimes)}`}
        {isReady &&
          " Browser storage can be cleared automatically; resources are checked again when ASFinder opens."}
      </p>
      {!online && (
        <p className="offline-directory-status__limits">
          Maps, external websites, registration, and live directions may require
          connectivity. Venue Spotlight pages are available offline only after
          being opened online.
        </p>
      )}
      {phase === "preparing" && (
        <span className="visually-hidden">Preparation is in progress.</span>
      )}
      {(phase === "failed" || phase === "incomplete") && (
        <button
          className="offline-directory-status__retry"
          type="button"
          onClick={prepare}
          disabled={!online || phase === "preparing"}
        >
          {online ? "Retry saving directories" : "Retry when online"}
        </button>
      )}
    </section>
  )
}

export default OfflineIndicator
