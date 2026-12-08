// src/components/list/VenueDirectory.js
// ONLY shows the Venue tab. Clean, focused, and includes an embedded filter bar.
import * as React from "react"
import { useState, useMemo, useEffect } from "react"
import PropTypes from "prop-types"
import VenueList from "./VenueList"
import { filterByDistance } from "../../utils/shootFilters"
import { getLocationRadius } from "../../utils/eventDirectoryFilters.mjs"
import PageHeading from "../layout/PageHeading"
import LocationModeFilter from "./LocationModeFilter"
import ResultCountStatus from "./ResultCountStatus"
import { getRequestedDirectoryId } from "../../utils/directoryNavigation.mjs"

export const VenueDirectoryHeading = () => (
  <PageHeading
    eyebrow="VENUE DIRECTORY"
    title="Find clubs, ranges, and pro shops"
    description="Explore archery venues by location, type, and distance."
    className="venue-directory__intro"
  />
)

const normalizeVenueType = type => {
  const normalized = String(type || "")
    .trim()
    .toUpperCase()
    .replace(/[ _-]+/g, " ")

  if (normalized === "PRO SHOPS") return "PRO SHOP"
  if (normalized === "PRO_SHOP" || normalized === "PROSHOPS") return "PRO SHOP"
  return normalized
}

const VENUE_TYPES = ["Club", "Range", "Pro Shop"]

const Direct = ({
  venues = [],
  allVenues = venues,
  shoots = [],
  userLocation,
  locationStatus = "idle",
  onRequestLocation,
  location, // URL prop to check for footer filter matches
  onFilterChange, // Optional callback to pass filtered results back to a map view
  showIntro = true,
}) => {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // --- Filter Component Local States ---
  const [selectedState, setSelectedState] = useState("")
  const [locationMode, setLocationMode] = useState("all")
  const [selectedTypes, setSelectedTypes] = useState([])
  const requestedVenueId = getRequestedDirectoryId(location, "venueId", "venue-")

  // --- Dynamic Option Extractors (Sourced from database data arrays) ---
  const stateOptions = useMemo(() => {
    const states = allVenues
      .map(v => v.location?.state?.trim().toUpperCase())
      .filter(Boolean)
    return [...new Set(states)].sort()
  }, [allVenues])

  // --- Read & Normalize Inbound Footer / Global Navigation Params ---
  useEffect(() => {
    const params = new URLSearchParams(location?.search || "")
    const typeParam = params.get("type")
    const types = (typeParam || "")
      .split(",")
      .map(normalizeVenueType)
      .filter(type => VENUE_TYPES.some(allowed => normalizeVenueType(allowed) === type))
    setSelectedTypes(requestedVenueId ? [] : [...new Set(types)])
    if (requestedVenueId) {
      setLocationMode("all")
      setSelectedState("")
    }
  }, [location, requestedVenueId])

  useEffect(() => {
    if ((locationStatus === "denied" || locationStatus === "unavailable") && locationMode !== "all") {
      setLocationMode("all")
      setSelectedState("")
    }
  }, [locationStatus, locationMode])

  // --- Computational Filtering Engine ---
  const filteredVenues = useMemo(() => {
    const hasActiveFilters = selectedTypes.length > 0 || locationMode !== "all"
    let result = [...(hasActiveFilters ? allVenues : venues)]

    if (selectedTypes.length) {
      result = result.filter(v => {
        if (!v.venueType) return false

        const venueTypes = Array.isArray(v.venueType) ? v.venueType : [v.venueType]
        return venueTypes.some(type => selectedTypes.includes(normalizeVenueType(type)))
      })
    }

    if (locationMode === "state" && selectedState) {
      result = result.filter(
        v => String(v.location?.state || "").trim().toUpperCase() === selectedState.toUpperCase()
      )
    }

    const radius = getLocationRadius(locationMode)
    if (radius) {
      result = userLocation ? filterByDistance(result, userLocation, radius) : []
    }

    if (requestedVenueId) {
      const requestedVenue = allVenues.find(venue => String(venue.venueId) === requestedVenueId)
      if (requestedVenue && !result.some(venue => String(venue.venueId) === requestedVenueId)) {
        result.push(requestedVenue)
      }
    }

    return result
  }, [
    venues,
    allVenues,
    selectedTypes,
    selectedState,
    locationMode,
    userLocation,
    requestedVenueId,
  ])

  // --- Keep External States/Maps Tracked Automatically ---
  useEffect(() => {
    if (onFilterChange) {
      onFilterChange(filteredVenues)
    }
  }, [filteredVenues, onFilterChange])

  // --- Reset Toolbar Actions ---
  const handleClearFilters = () => {
    setSelectedState("")
    setLocationMode("all")
    setSelectedTypes([])
  }

  const handleLocationModeChange = mode => {
    setLocationMode(mode)
    if (mode !== "state") setSelectedState("")
    if ((mode === "local" || mode === "regional") && !userLocation) onRequestLocation?.()
  }

  const toggleVenueType = type => {
    setSelectedTypes(current => current.includes(normalizeVenueType(type))
      ? current.filter(value => value !== normalizeVenueType(type))
      : [...current, normalizeVenueType(type)])
  }

  const hasActiveFilters = selectedTypes.length > 0 || locationMode !== "all"
  const locationMessage = locationStatus === "requesting"
    ? "Getting your location to show nearby venues…"
    : locationStatus === "denied"
      ? "Location access was denied. Showing all locations; you can choose a state or allow location access to use distance filters."
      : locationStatus === "unavailable"
        ? "Location is unavailable. Showing all locations; you can choose a state instead."
        : locationMode === "state" && !selectedState
          ? "Choose a state to limit venue results."
          : ""

  return (
    <section className="directory-section venue-directory container-fluid px-0">
      {showIntro && <VenueDirectoryHeading />}
      <div className="venue-directory__filters event-filters-panel mt-3">
        <div className="event-filters-panel__heading">
          <button
            className="event-filters-panel__mobile-toggle d-lg-none"
            type="button"
            onClick={() => setMobileFiltersOpen(open => !open)}
            aria-expanded={mobileFiltersOpen}
            aria-controls="venue-filter-options"
          >
            <span>Filters</span>
            {hasActiveFilters && <span className="event-filters-panel__count">{selectedTypes.length + Number(locationMode !== "all")}</span>}
            <i className={`bi ${mobileFiltersOpen ? "bi-chevron-up" : "bi-chevron-down"}`} aria-hidden="true" />
          </button>
          <h2 className="d-none d-lg-block h6 mb-0">Find a venue</h2>
          {hasActiveFilters && <button type="button" className="btn btn-sm btn-outline-dark" onClick={handleClearFilters}>Clear filters</button>}
        </div>
        <div id="venue-filter-options" className={`collapse ${mobileFiltersOpen ? "show" : ""} d-lg-block`}>
          <div className="venue-directory__filter-fields">
            <LocationModeFilter
              idPrefix="venue"
              value={locationMode}
              onChange={handleLocationModeChange}
              states={stateOptions}
              selectedState={selectedState}
              onStateChange={setSelectedState}
              stateLabel="Venue state"
            />
            <fieldset className="venue-type-filter">
              <legend>Venue type</legend>
              <div className="venue-type-filter__choices" role="group" aria-label="Filter by Venue type">
                <button type="button" aria-pressed={selectedTypes.length === 0} onClick={() => setSelectedTypes([])}>All</button>
                {VENUE_TYPES.map(type => (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={selectedTypes.includes(normalizeVenueType(type))}
                    onClick={() => toggleVenueType(type)}
                  >
                    {type === "Pro Shop" ? "Shops" : type}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
          {locationMessage && <p className="venue-directory__status" role="status" aria-live="polite">{locationMessage}</p>}
        </div>
      </div>
      <ResultCountStatus count={filteredVenues.length} singular="venue" plural="venues" />
      {requestedVenueId && !allVenues.some(venue => String(venue.venueId) === requestedVenueId) && (
        <p className="alert alert-info" role="status" aria-live="polite">
          That Venue is not available in this directory. You can continue browsing all Venues.
        </p>
      )}

      {/* Venue Card Output Container Render Flow */}
      <div className="venue-directory__results mt-3">
        <div className="list-scroll-container">
          {filteredVenues.length === 0 ? (
            <div className="px-3">
              <div className="alert alert-info text-center py-5 my-4">
                No results found. Please use filters to adjust your results.
              </div>
            </div>
          ) : (
            <VenueList
              allVenues={filteredVenues}
              location={userLocation}
              shoots={shoots}
              requestedVenueId={requestedVenueId}
            />
          )}
        </div>
      </div>
    </section>
  )
}

Direct.propTypes = {
  venues: PropTypes.array.isRequired,
  allVenues: PropTypes.array,
  shoots: PropTypes.array,
  userLocation: PropTypes.object,
  locationStatus: PropTypes.string,
  onRequestLocation: PropTypes.func,
  location: PropTypes.object,
  onFilterChange: PropTypes.func,
  showIntro: PropTypes.bool,
}

export default React.memo(Direct)
