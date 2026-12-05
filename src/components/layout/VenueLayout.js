import * as React from "react"
import { useState, useEffect, useMemo, useCallback } from "react"
import PropTypes from "prop-types"
import Layout from "./Layout"
import VenueDirectory, { VenueDirectoryHeading } from "../list/VenueDirectory"
import { getRequestedDirectoryId } from "../../utils/directoryNavigation.mjs"

const VenueLayout = ({ venues = [], shoots = [], location, children }) => {
  const [view, setView] = useState("map")
  const [userLocation, setUserLocation] = useState(null)
  const [locationStatus, setLocationStatus] = useState("idle")
  const [displayedVenues, setDisplayedVenues] = useState(venues)
  const requestedVenueId = getRequestedDirectoryId(location, "venueId", "venue-")

  const requestLocation = useCallback(() => {
    if (userLocation || locationStatus === "requesting") return
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationStatus("unavailable")
      return
    }

    setLocationStatus("requesting")
    navigator.geolocation.getCurrentPosition(
      position => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        setLocationStatus("available")
      },
      error => setLocationStatus(error.code === 1 ? "denied" : "unavailable")
    )
  }, [userLocation, locationStatus])

  useEffect(() => {
    if (requestedVenueId) {
      setView("list")
    } else if (location.hash) {
      setView("map")
    }
  }, [location.hash, requestedVenueId])

  useEffect(() => {
    const showOfflineDirectory = () => {
      if (!navigator.onLine) setView("list")
    }

    window.addEventListener("offline", showOfflineDirectory)
    showOfflineDirectory()

    return () => window.removeEventListener("offline", showOfflineDirectory)
  }, [])

  useEffect(() => {
    if (view !== "map" || !location.hash) return
    const scrollTimeout = window.setTimeout(() => {
      const target = document.getElementById(location.hash.slice(1))
      if (!target) return
      const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      target.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      })
    }, 300)

    return () => window.clearTimeout(scrollTimeout)
  }, [view, location.hash])

  const listProps = useMemo(() => ({
    venues,
    allVenues: venues,
    userLocation,
    locationStatus,
    onRequestLocation: requestLocation,
    shoots,
    location,
    onFilterChange: setDisplayedVenues,
  }), [venues, shoots, userLocation, locationStatus, requestLocation, location])

  const mapProps = useMemo(() => ({
    shoots: [],
    venues: displayedVenues,
    userLocation,
    activeTab: "venue",
  }), [displayedVenues, userLocation])

  return (
    <Layout
      pageClassName="venue-directory-layout"
      view={view}
      setView={setView}
      mapProps={mapProps}
      listProps={listProps}
      mapViewHeader={<VenueDirectoryHeading />}
      listViewContent={<VenueDirectory {...listProps} showIntro={view !== "map"} />}
    >
      {children}
    </Layout>
  )
}

VenueLayout.propTypes = {
  venues: PropTypes.array,
  shoots: PropTypes.array,
  location: PropTypes.object.isRequired,
  children: PropTypes.node,
}

export default VenueLayout
