// src/components/list/ShootList.js
import * as React from "react"
import PropTypes from "prop-types"
import { getDistance } from "../../utils/distance"
import ShootFilters from "./ShootFilters"
import ShootAccordionItem from "./ShootAccordionItem"
import ResultCountStatus from "./ResultCountStatus"
import { compareShootDates } from "../../utils/shootDates.mjs"
import { getShootGroupId, groupShootOccurrences } from "../../utils/shootGroups.mjs"

const ShootList = ({
  shoots = [],
  canonicalShoots = shoots,
  allShoots = shoots,
  onVisibleShootsChange,
  onSelectShoot,
  userLocation,
  onRequestLocation,
  locationStatus,
  sortField = "date",
  sortDirection = "asc",
}) => {
  const compareShoots = React.useCallback((a, b) => {
    let aVal, bVal
    switch (sortField) {
      case "name":
        aVal = (a.sname || "").toLowerCase()
        bVal = (b.sname || "").toLowerCase()
        return sortDirection === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
      case "date": {
        const dateOrder = compareShootDates(a.date, b.date, sortDirection)
        if (dateOrder !== 0 || !userLocation || sortDirection !== "asc") return dateOrder
        const aDistance = a.effectiveLocation ? getDistance(userLocation, a.effectiveLocation) : Infinity
        const bDistance = b.effectiveLocation ? getDistance(userLocation, b.effectiveLocation) : Infinity
        return aDistance - bDistance
      }
      case "distance":
        if (!userLocation || !a.effectiveLocation || !b.effectiveLocation) return 0
        aVal = getDistance(userLocation, a.effectiveLocation)
        bVal = getDistance(userLocation, b.effectiveLocation)
        return sortDirection === "asc" ? aVal - bVal : bVal - aVal
      case "venue":
        aVal = (a.venue?.vname || "").toLowerCase()
        bVal = (b.venue?.vname || "").toLowerCase()
        return sortDirection === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal)
      default:
        return 0
    }
  }, [sortField, sortDirection, userLocation])

  const sortedShoots = React.useMemo(() => {
    return [...shoots].sort(compareShoots)
  }, [shoots, compareShoots])

  const [filteredShoots, setFilteredShoots] = React.useState(sortedShoots)
  const [openGroupId, setOpenGroupId] = React.useState(null)

  React.useEffect(() => {
    setFilteredShoots(sortedShoots)
  }, [sortedShoots])

  // Only shoots with an explicit groupId share a group heading.
  const eventGroups = React.useMemo(() => {
    return groupShootOccurrences(filteredShoots).map(group => [
      group.key,
      group.shoots,
      group.isExplicitGroup ? "group" : "events",
    ])
  }, [filteredShoots])

  const handleFilteredChange = React.useCallback(
    results => {
      const orderedResults = [...results].sort(compareShoots)
      setFilteredShoots(orderedResults)
      onVisibleShootsChange?.(orderedResults)
    },
    [onVisibleShootsChange, compareShoots]
  )

  if (allShoots.length === 0) {
    return (
      <>
        <ResultCountStatus count={0} singular="event" plural="events" />
        <div className="alert alert-info text-center py-5 my-4">
          No upcoming events found.
        </div>
      </>
    )
  }

  return (
    <div className="flex-wrap">
      <ShootFilters
        shoots={sortedShoots}
        allShoots={allShoots}
        onFilteredChange={handleFilteredChange}
        userLocation={userLocation}
        onRequestLocation={onRequestLocation}
        locationStatus={locationStatus}
      />
      <ResultCountStatus
        count={filteredShoots.length}
        singular="event"
        plural="events"
      />
      {filteredShoots.length === 0 && (
        <div className="alert alert-info text-center py-5 my-4">
          No results found. Please use filters to adjust your results.
        </div>
      )}
      <div className="accordion accordion-flush" id="shootAccordion">
        {eventGroups.map(([groupId, groupShoots, variant], gIndex) => (
          <ShootAccordionItem
            key={groupId}
            venueId={groupId}
            venueShoots={groupShoots}
            canonicalGroupShoots={getShootGroupId(groupShoots[0])
              ? canonicalShoots.filter(shoot => getShootGroupId(shoot) === getShootGroupId(groupShoots[0]))
              : groupShoots}
            vIndex={gIndex}
            isOpen={openGroupId === groupId}
            onToggle={groupId =>
              setOpenGroupId(current => (current === groupId ? null : groupId))
            }
            userLocation={userLocation}
            onSelectShoot={onSelectShoot}
            variant={variant}
          />
        ))}
      </div>
    </div>
  )
}

ShootList.propTypes = {
  shoots: PropTypes.array,
  canonicalShoots: PropTypes.array,
  allShoots: PropTypes.array,
  onVisibleShootsChange: PropTypes.func,
  onSelectShoot: PropTypes.func,
  userLocation: PropTypes.object,
  onRequestLocation: PropTypes.func,
  locationStatus: PropTypes.string,
  sortField: PropTypes.string,
  sortDirection: PropTypes.string,
}

export default ShootList
