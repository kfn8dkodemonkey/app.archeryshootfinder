import * as React from "react"
import PropTypes from "prop-types"
import ShootList from "./ShootList"
import DestList from "./DestList"
import PageHeading from "../layout/PageHeading"

export const EventsPageHeading = ({ mode }) => (
  <PageHeading
    eyebrow="ARCHERY SHOOT FINDER"
    title={mode === "destination" ? "Destination shoots" : "Find your next shoot"}
    description="Find your next competition, league, or day at the range."
    className="events-page__intro"
  />
)

EventsPageHeading.propTypes = { mode: PropTypes.string }

const EventListing = ({
  mode = "events",
  showIntro = true,
  shoots = [],
  canonicalShoots = shoots,
  allShoots = shoots,
  userLocation,
  onVisibleShootsChange,
  onSelectShoot,
  onRequestLocation,
  locationStatus,
}) => {
  const listing = mode === "destination" ? (
    <DestList
      shoots={shoots}
      canonicalShoots={canonicalShoots}
      allShoots={allShoots}
      onVisibleShootsChange={onVisibleShootsChange}
      onSelectShoot={onSelectShoot}
      userLocation={userLocation}
      onRequestLocation={onRequestLocation}
      locationStatus={locationStatus}
    />
  ) : (
    <ShootList
      shoots={shoots}
      canonicalShoots={canonicalShoots}
      allShoots={allShoots}
      onVisibleShootsChange={onVisibleShootsChange}
      onSelectShoot={onSelectShoot}
      userLocation={userLocation}
      onRequestLocation={onRequestLocation}
      locationStatus={locationStatus}
    />
  )

  return (
    <section className="directory-section events-page container-fluid">
      <div className="events-page__inner">
        {showIntro && <EventsPageHeading mode={mode} />}
        <div className="list-scroll-container events-page__results">{listing}</div>
      </div>
    </section>
  )
}

EventListing.propTypes = {
  mode: PropTypes.string,
  showIntro: PropTypes.bool,
  shoots: PropTypes.array,
  canonicalShoots: PropTypes.array,
  allShoots: PropTypes.array,
  userLocation: PropTypes.object,
  onVisibleShootsChange: PropTypes.func,
  onSelectShoot: PropTypes.func,
  onRequestLocation: PropTypes.func,
  locationStatus: PropTypes.string,
}

export default React.memo(EventListing)
