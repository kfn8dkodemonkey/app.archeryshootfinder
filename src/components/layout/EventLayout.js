import * as React from "react"
import { useState, useEffect, useMemo, useCallback } from "react"
import Layout from "./Layout"
import EventListing, { EventsPageHeading } from "../list/EventTabs"
import { resolveShootLocation } from "../../utils/shootLocation.mjs"
import { getLocalTodayKey } from "../../utils/shootDates.mjs"
import {
  filterCurrentShoots,
  filterShootsByMode,
  filterShootsBySearch,
} from "../../utils/eventDirectoryFilters.mjs"

const EventLayout = ({ masterRawShoots = [], location, children }) => {
  const [view, setView] = useState("map")
  const [eventListResults, setEventListResults] = useState(null)
  const [destinationListResults, setDestinationListResults] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [locationStatus, setLocationStatus] = useState("idle")
  const [mode, setMode] = useState("events")
  const [selectedShoot, setSelectedShoot] = useState(null)

  useEffect(() => {
    const params = new URLSearchParams(location?.search || "")
    const requestedMode = params.get("mode") || params.get("activeTab")
    setMode(requestedMode === "destination" ? "destination" : "events")
  }, [location])

  const URLSearchQuery = useMemo(() => {
    if (!location?.search) return ""
    return new URLSearchParams(location.search).get("search")?.toLowerCase().trim() || ""
  }, [location])

  const URLVenueId = useMemo(() => {
    if (!location?.search) return ""
    return new URLSearchParams(location.search).get("venueId") || ""
  }, [location])

  const todayKey = useMemo(() => getLocalTodayKey(), [])

  const allEligibleShoots = useMemo(
    () => filterCurrentShoots(masterRawShoots, todayKey),
    [masterRawShoots, todayKey]
  )

  const shootsWithVenues = useMemo(
    () => masterRawShoots
      .filter(shoot => {
        if (!URLVenueId) return true
        const shootVenueId = shoot.venue?.venueId || shoot.venueId
        return String(shootVenueId) === String(URLVenueId)
      })
      .map(shoot => {
        const resolved = resolveShootLocation(shoot)
        return {
          ...shoot,
          effectiveLocation: resolved.location,
          locationProvenance: resolved.provenance,
        }
      }),
    [masterRawShoots, URLVenueId]
  )

  const eligibleShoots = useMemo(
    () => filterCurrentShoots(shootsWithVenues, todayKey),
    [shootsWithVenues, todayKey]
  )

  const computedEventsShoots = useMemo(
    () => filterShootsByMode(eligibleShoots, "events"),
    [eligibleShoots]
  )

  const computedDestinationShoots = useMemo(
    () => filterShootsByMode(eligibleShoots, "destination"),
    [eligibleShoots]
  )

  const requestLocation = useCallback(() => {
    if (userLocation || locationStatus === "requesting") return
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationStatus("unavailable")
      return
    }

    setLocationStatus("requesting")
    navigator.geolocation.getCurrentPosition(
      position => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude })
        setLocationStatus("available")
      },
      error => setLocationStatus(error.code === 1 ? "denied" : "unavailable")
    )
  }, [userLocation, locationStatus])

  useEffect(() => {
    if (view !== "map" || !selectedShoot || typeof document === "undefined") return
    const mapTarget = document.getElementById("directory-map")
    if (!mapTarget) return

    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    mapTarget.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    })
    mapTarget.focus({ preventScroll: true })
  }, [view, selectedShoot])

  const displayEventsShoots = useMemo(
    () => filterShootsBySearch(computedEventsShoots, URLSearchQuery),
    [computedEventsShoots, URLSearchQuery]
  )
  const displayDestinationShoots = useMemo(
    () => filterShootsBySearch(computedDestinationShoots, URLSearchQuery),
    [computedDestinationShoots, URLSearchQuery]
  )

  const visibleShoots = mode === "destination" ? displayDestinationShoots : displayEventsShoots
  const canonicalShoots = useMemo(
    () => filterShootsByMode(allEligibleShoots, mode),
    [allEligibleShoots, mode]
  )
  const activeMapShoots = mode === "destination"
    ? destinationListResults || visibleShoots
    : eventListResults || visibleShoots

  const mapProps = useMemo(() => ({
    shoots: activeMapShoots,
    venues: [],
    userLocation,
    activeTab: mode,
    selectedShoot,
  }), [mode, activeMapShoots, userLocation, selectedShoot])

  const listProps = {
    mode,
    shoots: visibleShoots,
    canonicalShoots,
    allShoots: mode === "destination"
      ? URLSearchQuery ? displayDestinationShoots : computedDestinationShoots
      : URLSearchQuery ? displayEventsShoots : computedEventsShoots,
    userLocation,
    locationStatus,
    onRequestLocation: requestLocation,
    onVisibleShootsChange: mode === "destination"
      ? setDestinationListResults
      : setEventListResults,
    onSelectShoot: shoot => {
      setSelectedShoot({ ...shoot })
      setView("map")
    },
  }

  return (
    <Layout
      view={view}
      setView={setView}
      mapProps={mapProps}
      listProps={listProps}
      mapViewHeader={<EventsPageHeading mode={mode} />}
      listViewContent={<EventListing {...listProps} showIntro={view !== "map"} />}
    >
      {children}
    </Layout>
  )
}

export default EventLayout
