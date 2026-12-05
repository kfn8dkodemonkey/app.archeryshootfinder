import * as React from "react"
import { useMemo, useState } from "react"
import PropTypes from "prop-types"
import PageHeading from "../layout/PageHeading"
import { normalizeAssociationRules } from "../../utils/rulebooks.mjs"
import { safeExternalUrl } from "../../utils/safeExternalUrl.mjs"
import RecordStatusBadge from "./RecordStatusBadge"
import ResultCountStatus from "./ResultCountStatus"
import { getRequestedDirectoryId } from "../../utils/directoryNavigation.mjs"

const AssociationDirectory = ({ associations = [], location }) => {
  const [selectedScope, setSelectedScope] = useState("")
  const [selectedState, setSelectedState] = useState("")
  const [openAssociation, setOpenAssociation] = useState(null)
  const requestedAssociationId = getRequestedDirectoryId(location, "associationId", "association-")

  React.useEffect(() => {
    if (!requestedAssociationId) {
      setOpenAssociation(null)
      return
    }
    setSelectedScope("")
    setSelectedState("")
    setOpenAssociation(requestedAssociationId)
  }, [requestedAssociationId])

  React.useEffect(() => {
    if (!requestedAssociationId) return undefined
    const exists = associations.some(item => item.AssocID === requestedAssociationId)
    if (!exists || openAssociation !== requestedAssociationId) return undefined

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(`association-toggle-${encodeURIComponent(requestedAssociationId)}`)
      if (!target) return
      const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" })
      target.focus({ preventScroll: true })
    })

    return () => window.cancelAnimationFrame(frame)
  }, [requestedAssociationId, openAssociation, associations])

  const scopes = useMemo(() => [...new Set(
    associations.map(item => typeof item.scope === "string" ? item.scope.trim() : "").filter(Boolean)
  )].sort((a, b) => a.localeCompare(b)), [associations])

  const states = useMemo(() => [...new Set(
    associations.map(item => typeof item.state === "string" ? item.state.trim() : "").filter(Boolean)
  )].sort((a, b) => a.localeCompare(b)), [associations])

  const filteredAssociations = useMemo(() => associations
    .filter(item => item.AssocID === requestedAssociationId || !selectedScope || item.scope === selectedScope)
    .filter(item => item.AssocID === requestedAssociationId || !selectedState || String(item.state || "").trim().toUpperCase() === selectedState.toUpperCase())
    .slice()
    .sort((a, b) => (a.assocName || a.acronym || "").localeCompare(b.assocName || b.acronym || "")),
  [associations, selectedScope, selectedState, requestedAssociationId])

  const clearFilters = () => {
    setSelectedScope("")
    setSelectedState("")
  }

  return (
    <section className="directory-section association-directory">
      <PageHeading
        eyebrow="ASSOCIATION DIRECTORY"
        title="Find an archery association"
        description="Browse national and state organizations and their public resources."
        className="association-directory__intro"
      />

      <div className="association-directory__filters mt-3" role="group" aria-label="Filter associations">
        <div>
          <label className="form-label" htmlFor="association-filter-scope">Scope</label>
          <select
            className="form-select"
            id="association-filter-scope"
            value={selectedScope}
            onChange={event => setSelectedScope(event.target.value)}
          >
            <option value="">All scopes</option>
            {scopes.map(scope => <option key={scope} value={scope}>{scope}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label" htmlFor="association-filter-state">State</label>
          <select
            className="form-select"
            id="association-filter-state"
            value={selectedState}
            onChange={event => setSelectedState(event.target.value)}
          >
            <option value="">All states</option>
            {states.map(state => <option key={state} value={state}>{state}</option>)}
          </select>
        </div>
        <button
          className="btn btn-outline-success association-directory__clear"
          type="button"
          disabled={!selectedScope && !selectedState}
          onClick={clearFilters}
        >
          Clear filters
        </button>
      </div>

      <ResultCountStatus
        count={filteredAssociations.length}
        singular="association"
        plural="associations"
      />
      {requestedAssociationId && !associations.some(item => item.AssocID === requestedAssociationId) && (
        <p className="alert alert-info" role="status" aria-live="polite">
          That Association is not available in this directory. You can continue browsing all Associations.
        </p>
      )}

      <div className="association-directory__results">
        {filteredAssociations.length ? filteredAssociations.map((association, index) => {
          const id = association.AssocID || association.acronym || `association-${index}`
          const encodedId = encodeURIComponent(String(id))
          const panelId = `association-details-${encodedId}`
          const isOpen = openAssociation === id
          const websiteUrl = safeExternalUrl(association.websiteUrl)
          const rules = normalizeAssociationRules(association)
          const title = association.assocName || association.acronym || "Archery association"
          const location = association.location || {}
          const hasPhysicalLocation = [location.address, location.city, location.zip]
            .some(value => typeof value === "string" && value.trim())
          const locationLabel = hasPhysicalLocation
            ? [location.address, location.city, location.state, location.zip]
              .filter(value => typeof value === "string" && value.trim())
              .join(", ")
            : ""

          return (
            <article className="association-card" id={`association-${encodeURIComponent(String(association.AssocID || ""))}`} key={`${id}-${index}`}>
              <h2 className="association-card__heading">
                <button
                  id={`association-toggle-${encodedId}`}
                  className="venue-card__toggle association-card__toggle directory-record-focus-target"
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenAssociation(current => current === id ? null : id)}
                >
                  <span className="venue-card__summary association-card__summary">
                    <span className="association-card__type-tile">
                      <span className="badge bg-primary text-white">{association.scope || "Association"}</span>
                      <RecordStatusBadge>Unverified</RecordStatusBadge>
                    </span>
                    <span className="venue-card__details-summary">
                      <span className="venue-card__name association-card__name">{title}</span>
                      {locationLabel && (
                        <span className="venue-card__location">
                          <i className="bi bi-geo-alt me-1" aria-hidden="true" />
                          {locationLabel}
                        </span>
                      )}
                    </span>
                  </span>
                  <span className="venue-card__expand association-card__expand" aria-hidden="true">
                    <i className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"}`} />
                  </span>
                </button>
              </h2>

              <div id={panelId} className="association-card__details" hidden={!isOpen}>
                {association.membership && <p><strong>Association membership information:</strong> {association.membership}</p>}
                {association.parentID && <p><strong>Parent association ID:</strong> {association.parentID}</p>}
                {typeof association.inheritsRulesFromParent === "boolean" && (
                  <p><strong>Rules inherited from parent:</strong> {association.inheritsRulesFromParent ? "Yes" : "No"}</p>
                )}
                {websiteUrl && (
                  <p>
                    <a
                      className="btn btn-sm btn-success"
                      href={websiteUrl}
                      aria-label={`Official website for ${title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Official website
                    </a>
                  </p>
                )}
                {rules.length > 0 && (
                  <div>
                    <h3 className="h6">{rules.some(rule => rule.isOfficialRules) ? "Official rules" : "Rulebooks"}</h3>
                    <ul>
                      {rules.map(rulebook => (
                        <li key={rulebook.url}>
                          <a href={rulebook.url} target="_blank" rel="noopener noreferrer" aria-label={rulebook.accessibleName || rulebook.label}>{rulebook.label}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {!association.membership && !association.parentID && typeof association.inheritsRulesFromParent !== "boolean" && !websiteUrl && rules.length === 0 && (
                  <p className="mb-0">No additional public information is listed.</p>
                )}
              </div>
            </article>
          )
        }) : (
          <p className="association-directory__empty">
            No associations match these filters.
          </p>
        )}
      </div>
    </section>
  )
}

AssociationDirectory.propTypes = {
  associations: PropTypes.arrayOf(PropTypes.object),
  location: PropTypes.object,
}

export default AssociationDirectory
