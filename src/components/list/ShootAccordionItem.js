// src/components/list/ShootAccordionItem.js
// Shared accordion for event, series, and destination shoot groups.
import * as React from "react"
import PropTypes from "prop-types"
import { getDistance } from "../../utils/distance"
import {
  getStatusInfo,
  getAssociationBadge,
} from "../../utils/shootUiHelpers"
import { getEffectiveShootLocation } from "../../utils/shootFilters"
import { formatShootDateBlock, formatShootDateRange, formatShootMonthBlock } from "../../utils/shootDates.mjs"
import RecordStatusBadge from "./RecordStatusBadge"
import ShootAccordionDetails from "./ShootAccordionDetails"
import {
  getLocationProvenanceLabel,
  resolveShootLocation,
} from "../../utils/shootLocation.mjs"
import { getShootGroupDateBounds, getShootGroupId } from "../../utils/shootGroups.mjs"

function resolveLoc(shoot) {
  return getEffectiveShootLocation(shoot) || {}
}

function locationProvenanceLabel(shoot) {
  return getLocationProvenanceLabel(resolveShootLocation(shoot).provenance)
}

function assocPrefix(associationType) {
  return getAssociationBadge(associationType)
}

function displayTitle(shoot) {
  return shoot.sname || shoot.seriesName || "Event"
}

function multiStateLabel(shoots) {
  const states = [
    ...new Set(
      shoots
        .map(s => resolveLoc(s).state)
        .filter(Boolean)
        .map(st => String(st).toUpperCase())
    ),
  ].sort()
  if (states.length === 0) return ""
  if (states.length === 1) return states[0]
  if (states.length <= 4) return states.join(" · ")
  return "Multi-state"
}

function locationCount(shoots) {
  const keys = shoots
    .map(shoot => {
      const loc = resolveLoc(shoot)
      const key = [loc.address, loc.city, loc.state, loc.zip]
        .map(value => String(value || "").trim().toLowerCase())
        .join("|")
      return key.replace(/\|/g, "") ? key : ""
    })
    .filter(Boolean)
  return new Set(keys).size
}

const ShootAccordionItem = ({
  venueId,
  venueShoots = [],
  canonicalGroupShoots = venueShoots,
  vIndex,
  isOpen = false,
  onToggle,
  userLocation,
  onSelectShoot,
  variant,
}) => {
  const shoots = Array.isArray(venueShoots) ? venueShoots : []
  const first = shoots[0] || {}
  const groupId = getShootGroupId(first)
  const groupShoots = Array.isArray(canonicalGroupShoots) && canonicalGroupShoots.length
    ? canonicalGroupShoots
    : shoots
  const isGrouped = Boolean(groupId)

  const loc = resolveLoc(first)

  // Must be inside the component — after first/venue exist
  const groupType = String(first.group?.groupType || "").toLowerCase()
  const isLeagueGroup =
    ["league", "assocleague", "localleague"].includes(groupType) ||
    first.isLeague === true ||
    first.isLeague === "true"
  const isDestinationGroup = variant === "destination"
  const isSeriesGroup = variant === "series" || variant === "group"
  const assocLabel = assocPrefix(first.associationType)

  const verificationValues = groupShoots.map(shoot => shoot.isVerified)
  const status = !isGrouped && shoots.length === 1
    ? getStatusInfo?.(first)
    : verificationValues.some(value => value === false)
      ? getStatusInfo?.(groupShoots)
      : verificationValues.every(value => value === true)
        ? getStatusInfo?.(first)
        : null
  const fallbackStatus = getStatusInfo?.(first) || {
    label: "Upcoming",
    className: "bg-secondary",
  }
  const title = isSeriesGroup
    ? first.group?.groupName || first.seriesName || first.sname || "Series"
    : isDestinationGroup
    ? first.group?.groupName || first.seriesName || first.sname || "Event"
    : displayTitle(first)
  const groupedDateBounds = isGrouped ? getShootGroupDateBounds(groupShoots) : null
  const groupedLocationCount = isGrouped ? locationCount(groupShoots) : 0
  const monthBlock = isGrouped && groupedDateBounds?.start
    ? formatShootMonthBlock(groupedDateBounds.start, groupedDateBounds.end)
    : formatShootMonthBlock(first.date, first.endDate)
  const fullDateRange = isGrouped && groupedDateBounds?.start
    ? formatShootDateRange(groupedDateBounds.start, groupedDateBounds.end)
    : formatShootDateRange(first.date, first.endDate)
  const accessibleDateRange = monthBlock?.years && monthBlock.years !== "Not provided" && !/\b\d{4}\b/.test(fullDateRange)
    ? `${fullDateRange}, ${monthBlock.years}`
    : fullDateRange
  const dateBlock = groupedDateBounds?.start
    ? formatShootDateBlock(groupedDateBounds.start, groupedDateBounds.end)
    : formatShootDateBlock(first.date, first.endDate)

  const whereLabel = isGrouped
    ? groupedLocationCount > 1 ? "Multiple locations" : multiStateLabel(groupShoots)
    : isDestinationGroup
    ? multiStateLabel(shoots)
    : loc.city && loc.state
    ? `${loc.city}, ${loc.state}`
    : ""

  const showDistance =
    !isDestinationGroup && userLocation && loc?.lat != null && loc?.lng != null
  const occurrenceFallbackLabels = groupShoots.map(locationProvenanceLabel)
  const fallbackLabels = [...new Set(occurrenceFallbackLabels.filter(Boolean))]
  const hasMixedFallbacks = fallbackLabels.length > 0 &&
    occurrenceFallbackLabels.some(label => !label)
  const fallbackLocationLabel = fallbackLabels.length === 1
    ? `${hasMixedFallbacks ? "Some occurrences use a host-location fallback: " : ""}${fallbackLabels[0]}`
    : fallbackLabels.length > 1
      ? `Some occurrences use a host-location fallback: ${fallbackLabels[0]}`
      : ""
  const visibleStatus = status || (!isGrouped && shoots.length === 1 ? fallbackStatus : null)
  const categoriesFor = shoot => [shoot.shootFormat, shoot.shootClass]
    .flatMap(value => Array.isArray(value) ? value : value ? [value] : [])
    .filter(Boolean)
  const eventCategories = categoriesFor(first)
    .filter(category => !isGrouped || groupShoots.every(shoot => categoriesFor(shoot).includes(category)))
    .slice(0, 2)

  const headingId = `heading-${vIndex}`
  const collapseId = `collapse-${vIndex}`
  const badgeKind = isDestinationGroup
    ? "Destination"
    : isSeriesGroup
    ? "League / Series"
    : isLeagueGroup
    ? "League"
    : "Event"
  const groupKindLabel = isDestinationGroup ? "Destination" : isLeagueGroup ? "League" : "Series"
  const secondarySummary = isGrouped
    ? [groupKindLabel, whereLabel].filter(Boolean).join(" · ")
    : whereLabel

  return (
    <div className="accordion-item events-shoot-card border mb-3 rounded shadow-sm">
      <h2
        className="accordion-header d-flex align-items-stretch"
        id={headingId}
      >
        <button
          className={`accordion-button events-shoot-card__toggle events-shoot-card__toggle--range-ready align-items-start w-100 flex-grow-1 ${
            isOpen ? "" : "collapsed"
          } shadow-none`}
          type="button"
          onClick={() => onToggle?.(venueId)}
          aria-expanded={isOpen}
          aria-controls={collapseId}
        >
          <span className="w-100 text-start events-shoot-card__content">
            <span className="events-shoot-card__summary events-shoot-card__summary--range-ready">
              <span className={`events-shoot-card__date events-shoot-card__date--range-ready${isGrouped ? " events-shoot-card__date--grouped" : ""}`}>
                <span className="visually-hidden">{accessibleDateRange}</span>
                {isGrouped && monthBlock ? (
                  <>
                    <span className="events-shoot-card__date-month-range" aria-hidden="true">{monthBlock.months}</span>
                    <span className="events-shoot-card__date-year" aria-hidden="true">{monthBlock.years}</span>
                  </>
                ) : dateBlock.isCrossMonth ? (
                  <span className="events-shoot-card__date-range" aria-hidden="true">{dateBlock.rangeLabel}</span>
                ) : (
                  <>
                    <span className="events-shoot-card__date-month" aria-hidden="true">{dateBlock.month}</span>
                    <span className="events-shoot-card__date-days" aria-hidden="true">{dateBlock.days}</span>
                    {!dateBlock.isCrossMonth && monthBlock?.years !== "Not provided" && (
                      <span className="events-shoot-card__date-year" aria-hidden="true">{monthBlock.years}</span>
                    )}
                  </>
                )}
              </span>
              <span className="events-shoot-card__details">
                <span className="events-shoot-card__title">{title}</span>
                {(secondarySummary || showDistance) && <span className="events-shoot-card__location">
                  {!isGrouped && <i className="bi bi-geo-alt" aria-hidden="true" />}
                  {(isGrouped ? secondarySummary : whereLabel) && <span>{isGrouped ? secondarySummary : whereLabel}</span>}
                  {showDistance && (!isGrouped || groupedLocationCount <= 1) && <span>{whereLabel ? " · " : ""}{getDistance(userLocation, loc).toFixed(1)} mi</span>}
                </span>}
                <span className="events-shoot-card__badges">
                  {isDestinationGroup && assocLabel && <span className="badge events-shoot-card__association">{assocLabel}</span>}
                  {!isGrouped && badgeKind !== "Event" && <span className="badge events-shoot-card__group">{badgeKind}</span>}
                  {eventCategories.map(category => <span key={category} className="badge events-shoot-card__category">{category}</span>)}
                  {visibleStatus?.label && <RecordStatusBadge>{visibleStatus.label}</RecordStatusBadge>}
                </span>
                {fallbackLocationLabel && <span className="events-shoot-card__fallback">{fallbackLocationLabel}</span>}
              </span>
              <span className="events-shoot-card__expand events-shoot-card__expand--range-ready" aria-hidden="true">
                <i className={`bi ${isOpen ? "bi-chevron-up" : "bi-chevron-down"}`} />
              </span>
            </span>
          </span>
        </button>
      </h2>

      <div
        id={collapseId}
        className={`accordion-collapse collapse${isOpen ? " show" : ""}`}
        aria-labelledby={headingId}
      >
        <div className="accordion-body bg-white border border-2 border-success-subtle">
          <ShootAccordionDetails
            shoots={shoots}
            canonicalShoots={groupShoots}
            variant={variant}
            onSelectShoot={onSelectShoot}
          />
        </div>
      </div>
    </div>
  )
}

ShootAccordionItem.propTypes = {
  venueId: PropTypes.string,
  venueShoots: PropTypes.array,
  canonicalGroupShoots: PropTypes.array,
  vIndex: PropTypes.number,
  isOpen: PropTypes.bool,
  onToggle: PropTypes.func,
  userLocation: PropTypes.object,
  onSelectShoot: PropTypes.func,
  variant: PropTypes.oneOf(["events", "destination", "series"]),
}

export default ShootAccordionItem
