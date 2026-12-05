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
  onSelectShoot,
  location, // URL prop to check for footer filter matches
  onFilterChange, // Optional callback to pass filtered results back to a map view
  showIntro = true,
}) => {
  const [showUnclaimed, setShowUnclaimed] = useState(true)
  const [sortField, setSortField] = useState("name")
  const [sortDirection, setSortDirection] = useState("asc")

  // --- Filter Component Local States ---
  const [selectedState, setSelectedState] = useState("")
  const [locationMode, setLocationMode] = useState("all")
  const [selectedTypes, setSelectedTypes] = useState([])
  const requestedVenueId = getRequestedDirectoryId(location, "venueId", "venue-")

  const toggleShowUnclaimed = () => setShowUnclaimed(!showUnclaimed)

  const handleSort = field => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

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
    allVenues,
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
      <div className="venue-directory__filters mt-3">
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
        <button className="btn btn-outline-success venue-directory__clear" type="button" onClick={handleClearFilters} disabled={!hasActiveFilters}>
          Clear filters
        </button>
        {locationMessage && <p className="venue-directory__status" role="status" aria-live="polite">{locationMessage}</p>}
      </div>
      <ResultCountStatus count={filteredVenues.length} singular="venue" plural="venues" />
      {requestedVenueId && !allVenues.some(venue => String(venue.venueId) === requestedVenueId) && (
        <p className="alert alert-info" role="status" aria-live="polite">
          That Venue is not available in this directory. You can continue browsing all Venues.
        </p>
      )}

      {/* Venue Card Output Container Render Flow */}
      <div className="row gx-0 p-0 mx-0 px-0 mt-3">
        <div className="col-12 px-0">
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
                showUnclaimed={showUnclaimed}
                shoots={shoots}
                onSort={handleSort}
                sortField={sortField}
                sortDirection={sortDirection}
                onSelectShoot={onSelectShoot}
                requestedVenueId={requestedVenueId}
              />
            )}
          </div>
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
  onSelectShoot: PropTypes.func,
  location: PropTypes.object,
  onFilterChange: PropTypes.func,
  showIntro: PropTypes.bool,
}

export default React.memo(Direct)
