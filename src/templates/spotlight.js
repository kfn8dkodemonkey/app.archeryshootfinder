// src/templates/spotlight.js
import * as React from "react"
import { graphql } from "gatsby"
import Layout from "../components/layout/Layout"
import Seo from "../components/seo"
import { normalizeAssociationRules } from "../utils/rulebooks.mjs"
import { getVenueSanctioningAssociations } from "../utils/sanctioningAssociations.mjs"
import { getGoogleMapsSearchUrl } from "../utils/mapsLinks.mjs"

const SpotlightTemplate = ({ data }) => {
  const venue = data?.venuesJson
  const relatedShoots = data?.allShootsJson?.nodes || []
  const relatedEvents = relatedShoots.filter(
    shoot => shoot.isDestination !== true && shoot.isDestination !== "true"
  )
  const relatedDestinations = relatedShoots.filter(
    shoot => shoot.isDestination === true || shoot.isDestination === "true"
  )
  const sanctioningAssociations = getVenueSanctioningAssociations(venue)

  if (!venue) return null

  const directionsUrl = getGoogleMapsSearchUrl(venue.location)
  const venueTypes = Array.isArray(venue.venueType)
    ? venue.venueType
    : venue.venueType
    ? [venue.venueType]
    : []
  const facilityDetails = [
    ["Range types", venue.rangeType?.join(", ")],
    ["Target types", venue.targetType?.join(", ")],
    ["Indoor maximum distance", venue.maxDistIndoor],
    ["Outdoor maximum distance", venue.maxDistOutdoor],
    ["Indoor lane capacity", venue.laneCapIndoor],
    ["Outdoor lane capacity", venue.laneCapOutdoor],
  ].filter(([, value]) => value)

  return (
    <Layout>
      <Seo title={venue.vname} description={venue.description} />

      {/* Floating Close Button – always shown on Spotlight pages */}
      <button
        onClick={() => window.history.back()}
        className="btn btn-dark venue-profile__close"
        aria-label="Close and return to shoot list"
      >
        ✕
      </button>

      <div className="container venue-profile py-3 py-md-5">
        <div className="card venue-profile__hero mb-4 overflow-hidden">
          {venue.img ? (
            <img
              src={venue.img}
              alt={venue.vname || "Venue"}
              className="w-100"
              style={{ maxHeight: "360px", objectFit: "cover" }}
            />
          ) : (
            <div className="bg-body-tertiary text-muted text-center py-5">
              Venue image not available
            </div>
          )}
          <div className="card-body p-3 p-md-4">
            <div className="d-flex flex-wrap gap-2 mb-2">
              {venueTypes.map((type, index) => (
                <span key={`${type}-${index}`} className="badge bg-primary">
                  {typeof type === "string" ? type.replace(/_/g, " ") : ""}
                </span>
              ))}
            </div>
            <h1 className="h2 mb-2">{venue.vname}</h1>
            <p className="lead mb-0">
              {venue.tagline || "No tagline provided."}
            </p>
          </div>
        </div>

        <div className="row g-3 g-lg-4">
          <div className="col-12 col-lg-5">
            <section className="card h-100 shadow-sm">
              <div className="card-body p-3 p-md-4">
                <h2 className="h4">Plan your visit</h2>
                <address className="mb-3">
                  {venue.location?.address && (
                    <>
                      {venue.location.address}
                      <br />
                    </>
                  )}
                  {[
                    venue.location?.city,
                    venue.location?.state,
                    venue.location?.zip,
                  ]
                    .filter(Boolean)
                    .join(", ") || "Location not listed"}
                </address>
                {venue.hours?.length > 0 ? (
                  <div className="mb-3">
                    <h3 className="h6">Hours</h3>
                    <ul className="list-unstyled mb-0">
                      {venue.hours.map((hours, index) => (
                        <li key={`${(hours.day || []).join("-")}-${index}`}>
                          {(hours.day || []).join(", ")}: {hours.open || "Hours unavailable"}
                          {hours.close ? `–${hours.close}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="text-muted mb-3">Hours not listed.</p>
                )}
                {directionsUrl && (
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary w-100 mb-3"
                  >
                    <i className="bi bi-geo-alt-fill me-2" aria-hidden="true"></i>
                    Get directions
                  </a>
                )}
                <div className="d-grid gap-2">
                  {venue.contact?.phone ? (
                    <a
                      className="btn btn-outline-secondary"
                      href={`tel:${venue.contact.phone}`}
                    >
                      Call venue
                    </a>
                  ) : (
                    <span className="small text-muted">No phone listed</span>
                  )}
                  {venue.contact?.email ? (
                    <a
                      className="btn btn-outline-secondary"
                      href={`mailto:${venue.contact.email}`}
                    >
                      Email venue
                    </a>
                  ) : (
                    <span className="small text-muted">No email listed</span>
                  )}
                  {venue.contact?.membershipUrl && (
                    <a
                      className="btn btn-outline-primary"
                      href={venue.contact.membershipUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Membership information
                    </a>
                  )}
                  {venue.contact?.website ? (
                    <a
                      className="btn btn-outline-secondary"
                      href={venue.contact.website}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit website
                    </a>
                  ) : (
                    <span className="small text-muted">No website listed</span>
                  )}
                </div>
                {venue.contact?.socials?.length > 0 ? (
                  <div className="d-flex flex-wrap gap-2 mt-3">
                    {venue.contact.socials.map((social, index) => (
                      <a
                        key={`${social.name}-${index}`}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline-primary"
                      >
                        {social.name}
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="small text-muted mt-3 mb-0">
                    No social links listed.
                  </p>
                )}
              </div>
            </section>
          </div>

          <div className="col-12 col-lg-7">
            <section className="card h-100 shadow-sm">
              <div className="card-body p-3 p-md-4">
                <h2 className="h4">About the venue</h2>
                <p className="mb-0">
                  {venue.bio || "Not provided"}
                </p>
              </div>
            </section>
          </div>

          <div className="col-12 col-md-6">
            <section className="card h-100 shadow-sm">
              <div className="card-body p-3 p-md-4">
                <h2 className="h4">Amenities & services</h2>
                <h3 className="h6">Amenities</h3>
                {venue.amenities?.length > 0 ? (
                  <ul className="mb-3">
                    {venue.amenities.map((item, index) => (
                      <li key={`${item}-${index}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">Amenities not listed.</p>
                )}
                <h3 className="h6">Services</h3>
                {venue.services?.length > 0 ? (
                  <ul className="mb-3">
                    {venue.services.map((item, index) => (
                      <li key={`${item}-${index}`}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted">Services not listed.</p>
                )}
                <p className="mb-0">
                  <strong>Bow types:</strong>{" "}
                  {venue.bowTypes?.length
                    ? venue.bowTypes.join(", ")
                    : "Not listed"}
                </p>
              </div>
            </section>
          </div>

          <div className="col-12 col-md-6">
            <section className="card h-100 shadow-sm">
              <div className="card-body p-3 p-md-4">
                <h2 className="h4">Facility details</h2>
                <dl className="row mb-0">
                  {facilityDetails.length ? (
                    facilityDetails.map(([label, value]) => (
                      <React.Fragment key={label}>
                        <dt className="col-7">{label}</dt>
                        <dd className="col-5">{value}</dd>
                      </React.Fragment>
                    ))
                  ) : (
                    <dd className="col-12 text-muted">
                      Facility details not listed.
                    </dd>
                  )}
                </dl>
              </div>
            </section>
          </div>

          <div className="col-12">
            <section id="related-events" className="card shadow-sm">
              <div className="card-body p-3 p-md-4">
                <h2 className="h4">Events</h2>
                {relatedEvents.length ? (
                  <ul className="list-group list-group-flush">
                    {relatedEvents.map(shoot => (
                      <li
                        key={shoot.shootId}
                        className="list-group-item d-flex justify-content-between gap-3 px-0"
                      >
                        <span>{shoot.sname || "Untitled shoot"}</span>
                        <span className="text-muted">
                          {shoot.date || "Date not listed"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted mb-0">No events listed for this venue.</p>
                )}
              </div>
            </section>
          </div>

          <div className="col-12">
            <section id="related-destinations" className="card shadow-sm">
              <div className="card-body p-3 p-md-4">
                <h2 className="h4">Destinations</h2>
                {relatedDestinations.length ? (
                  <ul className="list-group list-group-flush">
                    {relatedDestinations.map(shoot => (
                      <li
                        key={shoot.shootId}
                        className="list-group-item d-flex justify-content-between gap-3 px-0"
                      >
                        <span>{shoot.sname || "Untitled shoot"}</span>
                        <span className="text-muted">
                          {shoot.date || "Date not listed"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted mb-0">
                    No destinations listed for this venue.
                  </p>
                )}
              </div>
            </section>
          </div>

          <div className="col-12">
            <section className="card shadow-sm">
              <div className="card-body p-3 p-md-4">
                <h2 className="h4">Venue associations &amp; rules resources</h2>
                {sanctioningAssociations.length ? (
                  <div className="table-responsive">
                    <table className="table table-striped align-middle mb-0">
                      <thead>
                        <tr>
                          <th scope="col">Association</th>
                          <th scope="col">Scope</th>
                          <th scope="col">Website</th>
                          <th scope="col">Official rules / resources</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sanctioningAssociations.map((association, index) => {
                          const associationId = association.AssocID || association.acronym
                          const rules = normalizeAssociationRules(association)

                          return (
                            <tr key={`${associationId}-${index}`}>
                              <td>
                                {association?.assocName || association?.acronym || associationId}
                                {association?.assocName && association?.acronym && (
                                  <span className="text-muted"> ({association.acronym})</span>
                                )}
                              </td>
                              <td>
                                {association?.scope || "—"}
                              </td>
                              <td>
                                {association?.websiteUrl ? (
                                  <a
                                    href={association.websiteUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Visit website
                                  </a>
                                ) : (
                                  "—"
                                )}
                              </td>
                              <td>
                                {rules.length ? (
                                  <ul className="list-unstyled mb-0">
                                    {rules.map(
                                      rulebook => (
                                        <li
                                          key={rulebook.url}
                                        >
                                          <a
                                            href={rulebook.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={rulebook.accessibleName || rulebook.label}
                                          >
                                            {rulebook.label}
                                          </a>
                                        </li>
                                      )
                                    )}
                                  </ul>
                                ) : (
                                  "—"
                                )}
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-muted mb-0">
                    No venue associations listed.
                  </p>
                )}
              </div>
            </section>
          </div>

          <div className="col-12">
            <section className="card border-warning-subtle shadow-sm">
              <div className="card-body p-3 p-md-4">
                <h2 className="h4">Official venue rules</h2>
                <p className="text-muted mb-0">Club / Venue rules — Not provided</p>
              </div>
            </section>
          </div>
        </div>

      </div>
    </Layout>
  )
}

// FULL ENUM-SAFE INJECTION PAGE QUERY
export const query = graphql`
  query GetVersatileSpotlightVenue($id: String!, $venueId: String!) {
    venuesJson(id: { eq: $id }) {
      vname
      venueType
      tagline
      bio
      behavioralRules
      gearControl
      safetyEtiquette
      img
      alt
      sanctioning
      sanctioningAssociationIds
      sanctioningAssociations {
        acronym
        assocName
        websiteUrl
        logoUrl
        scope
        rulesUrl
        ruleBooks
      }
      canonicalSanctioningAssociations {
        AssocID
        acronym
        assocName
        websiteUrl
        logoUrl
        scope
        rulesUrl
        ruleBooks
      }
      amenities
      services
      bowTypes
      rangeType
      targetType
      maxDistIndoor
      maxDistOutdoor
      laneCapIndoor
      laneCapOutdoor
      hours {
        day
        open
        close
      }
      location {
        address
        city
        state
        zip
        lat
        lng
      }
      contact {
        phone
        email
        website
        membershipUrl
        socials {
          name
          url
        }
      }
    }
    allShootsJson(filter: { venueId: { eq: $venueId } }) {
      nodes {
        shootId
        sname
        date
        isDestination
      }
    }
  }
`

export default SpotlightTemplate
