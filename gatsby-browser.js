import "bootstrap/dist/css/bootstrap.min.css"
import "bootstrap/dist/js/bootstrap.bundle.min.js"
import "./src/styles/global.css"
import { navigate } from "gatsby"
import { OFFLINE_DIRECTORY_PAGES } from "./src/utils/offlineDirectoryCache.mjs"

// Global browser entry lifecycle execution hook
export const onClientEntry = () => {
  if (typeof window === "undefined") return

  // Catch missing asset chunks seamlessly when navigating offline
  window.addEventListener("unhandledrejection", event => {
    if (event.reason && /Loading chunk \d+ failed/.test(event.reason)) {
      console.warn(
        "PWA asset chunk failed to load offline. Fetching fallback state..."
      )
    }
  })

  // Listen for global clicks on the page
  window.addEventListener("click", e => {
    // Check if Snipcart API is loaded and available
    if (window.Snipcart && typeof window.Snipcart.api === "object") {
      // Identify if the user clicked a nav link (adjust selectors if needed)
      const isNavLink =
        e.target.closest("nav a") ||
        e.target.closest("footer a") ||
        e.target.closest(".nav-link")

      if (isNavLink) {
        // Force the Snipcart modal to close cleanly
        window.Snipcart.api.modal.close()
      }
    }
  })
}

// Register Gatsby's route-resource allowlist for every core public directory.
// Gatsby Offline uses these IndexedDB entries to decide whether a navigation
// can be served from its cached app shell without a network connection.
export const onRouteUpdate = ({ loadPage, getResourceURLsForPathname }) => {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return
  if (window.__asfinderCoreRouteResourcesPromise) return

  window.__asfinderEnsureCoreRouteResources = ({ refresh = false } = {}) => {
    if (window.___swUpdated) {
      return Promise.reject(
        new Error(
          "Reload the updated app before registering offline route resources."
        )
      )
    }

    if (!refresh && window.__asfinderCoreRouteResourcesPromise) {
      return window.__asfinderCoreRouteResourcesPromise
    }

    window.__asfinderCoreRouteResourcesPromise = (async () => {
      const registration = await navigator.serviceWorker.ready
      const worker = navigator.serviceWorker.controller || registration.active
      if (!worker) throw new Error("The offline service worker is not active.")

      const routes = []
      for (const page of OFFLINE_DIRECTORY_PAGES) {
        const pageResult = await loadPage(page.route)
        if (!pageResult || pageResult.status === "error" || pageResult.error) {
          throw new Error(`${page.label} route resources could not be loaded.`)
        }

        const resources = getResourceURLsForPathname(page.route)
        if (!Array.isArray(resources) || resources.length === 0) {
          throw new Error(`${page.label} route resources are unavailable.`)
        }

        const areSameOrigin = resources.every(resource => {
          try {
            return (
              new URL(resource, window.location.origin).origin ===
              window.location.origin
            )
          } catch {
            return false
          }
        })
        if (!areSameOrigin) {
          throw new Error(
            `${page.label} includes a resource outside the public app origin.`
          )
        }

        worker.postMessage({
          gatsbyApi: "setPathResources",
          path: page.route,
          resources,
        })
        routes.push({ path: page.route, resources })
      }

      window.__asfinderCoreRouteResources = routes
      return routes
    })().catch(error => {
      window.__asfinderCoreRouteResourcesPromise = null
      throw error
    })

    return window.__asfinderCoreRouteResourcesPromise
  }

  window.__asfinderEnsureCoreRouteResources().catch(error => {
    console.warn("ASFinder offline route preparation is incomplete.", error)
  })
}

// Prompt users to reload immediately when a fresh Netlify deployment is detected
export const onServiceWorkerUpdateReady = () => {
  const answer = window.confirm(
    `Archery Shoot Finder has been updated. ` +
      `Reload now to display the latest public directory data? ` +
      `Reloading may reset current filters and expanded cards.`
  )

  if (answer === true) {
    window.location.reload()
  }
}

// === Snipcart v2 Lifecycle Handler ===
const initSnipcartHandler = () => {
  if (!window.Snipcart) return

  // EVENT HOOK: Triggers instantly when a Venue successfully logs in
  window.Snipcart.subscribe("authentication.success", user => {
    if (window.Snipcart.api && window.Snipcart.api.modal) {
      window.Snipcart.api.modal.close()
    }

    if (window.location.hash.includes("!/")) {
      window.history.replaceState("", document.title, window.location.pathname)
    }

    window.dispatchEvent(
      new CustomEvent("snipcart:user-logged-in", {
        detail: { email: user.email },
      })
    )

    /*
      FIXED: Updated destination route path string from "/portal/admin-dashboard" directly to "/portal/"
    */
    setTimeout(() => {
      window.location.href = "/portal/"
    }, 100)
  })

  // EVENT HOOK: Triggers when an order/subscription checkout completes
  window.Snipcart.subscribe("order.completed", data => {
    if (window.Snipcart.api && window.Snipcart.api.modal) {
      window.Snipcart.api.modal.close()
    }

    const companyName =
      data.billingAddress?.company || data.billingAddress?.name || "Venue"
    const email = data.email

    window.dispatchEvent(
      new CustomEvent("snipcart:user-logged-in", {
        detail: { companyName, email },
      })
    )

    /*
      FIXED: Updated payment completion route path string directly to "/portal/" as well
    */
    setTimeout(() => {
      window.location.href = "/portal/"
    }, 100)
  })

  // CLEANER HOOK: Catches manual modal close actions
  window.Snipcart.subscribe("page.closed", () => {
    if (window.location.hash.includes("!/")) {
      const cleanPath = window.location.pathname
      navigate(cleanPath, { replace: true })
      window.location.reload()
    }
  })
}

// Check if Snipcart is loaded or wire up the browser event listener
if (window.Snipcart?.ready) {
  initSnipcartHandler()
} else {
  // FIXED: Simplified bracket syntax block initialization safely
  document.addEventListener("snipcart.ready", initSnipcartHandler, {
    once: true,
  })
}
