// src/components/list/DestList.js
import * as React from "react"
import PropTypes from "prop-types"
import ShootFilters from "./ShootFilters"
import ShootAccordionItem from "./ShootAccordionItem"
import ResultCountStatus from "./ResultCountStatus"
import { compareShootDates } from "../../utils/shootDates.mjs"
import { getShootGroupId, groupShootOccurrences } from "../../utils/shootGroups.mjs"

/** Destination mode groups only shoots with an explicit groupId. */
const DestList = ({
  shoots = [],
  canonicalShoots = shoots,
  allShoots = shoots,
  onVisibleShootsChange,
  onSelectShoot,
  selectedVenueId = null,
  userLocation,
  onRequestLocation,
  locationStatus,
}) => {
  const destinationShoots = React.useMemo(() => {
    return shoots.filter(s => {
      const flag = s?.isDestination ?? s?.is_destination
      return flag === true || flag === "true"
    })
  }, [shoots])

  const [filteredShoots, setFilteredShoots] = React.useState(destinationShoots)
  const [openGroupId, setOpenGroupId] = React.useState(selectedVenueId)

  React.useEffect(() => {
    setFilteredShoots(destinationShoots)
  }, [destinationShoots])

  React.useEffect(() => {
    setOpenGroupId(selectedVenueId)
  }, [selectedVenueId])

  const eventGroups = React.useMemo(() => {
    // Sort shoots within each explicit group by date.
    return groupShootOccurrences(filteredShoots).map(group => [
      group.key,
      [...group.shoots].sort((a, b) => compareShootDates(a.date, b.date)),
    ])
  }, [filteredShoots])

  const handleFilteredChange = React.useCallback(
    results => {
      setFilteredShoots(results)
      onVisibleShootsChange?.(results)
    },
    [onVisibleShootsChange]
  )

  if (allShoots.length === 0) {
    return (
      <>
        <ResultCountStatus count={0} singular="destination event" plural="destination events" />
        <div className="alert alert-info text-center py-5 my-4">
          No Destination Shoots listed.
        </div>
      </>
    )
  }

  return (
    <div>
      <ShootFilters
        shoots={destinationShoots}
        allShoots={allShoots}
        onFilteredChange={handleFilteredChange}
        userLocation={userLocation}
        onRequestLocation={onRequestLocation}
        locationStatus={locationStatus}
      />
      <ResultCountStatus
        count={filteredShoots.length}
        singular="destination event"
        plural="destination events"
      />
      {filteredShoots.length === 0 && (
        <div className="alert alert-info text-center py-5 my-4">
          No results found. Please use filters to adjust your results.
        </div>
      )}
      <div className="accordion accordion-flush" id="shootAccordion">
        {eventGroups.map(([groupId, groupShoots], gIndex) => (
          <ShootAccordionItem
            key={groupId}
            venueId={groupId}
            venueShoots={groupShoots}
            canonicalGroupShoots={getShootGroupId(groupShoots[0])
              ? canonicalShoots.filter(shoot => getShootGroupId(shoot) === getShootGroupId(groupShoots[0]))
              : groupShoots}
            vIndex={gIndex}
            isOpen={groupId === openGroupId}
            onToggle={groupId =>
              setOpenGroupId(current => (current === groupId ? null : groupId))
            }
            userLocation={userLocation}
            onSelectShoot={onSelectShoot}
            variant="destination"
          />
        ))}
      </div>
    </div>
  )
}

DestList.propTypes = {
  shoots: PropTypes.array,
  canonicalShoots: PropTypes.array,
  allShoots: PropTypes.array,
  onVisibleShootsChange: PropTypes.func,
  onSelectShoot: PropTypes.func,
  selectedVenueId: PropTypes.string,
  userLocation: PropTypes.object,
  onRequestLocation: PropTypes.func,
  locationStatus: PropTypes.string,
}

export default DestList
