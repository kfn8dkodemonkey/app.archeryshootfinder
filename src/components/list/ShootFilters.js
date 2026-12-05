import * as React from "react"
import {
  filterByDistance,
  getEffectiveShootLocation,
} from "../../utils/shootFilters"
import {
  getShootSanctioningAssociations,
  matchesShootSanctioningAssociation,
} from "../../utils/sanctioningAssociations.mjs"
import {
  filterShootsByDateRange,
  filterShootsByState,
  getEventDateRange,
  getLocationRadius,
} from "../../utils/eventDirectoryFilters.mjs"
import LocationModeFilter from "./LocationModeFilter"

const ShootFilters = ({
  shoots,
  allShoots = shoots,
  onFilteredChange,
  userLocation,
  onRequestLocation,
  locationStatus = "idle",
}) => {
  const [filters, setFilters] = React.useState({
    state: "",
    city: "",
    bowType: "",
    format: "",
    shootClass: "",
    skillLevel: "",
    association: "",
    locationMode: "all",
    datePeriod: "all",
    dateStart: "",
    dateEnd: "",
    leagueSeries: "",
  })

  const [sort, setSort] = React.useState({ field: "", direction: "asc" })
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false)
  const [advancedFiltersOpen, setAdvancedFiltersOpen] = React.useState(false)

  const options = React.useMemo(() => {
    const bowTypes = new Set()
    const formats = new Set()
    const classes = new Set()
    const levels = new Set()
    const states = new Set()
    const cities = new Set()
    const associations = new Map()

    allShoots.forEach(s => {
      s.bowTypes?.forEach(b => bowTypes.add(b))
      s.shootFormat?.forEach(f => formats.add(f))
      s.shootClass?.forEach(c => classes.add(c))
      s.skillLevel?.forEach(l => levels.add(l))
      getShootSanctioningAssociations(s).forEach(association => {
        const id = association.AssocID || association.acronym
        if (!id) return
        const label = association.assocName
          ? `${association.assocName}${association.acronym ? ` (${association.acronym})` : ""}`
          : association.acronym || id
        associations.set(id, label)
      })

      const loc = getEffectiveShootLocation(s)
      if (loc?.state) states.add(loc.state)
      if (loc?.city) cities.add(loc.city.trim())
    })

    return {
      bowTypes: [...bowTypes].sort(),
      formats: [...formats].sort(),
      classes: [...classes].sort(),
      levels: [...levels].sort(),
      states: [...states].sort(), // ← new
      cities: [...cities].filter(Boolean).sort(),
      associations: [...associations].map(([id, label]) => ({ id, label })).sort((a, b) => a.label.localeCompare(b.label)),
    }
  }, [allShoots])

  React.useEffect(() => {
    const hasActiveFilters = Object.values(filters).some(Boolean)
    let result = [...(hasActiveFilters ? allShoots : shoots)]

    if (filters.locationMode === "state") result = filterShootsByState(result, filters.state)
    if (filters.city) {
      result = result.filter(s => {
        const loc = getEffectiveShootLocation(s)
        return loc?.city?.toLowerCase() === filters.city.toLowerCase()
      })
    }
    // Preserve the current event attributes and canonical sanctioning filters.
    if (filters.bowType)
      result = result.filter(s => s.bowTypes?.includes(filters.bowType))
    if (filters.format)
      result = result.filter(s => s.shootFormat?.includes(filters.format))
    if (filters.shootClass)
      result = result.filter(s => s.shootClass?.includes(filters.shootClass))
    if (filters.skillLevel)
      result = result.filter(s => s.skillLevel?.includes(filters.skillLevel))
    if (filters.association)
      result = result.filter(s => matchesShootSanctioningAssociation(s, filters.association))
    if (filters.leagueSeries) {
      result = result.filter(s => {
        const grouped = s.isLeague === true || s.isLeague === "true" ||
          Boolean(String(s.seriesName || s.group?.groupName || "").trim())
        return filters.leagueSeries === "grouped" ? grouped : !grouped
      })
    }
    const locationRadius = getLocationRadius(filters.locationMode)
    if (locationRadius && userLocation) {
      result = filterByDistance(result, userLocation, locationRadius)
    }
    const dateRange = filters.datePeriod === "custom"
      ? { start: filters.dateStart, end: filters.dateEnd }
      : getEventDateRange(filters.datePeriod)
    if (dateRange?.start && dateRange?.end) {
      result = filterShootsByDateRange(result, dateRange.start, dateRange.end)
    }

    onFilteredChange(result)
  }, [filters, shoots, allShoots, userLocation, onFilteredChange])

  React.useEffect(() => {
    if ((locationStatus === "denied" || locationStatus === "unavailable") && filters.locationMode !== "all") {
      setFilters(previous => ({ ...previous, locationMode: "all" }))
    }
  }, [locationStatus, filters.locationMode])

  const updateFilter = (key, value) => {
    setFilters(p => ({
      ...p,
      [key]: value,
      ...(key === "locationMode" && value !== "state" ? { state: "" } : {}),
    }))
    if (key === "locationMode" && (value === "local" || value === "regional") && !userLocation) {
      onRequestLocation?.()
    }
  }

  const reset = () => {
    setFilters({
      state: "",
      city: "",
      bowType: "",
      format: "",
      shootClass: "",
      skillLevel: "",
      association: "",
      locationMode: "all",
      datePeriod: "all",
      dateStart: "",
      dateEnd: "",
      leagueSeries: "",
    })
    setSort({ field: "", direction: "asc" })
  }

  const activeFilterCount = [
    filters.locationMode !== "all",
    filters.datePeriod !== "all",
    filters.city,
    filters.bowType,
    filters.format,
    filters.shootClass,
    filters.skillLevel,
    filters.association,
    filters.leagueSeries,
  ].filter(Boolean).length
  const advancedFilterCount = [
    filters.city,
    filters.bowType,
    filters.format,
    filters.shootClass,
    filters.skillLevel,
    filters.association,
    filters.leagueSeries,
  ].filter(Boolean).length
  const statusMessages = []
  if (locationStatus === "requesting") statusMessages.push("Getting your location to filter nearby events…")
  if (locationStatus === "denied") statusMessages.push("Location permission was not granted. Showing all locations; you can still filter by state or city.")
  if (locationStatus === "unavailable") statusMessages.push("Location is unavailable on this device. Showing all locations; you can still filter by state or city.")
  if (filters.locationMode === "state" && !filters.state) statusMessages.push("Choose a state to limit results to that state.")
  if (filters.datePeriod === "custom" && (!filters.dateStart || !filters.dateEnd)) statusMessages.push("Choose both dates to apply a custom range.")
  if (filters.datePeriod === "custom" && filters.dateStart && filters.dateEnd && filters.dateEnd < filters.dateStart) statusMessages.push("The end date must be on or after the start date.")

  return (
    <section className="event-filters-panel mt-3" aria-label="Refine event results">
      <div className="event-filters-panel__heading">
        <button
          className="event-filters-panel__mobile-toggle d-lg-none"
          type="button"
          onClick={() => setMobileFiltersOpen(open => !open)}
          aria-expanded={mobileFiltersOpen}
          aria-controls="event-filter-options"
        >
          <span>Filters</span>
          {activeFilterCount > 0 && <span className="event-filters-panel__count">{activeFilterCount}</span>}
          <i className={`bi ${mobileFiltersOpen ? "bi-chevron-up" : "bi-chevron-down"}`} aria-hidden="true" />
        </button>
        <h2 className="d-none d-lg-block h6 mb-0">Find an event</h2>
        {activeFilterCount > 0 && <button type="button" className="btn btn-sm btn-outline-dark" onClick={reset}>Clear filters</button>}
      </div>

      <div id="event-filter-options" className={`collapse ${mobileFiltersOpen ? "show" : ""} d-lg-block`}>
        <div className="event-filters-panel__primary">
          <LocationModeFilter
            idPrefix="shoot"
            value={filters.locationMode}
            onChange={mode => updateFilter("locationMode", mode)}
            states={options.states}
            selectedState={filters.state}
            onStateChange={state => updateFilter("state", state)}
          />

          <div className="event-filter-field event-filter-field--dates">
            <label className="form-label" htmlFor="shoot-filter-date-period">Dates</label>
            <select id="shoot-filter-date-period" className="form-select" value={filters.datePeriod}
              onChange={e => updateFilter("datePeriod", e.target.value)}>
              <option value="all">All ongoing and future dates</option>
              <option value="weekend">This weekend</option>
              <option value="next30">Next 30 days</option>
              <option value="custom">Custom date range</option>
            </select>
          </div>

          {filters.datePeriod === "custom" && <div className="event-filter-field event-filter-field--custom-date">
            <label className="form-label" htmlFor="shoot-filter-date-start">Start date</label>
            <input id="shoot-filter-date-start" className="form-control" type="date" value={filters.dateStart}
              onChange={e => setFilters(previous => ({ ...previous, dateStart: e.target.value }))} />
          </div>}
          {filters.datePeriod === "custom" && <div className="event-filter-field event-filter-field--custom-date">
            <label className="form-label" htmlFor="shoot-filter-date-end">End date</label>
            <input id="shoot-filter-date-end" className="form-control" type="date" min={filters.dateStart || undefined}
              value={filters.dateEnd} onChange={e => setFilters(previous => ({ ...previous, dateEnd: e.target.value }))} />
          </div>}
        </div>

        {statusMessages.length > 0 && <p className="event-filters-panel__status" role="status" aria-live="polite">{statusMessages.join(" ")}</p>}

        <button
          type="button"
          className="event-filters-panel__advanced-toggle"
          onClick={() => setAdvancedFiltersOpen(open => !open)}
          aria-expanded={advancedFiltersOpen}
          aria-controls="event-advanced-filters"
        >
          <span>Advanced Filters</span>
          {advancedFilterCount > 0 && <span className="event-filters-panel__count">{advancedFilterCount} active</span>}
          <i className={`bi ${advancedFiltersOpen ? "bi-chevron-up" : "bi-chevron-down"}`} aria-hidden="true" />
        </button>

        <div id="event-advanced-filters" className={`collapse ${advancedFiltersOpen ? "show" : ""}`}>
          <div className="event-filters-panel__advanced">
            <div className="event-filter-field">
              <label className="form-label" htmlFor="shoot-filter-city">City</label>
              <select id="shoot-filter-city" className="form-select" value={filters.city} onChange={e => updateFilter("city", e.target.value)}>
                <option value="">Any city</option>
                {options.cities.map(city => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
            <div className="event-filter-field">
              <label className="form-label" htmlFor="shoot-filter-association">Rules association</label>
              <select id="shoot-filter-association" className="form-select" value={filters.association} onChange={e => updateFilter("association", e.target.value)}>
                <option value="">Any rules association</option>
                {options.associations.map(association => <option key={association.id} value={association.id}>{association.label}</option>)}
              </select>
            </div>
            <div className="event-filter-field">
              <label className="form-label" htmlFor="shoot-filter-grouping">Event grouping</label>
              <select id="shoot-filter-grouping" className="form-select" value={filters.leagueSeries} onChange={e => updateFilter("leagueSeries", e.target.value)}>
                <option value="">Any event grouping</option>
                <option value="grouped">League / Series</option>
                <option value="standalone">Standalone events</option>
              </select>
            </div>
            <div className="event-filter-field">
              <label className="form-label" htmlFor="shoot-filter-bow-type">Bow type</label>
              <select id="shoot-filter-bow-type" className="form-select" value={filters.bowType} onChange={e => updateFilter("bowType", e.target.value)}>
                <option value="">Any bow type</option>
                {options.bowTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
            <div className="event-filter-field">
              <label className="form-label" htmlFor="shoot-filter-format">Format</label>
              <select id="shoot-filter-format" className="form-select" value={filters.format} onChange={e => updateFilter("format", e.target.value)}>
                <option value="">Any format</option>
                {options.formats.map(format => <option key={format} value={format}>{format}</option>)}
              </select>
            </div>
            <div className="event-filter-field">
              <label className="form-label" htmlFor="shoot-filter-class">Class</label>
              <select id="shoot-filter-class" className="form-select" value={filters.shootClass} onChange={e => updateFilter("shootClass", e.target.value)}>
                <option value="">Any class</option>
                {options.classes.map(shootClass => <option key={shootClass} value={shootClass}>{shootClass}</option>)}
              </select>
            </div>
            <div className="event-filter-field">
              <label className="form-label" htmlFor="shoot-filter-skill">Skill level</label>
              <select id="shoot-filter-skill" className="form-select" value={filters.skillLevel} onChange={e => updateFilter("skillLevel", e.target.value)}>
                <option value="">Any level</option>
                {options.levels.map(level => <option key={level} value={level}>{level}</option>)}
              </select>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default ShootFilters
