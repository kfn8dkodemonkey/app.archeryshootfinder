// src/components/list/VenueList.js
// Venue directory tab display
import * as React from "react"
import { Link } from "gatsby"
import { getDistance } from "../../utils/distance"
import { getVenueSpotlightHref } from "../../utils/directoryNavigation.mjs"
import { safeExternalUrl } from "../../utils/safeExternalUrl.mjs"
import RecordStatusBadge from "./RecordStatusBadge"

// Venue type is usually a string, but legacy records may contain an array.
const venueTypeMapping = {
  Club: {
    icon: "bi-building",
    className: "bg-primary text-white",
    rowBg: "bg-light",
  },
  Range: {
    icon: "bi-bullseye",
    className: "bg-success text-white",
    rowBg: "bg-light",
  },
  "Pro Shop": {
    // ← must match DB exactly
    icon: "bi-shop",
    className: "bg-danger text-white",
    rowBg: "bg-light",
  },
  default: {
    icon: "bi-geo-alt",
    className: "bg-secondary text-white",
    rowBg: "bg-light",
  },
}

const VenueList = ({
  allVenues,
  shoots = [],
  location,
  showUnclaimed = false,
  requestedVenueId = "",
}) => {
  const venues = React.useMemo(
    () => Array.isArray(allVenues) ? [...allVenues] : [],
    [allVenues]
  )
  const [openVenueId, setOpenVenueId] = React.useState(null)

  React.useEffect(() => {
    const hasRequestedVenue = requestedVenueId && venues.some(
      venue => String(venue.venueId) === requestedVenueId
    )
    setOpenVenueId(hasRequestedVenue ? requestedVenueId : null)
  }, [requestedVenueId, venues])

  React.useEffect(() => {
    if (!requestedVenueId || openVenueId !== requestedVenueId) return undefined
    const venueExists = venues.some(venue => String(venue.venueId) === requestedVenueId)
    if (!venueExists) return undefined

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(`venue-toggle-${encodeURIComponent(requestedVenueId)}`)
      if (!target) return
      const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" })
      target.focus({ preventScroll: true })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [requestedVenueId, openVenueId, venues])

  if (venues.length === 0) {
    return (
      <div
        className="alert alert-info text-center py-4 my-3 mx-0 px-0"
        role="alert"
        aria-live="polite"
      >
        No venues found.{" "}
        {showUnclaimed ? "" : "Toggle to show unclaimed venues."}
      </div>
    )
  }

  if (location && location.lat && location.lng) {
    venues.sort(
      (a, b) =>
        getDistance(location, a.location) - getDistance(location, b.location)
    )
  } else {
    venues.sort((a, b) => a.vname.localeCompare(b.vname))
  }

  const getVenueShootCounts = venueId => {
    const venueShoots = shoots.filter(shoot => {
      const shootVenueId = shoot.venue?.venueId || shoot.venueId
      return String(shootVenueId) === String(venueId)
    })

    const isDestinationShoot = shoot =>
      shoot.isDestination === true || shoot.isDestination === "true"

    return {
      eventCount: venueShoots.filter(shoot => !isDestinationShoot(shoot)).length,
      destinationCount: venueShoots.filter(isDestinationShoot).length,
    }
  }

  return (
    <div className="row">
      {venues.map(venue => {
        const venueLocation = venue.location || {}
        const contact = venue.contact || {}
        const membership = venue.isMembership === null || venue.isMembership === undefined
          ? ""
          : String(venue.isMembership).trim()

        const distanceValue =
          location && venueLocation.lat != null && venueLocation.lng != null
            ? getDistance(location, venueLocation).toFixed(1)
            : "—"

        const distance = `${distanceValue} mi`
        const venueLocationLabel = [
          venueLocation.address,
          [venueLocation.city, venueLocation.state].filter(Boolean).join(", "),
          venueLocation.zip,
        ].filter(Boolean).join(", ") || "No Location"

        const venueTypes = Array.isArray(venue.venueType)
          ? venue.venueType
          : [venue.venueType]
        const hostType = venueTypes
          .map(type => String(type || "").trim().replace(/_/g, " ").toLowerCase())
          .map(type => Object.keys(venueTypeMapping).find(key => key.toLowerCase() === type))
          .find(Boolean)
        const mapping = hostType ? venueTypeMapping[hostType] : null

        const isClaimed =
          venue.isClaimed === true ||
          venue.isClaimed === "true" ||
          venue.isClaimed === 1 ||
          venue.isClaimed === "1"

        const isNonProfit = venue.subscriptionPlan === "Freemium"

        const hasPhone = contact.phone && contact.phone.trim().length > 0
        const hasEmail = contact.email && contact.email.trim().length > 0
        const websiteUrl = safeExternalUrl(contact.website)
        const spotlightHref = getVenueSpotlightHref({ venueId: venue.venueId, isClaimed })

        const { eventCount, destinationCount } =
          getVenueShootCounts(venue.venueId)
        const venueKey = String(venue.venueId || venue.id)
        const encodedVenueKey = encodeURIComponent(venueKey)
        const panelId = `venue-details-${encodedVenueKey}`
        const headingId = `venue-heading-${encodedVenueKey}`
        const isOpen = openVenueId === venueKey

        return (
          <div
            key={venue.id || venue.venueId}
            id={`venue-${encodeURIComponent(String(venue.venueId || ""))}`}
            className="col-12 mb-3"
          >
            <article className={`card venue-card ${mapping?.rowBg || "bg-light"}`}>
              <h2 className="venue-card__heading" id={headingId}>
                <button
                  id={`venue-toggle-${encodeURIComponent(String(venue.venueId || ""))}`}
                  className="venue-card__toggle directory-record-focus-target"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenVenueId(current => current === venueKey ? null : venueKey)}
                >
                  <span className="venue-card__summary">
                    <span className="venue-card__type-tile">
                      {mapping && <span className="badge bg-primary text-white">{hostType}</span>}
                      <RecordStatusBadge>{isClaimed ? "Claimed" : "Unclaimed"}</RecordStatusBadge>
                    </span>
                    <span className="venue-card__details-summary">
                      <span className="venue-card__name">{venue.vname}</span>
                      <span className="venue-card__location">
                        <i className="bi bi-geo-alt me-1" aria-hidden="true" />{venueLocationLabel}
                        {location && <span> · {distance}</span>}
                      </span>
                      <span className="venue-card__counts">
                        {eventCount} {eventCount === 1 ? "event" : "events"}
                        <span aria-hidden="true"> · </span>
                        {destinationCount} {destinationCount === 1 ? "destination" : "destinations"}
                      </span>
                    </span>
                  </span>
                  <span className="venue-card__expand" aria-hidden="true">
                    <i className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"}`} />
                  </span>
                </button>
              </h2>

              {/* Card Body */}
              <div id={panelId} className="venue-card__details" aria-labelledby={headingId} hidden={!isOpen}>
              <div className="card-body">
                <div className="row g-3">
                  <section className="col-12 col-md-6" aria-label={`${venue.vname} location and contact`}>
                    <h3 className="h6 fw-bold">Location and contact</h3>
                    <address className="mb-2">{venueLocationLabel}</address>
                    <ul className="list-unstyled mb-0">
                      {hasPhone && <li><a href={`tel:${contact.phone}`}>Call {venue.vname}: {contact.phone}</a></li>}
                      {hasEmail && <li><a href={`mailto:${contact.email}`}>Email {venue.vname}</a></li>}
                      {websiteUrl && (
                        <li>
                          <a href={websiteUrl} target="_blank" rel="noopener noreferrer" aria-label={`Official website for ${venue.vname}`}>
                            Official website
                          </a>
                        </li>
                      )}
                      {contact.membershipUrl && (
                        <li><a href={contact.membershipUrl} target="_blank" rel="noopener noreferrer">Membership information</a></li>
                      )}
                      {membership && !/^(true|false|1|0)$/i.test(membership) && (
                        <li><strong>Venue membership information:</strong> {membership}</li>
                      )}
                    </ul>
                  </section>

                  {Array.isArray(venue.amenities) && venue.amenities.some(item => typeof item === "string" && item.trim()) && (
                    <section className="col-12 col-md-6" aria-label={`${venue.vname} facility amenities`}>
                      <h3 className="h6 fw-bold">Facility amenities</h3>
                      <p className="small mb-0">{venue.amenities.filter(item => typeof item === "string" && item.trim()).join(" · ")}</p>
                    </section>
                  )}

                  <div className="col-12">
                    <p className="small mb-0">Club / Venue rules — Not provided</p>
                  </div>

                  <section className="col-12" aria-label={`${venue.vname} event listings`}>
                    <h3 className="h6 fw-bold">Public event listings</h3>
                    {eventCount > 0 ? (
                      <Link to={`/events?mode=events&venueId=${encodeURIComponent(venue.venueId)}`} className="me-3">
                        {eventCount} {eventCount === 1 ? "event" : "events"}
                      </Link>
                    ) : (
                      <span className="text-muted me-3">No events listed</span>
                    )}
                    {destinationCount > 0 ? (
                      <Link to={`/events?mode=destination&venueId=${encodeURIComponent(venue.venueId)}`}>
                        {destinationCount} {destinationCount === 1 ? "destination" : "destinations"}
                      </Link>
                    ) : (
                      <span className="text-muted">No destinations listed</span>
                    )}
                  </section>
                </div>
              </div>

              {/* Card Footer */}
              <div className="card-footer d-flex justify-content-between align-items-center">
                {isClaimed ? (
                  <>
                    <span className="text-success small">
                      <i className="bi bi-patch-check-fill" aria-hidden="true"></i>{" "}
                      {isNonProfit ? "Claimed Club" : "Claimed Venue"}
                    </span>
                    {spotlightHref && (
                      <Link to={spotlightHref} className="btn btn-sm btn-success" aria-label={`View Spotlight for ${venue.vname}`}>
                        View Spotlight
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    <span className="text-muted small">
                      <i className="bi bi-question-circle" aria-hidden="true"></i> Unclaimed
                    </span>
                    <Link
                      to="/venue-feedback"
                      className="btn btn-sm btn-outline-warning"
                    >
                      Suggest an update
                    </Link>
                  </>
                )}
              </div>
              </div>
            </article>
          </div>
        )
      })}
    </div>
  )
}

export default VenueList
