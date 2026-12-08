// Venue directory cards
import * as React from "react"
import { Link } from "gatsby"
import { getDistance } from "../../utils/distance"
import { getVenueSpotlightHref } from "../../utils/directoryNavigation.mjs"
import { getGoogleMapsSearchUrl } from "../../utils/mapsLinks.mjs"
import { safeExternalUrl } from "../../utils/safeExternalUrl.mjs"
import RecordStatusBadge from "./RecordStatusBadge"

const getVenueShootCounts = (venueId, shoots) => {
  const venueShoots = shoots.filter(shoot => {
    const shootVenueId = shoot.venue?.venueId || shoot.venueId
    return String(shootVenueId) === String(venueId)
  })
  const isDestination = shoot => shoot.isDestination === true || shoot.isDestination === "true"

  return {
    eventCount: venueShoots.filter(shoot => !isDestination(shoot)).length,
    destinationCount: venueShoots.filter(isDestination).length,
  }
}

const cleanText = value => {
  if (typeof value === "string") return value.trim()
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  return ""
}

const cleanTextList = value => Array.isArray(value)
  ? value.map(cleanText).filter(Boolean)
  : []

const getHoursRows = value => (Array.isArray(value) ? value : value && typeof value === "object" ? [value] : [])
  .map(hours => {
    const days = Array.isArray(hours?.day)
      ? cleanTextList(hours.day).join(", ")
      : cleanText(hours?.day)
    const opening = cleanText(hours?.open)
    const closing = cleanText(hours?.close)
    return `${days || "Not provided"}: ${opening || "Not provided"}–${closing || "Not provided"}`
  })

const VenueList = ({ allVenues, shoots = [], location, requestedVenueId = "" }) => {
  const venues = React.useMemo(
    () => Array.isArray(allVenues) ? [...allVenues] : [],
    [allVenues]
  )

  React.useEffect(() => {
    if (!requestedVenueId || !venues.some(venue => String(venue.venueId) === requestedVenueId)) return undefined
    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(`venue-${encodeURIComponent(requestedVenueId)}`)
      if (!target) return
      const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" })
      target.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [requestedVenueId, venues])

  if (venues.length === 0) {
    return <div className="alert alert-info text-center py-4 my-3" role="status">No venues found.</div>
  }

  if (location?.lat != null && location?.lng != null) {
    venues.sort((a, b) => getDistance(location, a.location) - getDistance(location, b.location))
  } else {
    venues.sort((a, b) => String(a.vname || "").localeCompare(String(b.vname || "")))
  }

  return (
    <div className="venue-card-list">
      {venues.map(venue => {
        const venueLocation = venue.location || {}
        const contact = venue.contact || {}
        const venueTypes = (Array.isArray(venue.venueType) ? venue.venueType : [venue.venueType])
          .map(type => String(type || "").trim().replace(/_/g, " "))
          .filter(Boolean)
        const rangeTypes = cleanTextList(venue.rangeType)
        const targetTypes = cleanTextList(venue.targetType)
        const bowTypes = cleanTextList(venue.bowTypes)
        const amenities = cleanTextList(venue.amenities)
        const services = cleanTextList(venue.services)
        const hoursRows = getHoursRows(venue.hours)
        const shootingFacilities = [
          ["Range type", rangeTypes.join(", ")],
          ["Target type", targetTypes.join(", ")],
          ["Bow types", bowTypes.join(", ")],
        ]
        const indoorDetails = [
          ["Maximum distance", cleanText(venue.maxDistIndoor)],
          ["Lane capacity", cleanText(venue.laneCapIndoor)],
        ]
        const outdoorDetails = [
          ["Maximum distance", cleanText(venue.maxDistOutdoor)],
          ["Lane capacity", cleanText(venue.laneCapOutdoor)],
        ]
        const tagline = cleanText(venue.tagline)
        const bio = cleanText(venue.bio)
        const membershipValue = cleanText(venue.isMembership)
        const membership = /^(true|1|required)$/i.test(membershipValue)
          ? "Membership required"
          : /^(false|0|not required)$/i.test(membershipValue)
            ? "No membership required"
            : membershipValue || "Not provided"
        const address = [
          cleanText(venueLocation.address),
          [cleanText(venueLocation.city), cleanText(venueLocation.state)].filter(Boolean).join(", "),
          cleanText(venueLocation.zip),
        ].filter(Boolean).join(", ")
        const mapsUrl = getGoogleMapsSearchUrl(venueLocation)
        const distance = location?.lat != null && location?.lng != null
          ? getDistance(location, venueLocation)
          : Infinity
        const websiteUrl = safeExternalUrl(contact.website)
        const website = cleanText(contact.website)
        const phone = cleanText(contact.phone)
        const email = cleanText(contact.email)
        const isClaimed = venue.isClaimed === true || venue.isClaimed === "true" || venue.isClaimed === 1 || venue.isClaimed === "1"
        const spotlightHref = getVenueSpotlightHref({ venueId: venue.venueId, isClaimed })
        const { eventCount, destinationCount } = getVenueShootCounts(venue.venueId, shoots)
        const venueId = encodeURIComponent(String(venue.venueId || ""))
        const isRequestedVenue = requestedVenueId && String(venue.venueId) === requestedVenueId
        const field = (label, value) => (
          <p className="venue-card__field" key={label}>
            <strong>{label}:</strong> {value || "Not provided"}
          </p>
        )

        return (
          <article
            key={venue.id || venue.venueId}
            id={`venue-${venueId}`}
            tabIndex={isRequestedVenue ? -1 : undefined}
            className={`card venue-card${isRequestedVenue ? " venue-card--requested" : ""}`}
            aria-labelledby={`venue-heading-${venueId}`}
          >
            <header className="venue-card__header">
              <div className="venue-card__identity">
                <h2 className="venue-card__name" id={`venue-heading-${venueId}`}>{venue.vname}</h2>
                <div className="venue-card__badges">
                  {venueTypes.map(type => <span className="badge venue-card__type-badge" key={type}>{type}</span>)}
                  <RecordStatusBadge>{isClaimed ? "Claimed" : "Unclaimed"}</RecordStatusBadge>
                </div>
              </div>
            </header>

            <div className="venue-card__about">
              <h3>About</h3>
              <p className="venue-card__tagline"><strong>Tagline:</strong> {tagline || "Not provided"}</p>
              <p><strong>Bio:</strong> {bio || "Not provided"}</p>
            </div>

            <section className="venue-card__block" aria-labelledby={`venue-visit-${venueId}`}>
              <h3 className="venue-card__section-heading" id={`venue-visit-${venueId}`}>Plan your visit</h3>
              <div className="venue-card__two-column">
                <div className="venue-card__subsection">
                  <h4>Location</h4>
                  <address>{address || "Not provided"}</address>
                  {Number.isFinite(distance) && <p className="venue-card__field">Distance: {distance.toFixed(1)} mi</p>}
                  {mapsUrl && <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="venue-card__text-link">Map / Directions <span aria-hidden="true">↗</span></a>}
                </div>

                <div className="venue-card__subsection venue-card__visit-details">
                  <h4>Hours</h4>
                  {hoursRows.length > 0 ? <ul className="venue-card__hours">
                    {hoursRows.map((row, index) => <li key={`${row}-${index}`}>{row}</li>)}
                  </ul> : <p className="venue-card__field">Not provided</p>}
                  {field("Phone", phone ? <a href={`tel:${phone}`}>{phone}</a> : "Not provided")}
                  {field("Email", email ? <a href={`mailto:${email}`}>{email}</a> : "Not provided")}
                  {field("Website", websiteUrl
                    ? <a href={websiteUrl} target="_blank" rel="noopener noreferrer">Official website <span aria-hidden="true">↗</span></a>
                    : website || "Not provided")}
                  {field("Membership status", membership)}
                </div>
              </div>
            </section>

            <section className="venue-card__block" aria-labelledby={`venue-facilities-${venueId}`}>
              <h3 className="venue-card__section-heading" id={`venue-facilities-${venueId}`}>Shooting facilities</h3>
              <div className="venue-card__fact-grid venue-card__fact-grid--three">
                {shootingFacilities.map(([label, value]) => field(label, value))}
              </div>
            </section>

            <section className="venue-card__block" aria-labelledby={`venue-indoor-outdoor-${venueId}`}>
              <h3 className="venue-card__section-heading" id={`venue-indoor-outdoor-${venueId}`}>Indoor / Outdoor</h3>
              <div className="venue-card__two-column">
                <div className="venue-card__subsection">
                  <h4>Indoor</h4>
                  {indoorDetails.map(([label, value]) => field(label, value))}
                </div>
                <div className="venue-card__subsection">
                  <h4>Outdoor</h4>
                  {outdoorDetails.map(([label, value]) => field(label, value))}
                </div>
              </div>
            </section>

            <section className="venue-card__block" aria-labelledby={`venue-amenities-${venueId}`}>
              <h3 className="venue-card__section-heading" id={`venue-amenities-${venueId}`}>Amenities &amp; services</h3>
              <div className="venue-card__two-column">
                <div className="venue-card__subsection">
                  <h4>Amenities</h4>
                  <p className="venue-card__field">{amenities.join(" · ") || "Not provided"}</p>
                </div>
                <div className="venue-card__subsection">
                  <h4>Services</h4>
                  <p className="venue-card__field">{services.join(" · ") || "Not provided"}</p>
                </div>
              </div>
            </section>

            <section className="venue-card__block venue-card__actions" aria-labelledby={`venue-shoots-${venueId}`}>
              <h3 className="venue-card__section-heading" id={`venue-shoots-${venueId}`}>Shoots &amp; actions</h3>
              {(eventCount > 0 || destinationCount > 0) && <nav className="venue-card__events" aria-label={`${venue.vname} related listings`}>
                {eventCount > 0 && <Link to={`/events?mode=events&venueId=${venueId}`}>{eventCount} {eventCount === 1 ? "event" : "events"}</Link>}
                {destinationCount > 0 && <Link to={`/events?mode=destination&venueId=${venueId}`}>{destinationCount} {destinationCount === 1 ? "destination" : "destinations"}</Link>}
              </nav>}
              <div className="venue-card__action-links">
                {!isClaimed && <Link to="/venue-feedback" className="btn btn-outline-warning">Claim Venue</Link>}
                {spotlightHref && <Link to={spotlightHref} className="btn btn-success venue-card__spotlight" aria-label={`View Spotlight for ${venue.vname}`}>
                  View Spotlight
                </Link>}
              </div>
            </section>
          </article>
        )
      })}
    </div>
  )
}

export default VenueList
