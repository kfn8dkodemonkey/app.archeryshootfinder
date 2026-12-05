// src/components/layout/Layout.js
import * as React from "react"
import { useStaticQuery, graphql } from "gatsby"
import Navbar from "./Navbar"
import MapComponent from "../map/map"
import Footer from "./Footer"
import OfflineIndicator from "../OfflineIndicator"

const Layout = ({
  children,
  view,
  setView,
  mapProps,
  listProps,
  mapViewHeader,
  listViewContent,
  pageClassName = "",
}) => {
  React.useEffect(() => {
    const closeSnipcartOnOutsideClick = event => {
      const target = event.target
      if (!(target instanceof Element)) return

      const snipcartControl = target.closest(
        "#snipcart-main-container, .snipcart-user-profile, .snipcart-add-item, .snipcart-edit-profile"
      )
      if (snipcartControl) return

      window.Snipcart?.api?.modal?.close?.()
    }

    document.addEventListener("click", closeSnipcartOnOutsideClick, true)
    return () =>
      document.removeEventListener("click", closeSnipcartOnOutsideClick, true)
  }, [])

  const data = useStaticQuery(graphql`
    query SiteTitleQuery {
      site {
        siteMetadata {
          title
          description
        }
      }
    }
  `)

  const mainClass = "container-fluid gx-0 flex-grow-1"
  const isMapView = view === "map" && mapProps && listProps
  const hasDirectoryView = Boolean(listProps && listViewContent)
  const finalMainClass = isMapView
    ? `${mainClass} map-view`
    : mainClass
  const isEventsLayout = ["events", "destination"].includes(listProps?.mode)
  const skipToDirectoryListings = hasDirectoryView && isEventsLayout
  const directoryLabel = listProps?.mode === "destination" ? "Destination" : "Event"

  return (
    <>
      <Navbar
        siteTitle={data.site.siteMetadata?.title || `Title`}
        siteDesc={data.site.siteMetadata?.description || `Description`}
        view={view}
        setView={setView}
      />
      <a className="skip-link" href={skipToDirectoryListings ? "#directory-listings" : "#main-content"}>
        {skipToDirectoryListings ? `Skip to ${directoryLabel.toLowerCase()} listings` : "Skip to main content"}
      </a>
      <main id="main-content" tabIndex="-1" className={`range-ready-app ${finalMainClass}${isEventsLayout ? " events-layout" : ""}${pageClassName ? ` ${pageClassName}` : ""}`}>
        <OfflineIndicator />
        {hasDirectoryView ? (
          <>
            <div className="directory-map-heading" hidden={!isMapView}>
              {isMapView && mapViewHeader}
            </div>
            <div className="directory-map-promo-panel" hidden={!isMapView}>
              <section
                id="directory-map"
                className="directory-map"
                tabIndex="-1"
                aria-label={mapProps?.activeTab === "venue" ? "Venue map" : "Event map"}
              >
                {isMapView && (
                  <div className="row g-0 directory-map-container">
                    <div
                      className="col directory-map-frame"
                      style={{
                        height: "35vh",
                        maxHeight: "400px",
                        minHeight: "250px",
                      }}
                    >
                      <MapComponent {...mapProps} />
                    </div>
                  </div>
                )}
              </section>

              <div className="map-view-promo">
                <div className="map-view-promo__inner">
                  <aside className="banner" aria-label="Promotion">
                    <div className="map-view-promo__message">
                      <i className="bi bi-star-fill" aria-hidden="true" />
                      <div>
                        <p className="map-view-promo__eyebrow">PROMOTION</p>
                        <p className="map-view-promo__title">Marketing Banner</p>
                      </div>
                    </div>
                    <span className="map-view-promo__status">COMING SOON</span>
                  </aside>
                </div>
              </div>
            </div>
            <div
              id={skipToDirectoryListings ? "directory-listings" : undefined}
              tabIndex={skipToDirectoryListings ? -1 : undefined}
              role={skipToDirectoryListings ? "region" : undefined}
              aria-label={skipToDirectoryListings ? `${directoryLabel} listings` : undefined}
              className="directory-list-content"
            >
              {listViewContent}
            </div>
          </>
        ) : (
          children
        )}
      </main>
      <Footer />
    </>
  )
}

export default Layout
