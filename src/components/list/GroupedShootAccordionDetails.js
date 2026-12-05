import * as React from "react"
import { Link } from "gatsby"
import { formatDateShort } from "../../utils/shootUiHelpers"
import { getShootOrganizerLabel, getShootOrganizerReference, getShootSanctioningAssociations } from "../../utils/sanctioningAssociations.mjs"
import { normalizeAssociationRules } from "../../utils/rulebooks.mjs"
import { compareShootDates } from "../../utils/shootDates.mjs"
import { getLocationProvenanceLabel, hasValidLocationCoordinates, resolveShootLocation } from "../../utils/shootLocation.mjs"
import { getDirectoryRecordHref } from "../../utils/directoryNavigation.mjs"
import { safeExternalUrl } from "../../utils/safeExternalUrl.mjs"
import { getSharedShootPricing, getShootPricingDisplay } from "../../utils/shootPricing.mjs"
import { formatScheduleEntry, getSharedShootSchedule, getShootSchedule } from "../../utils/shootSchedule.mjs"
import { buildGroupedShootResources } from "../../utils/groupedShootResources.mjs"
import {
  getInitialShootOccurrences,
  getShootGroupId,
  GROUPED_SHOOT_INITIAL_LIMIT,
  hasSingleCanonicalShoot,
} from "../../utils/shootGroups.mjs"
import {
  getAboutDescription,
  getOccurrenceDescription,
  summarizeGroupedValue,
  NOT_PROVIDED,
  SEE_SHOOT_DETAILS,
} from "../../utils/groupedShootDisplay.mjs"

const occurrenceId = (shoot, index) => String(shoot?.shootId || shoot?.id || `occurrence-${index}`)
const occurrenceTitle = shoot => String(shoot?.sname || shoot?.seriesName || "Shoot").trim()
const factLabels = ["Type", "Format", "Classes", "Skill", "Equipment", "Start time", "End time"]

const listValue = value => Array.isArray(value)
  ? value.filter(item => typeof item === "string" && item.trim()).join(", ")
  : typeof value === "string" ? value.trim() : ""

const getFactValue = (shoot, label) => {
  const value = {
    Type: listValue(shoot?.shootType),
    Format: listValue(shoot?.shootFormat),
    Classes: listValue(shoot?.shootClass),
    Skill: listValue(shoot?.skillLevel),
    Equipment: listValue(shoot?.bowTypes),
    "Start time": shoot?.startTime,
    "End time": shoot?.endTime,
  }[label]
  return typeof value === "string" ? value.trim() : ""
}

const getAmenities = shoot => Array.isArray(shoot?.amenities)
  ? shoot.amenities.filter(item => typeof item === "string" && item.trim())
  : []

const ShootScheduleList = ({ schedule }) => {
  const entries = schedule.map((entry, index) => ({ entry, formatted: formatScheduleEntry(entry), index }))
    .filter(({ formatted }) => formatted.label || formatted.date || formatted.time)
  if (!entries.length) return null
  return <ul className="shoot-schedule-list" aria-label="Shoot schedule">
    {entries.map(({ entry, formatted, index }) => (
      <li key={`${entry.date || "undated"}-${formatted.label}-${index}`}>
        {formatted.date && <time dateTime={entry.date}>{formatted.date}{formatted.label || formatted.time ? ": " : ""}</time>}
        {formatted.label && <span>{formatted.label}</span>}
        {formatted.time && <span>{formatted.label ? ` · ${formatted.time}` : formatted.time}</span>}
      </li>
    ))}
  </ul>
}

const getSanctioners = shoot => getShootSanctioningAssociations(shoot).map(association => {
  const displayName = association.acronym || (!association.unresolved ? association.assocName : "") || ""
  return {
    id: association.AssocID || association.acronym || "",
    acronym: displayName,
    label: displayName || "Sanctioning Association not resolved",
    rulebooks: normalizeAssociationRules(association),
  }
})

const getRulebookResources = shoot => {
  const resources = new Map()
  getSanctioners(shoot).forEach(association => association.rulebooks.forEach(rulebook => {
    const existing = resources.get(rulebook.url) || { url: rulebook.url, names: new Set(), associations: new Set() }
    if (rulebook.ruleName) existing.names.add(rulebook.ruleName)
    existing.associations.add(association.acronym || association.label)
    resources.set(rulebook.url, existing)
  }))
  return resources
}

const membershipRequirement = value => {
  if (value === true || /^(true|1|required)$/i.test(String(value ?? "").trim())) return "Required"
  if (value === false || /^(false|0|not required)$/i.test(String(value ?? "").trim())) return "No membership required"
  return typeof value === "string" ? value.trim() : ""
}

const contactText = value => typeof value === "string" ? value.trim() : ""

const getVenueAddress = location => [
  location?.address,
  [location?.city, location?.state].filter(Boolean).join(", "),
  location?.zip,
].filter(Boolean).join(", ")

const EntryFeeInformation = ({ pricing }) => {
  const fees = (pricing?.pricing || []).map(item => {
    const rates = (item.rates || []).map(rate => `${rate.label}: ${pricing.currency ? `${pricing.currency} ` : ""}${rate.value}`)
    return [item.tier, item.note, rates.join(" · ")].filter(Boolean).join(" — ")
  }).filter(Boolean)
  if (!pricing?.entryFee && !fees.length) return null
  return <div>
    {pricing.entryFee && <p><strong>Entry fee:</strong> {pricing.entryFee}</p>}
    {fees.map((fee, index) => <p key={`${fee}-${index}`}>{fee}</p>)}
  </div>
}

const GeneralVenueInformation = ({ address, phone, email, membership, membershipUrl, amenities }) => (
  <>
    {address && <p><strong>Venue address:</strong> {address}</p>}
    {(phone || email) && <div>
      <strong>General contact</strong>
      {phone && <p>Phone: <a href={`tel:${phone}`}>{phone}</a></p>}
      {email && <p>Email: <a href={`mailto:${email}`}>{email}</a></p>}
    </div>}
    {(membership || membershipUrl) && <p>
      {membership && <><strong>Venue membership information:</strong> {membership}</>}
      {membershipUrl && <> <a href={membershipUrl} target="_blank" rel="noopener noreferrer">Membership information</a></>}
    </p>}
    {amenities.length > 0 && <p><strong>Permanent Venue amenities:</strong> {amenities.join(", ")}</p>}
  </>
)

const GroupedShootAccordionDetails = ({ shoots = [], canonicalShoots = [], variant, onSelectShoot }) => {
  const occurrences = [...shoots].sort((a, b) => compareShootDates(a.date, b.date))
  const canonical = canonicalShoots.length ? canonicalShoots : occurrences
  const isSingleCanonicalShoot = hasSingleCanonicalShoot(canonical)
  const first = canonical[0] || occurrences[0]
  const [openDetailsState, setOpenDetailsState] = React.useState({ signature: "", id: null })
  const [showAllState, setShowAllState] = React.useState({ signature: "", expanded: false })
  const idPrefix = `grouped-shoot-${React.useId().replace(/:/g, "")}`
  const isExplicitGroup = Boolean(getShootGroupId(first))
  const groupType = String(first.group?.groupType || "").toLowerCase()
  const isLeagueGroup = ["league", "assocleague", "localleague"].includes(groupType) ||
    first.isLeague === true || first.isLeague === "true"
  const groupLabel = isLeagueGroup ? "League" : variant === "destination" ? "Destination group" : "Series"
  const sharedDescription = getAboutDescription(canonical, { isExplicitGroup })
  const scheduleSummary = getSharedShootSchedule(canonical)
  const hasVaryingSchedule = scheduleSummary.status === "varies"
  const sharedSchedule = scheduleSummary.status === "shared" ? scheduleSummary.schedule : []
  const summarizeAllShoots = getValue => {
    const value = summarizeGroupedValue(canonical, getValue)
    if (value === NOT_PROVIDED) return ""
    return value === SEE_SHOOT_DETAILS ? "Varies by Shoot" : value
  }
  const generalShootFacts = factLabels.map(label => [label, summarizeAllShoots(shoot => getFactValue(shoot, label))])
  const factValue = label => generalShootFacts.find(([fact]) => fact === label)?.[1] || ""
  const eventAmenityValues = summarizeAllShoots(shoot => getAmenities(shoot))
  const factSection = (title, labels) => {
    const facts = labels.map(label => [label, factValue(label)]).filter(([, value]) => value)
    if (!facts.length) return null
    return <section className="grouped-shoot-details__fact-section" key={title}>
      <h4>{title}</h4>
      <dl className="grouped-shoot-details__facts">
        {facts.map(([label, value]) => <React.Fragment key={label}><dt>{label}</dt><dd>{value}</dd></React.Fragment>)}
      </dl>
    </section>
  }
  const renderShootTimes = () => {
    const times = [factValue("Start time") && ["Start time", factValue("Start time")], factValue("End time") && ["End time", factValue("End time")]].filter(Boolean)
    if (!times.length && !sharedSchedule.length) return null
    return <section className="grouped-shoot-details__fact-section">
      <h4>Shoot Times</h4>
      {times.length > 0 && <dl className="grouped-shoot-details__facts">
        {times.map(([label, value]) => <React.Fragment key={label}><dt>{label}</dt><dd>{value}</dd></React.Fragment>)}
      </dl>}
      <ShootScheduleList schedule={sharedSchedule} />
    </section>
  }
  const renderGeneralInformation = () => (
    <>
      {(hasVaryingPricing || displayGroupFee?.entryFee || displayGroupFee?.pricing?.length > 0) && <section className="grouped-shoot-details__fact-section">
        <h4>Entry Fee</h4>
        {hasVaryingPricing
          ? <p>Varies by Shoot</p>
          : <EntryFeeInformation pricing={displayGroupFee} />}
      </section>}
      {factSection("Shoot Type", ["Type", "Format", "Classes", "Skill", "Equipment"])}
      {renderShootTimes()}
      {sharedVenue && <GeneralVenueInformation
        address={sharedVenueAddressIsDistinct ? sharedVenueAddress : ""}
        phone={sharedVenuePhone}
        email={sharedVenueEmail}
        membership={sharedVenueMembership}
        membershipUrl={sharedVenueMembershipUrl}
        amenities={sharedVenueAmenities}
      />}
    </>
  )
  const pricingSummary = getSharedShootPricing(canonical)
  const canonicalPricing = canonical.map(shoot => getShootPricingDisplay(shoot))
  const pricingIsShared = pricingSummary.status === "shared"
  const hasVaryingPricing = pricingSummary.status === "varies"
  const sharedPricing = pricingIsShared ? pricingSummary.pricing : null
  const canonicalOrganizers = canonical.map(shoot => getShootOrganizerReference(shoot))
  const sharedVenueId = canonicalOrganizers[0]?.type === "venue" &&
    canonicalOrganizers.every(organizer => organizer?.type === "venue" && organizer.id === canonicalOrganizers[0].id)
    ? canonicalOrganizers[0].id
    : ""
  const sharedVenueShoot = sharedVenueId
    ? canonical.find(shoot => String(shoot.venueId || shoot.venue?.venueId || shoot.venue?.id || "") === sharedVenueId)
    : null
  const sharedVenue = sharedVenueShoot?.venue || null
  const sharedVenueAddress = sharedVenue ? getVenueAddress(sharedVenue.location) : ""
  const sharedVenueContact = sharedVenue?.contact || {}
  const sharedVenuePhone = contactText(sharedVenueContact.phone)
  const sharedVenueEmail = contactText(sharedVenueContact.email)
  const sharedVenueMembership = membershipRequirement(sharedVenue?.isMembership)
  const sharedVenueMembershipUrl = safeExternalUrl(sharedVenueContact.membershipUrl)
  const sharedVenueAmenities = Array.isArray(sharedVenue?.amenities)
    ? sharedVenue.amenities.filter(item => typeof item === "string" && item.trim())
    : []
  const eventLocationKeys = canonical.map(shoot => {
    const location = resolveShootLocation(shoot).location || {}
    return getVenueAddress(location).toLowerCase().replace(/\s+/g, " ").trim()
  })
  const sharedVenueAddressIsDistinct = Boolean(sharedVenueAddress) &&
    eventLocationKeys.some(location => location !== sharedVenueAddress.toLowerCase().replace(/\s+/g, " ").trim())
  const displayGroupFee = pricingIsShared
    ? sharedPricing
    : hasVaryingPricing
      ? null
      : canonicalPricing[0] || { entryFee: "", currency: "", pricing: [] }
  const groupOwnerIds = canonical.map(shoot => String(
    shoot?.group?.ownerAssociationId || shoot?.shootGroup?.ownerAssociation?.AssocID || ""
  ).trim())
  const groupOwnerId = groupOwnerIds[0] && groupOwnerIds.every(id => id === groupOwnerIds[0])
    ? groupOwnerIds[0]
    : ""
  const groupOwner = groupOwnerId
    ? canonical.find(shoot => shoot?.shootGroup?.ownerAssociation?.AssocID === groupOwnerId)?.shootGroup?.ownerAssociation || null
    : null
  const groupOwnerName = [groupOwner?.assocName, groupOwner?.acronym && `(${groupOwner.acronym})`]
    .filter(Boolean)
    .join(" ")
  const groupOwnerHref = groupOwnerId
    ? getDirectoryRecordHref("/associations", "associationId", "association-", groupOwnerId)
    : null
  const sanctionerSignatures = canonical.map(shoot => getSanctioners(shoot)
    .map(association => association.id || association.acronym)
    .sort()
    .join("|"))
  const sanctionersAreCommon = Boolean(sanctionerSignatures[0]) && sanctionerSignatures.every(value => value === sanctionerSignatures[0])
  const commonSanctioners = sanctionersAreCommon ? getSanctioners(canonical[0]) : []
  const hasAnySanctioners = sanctionerSignatures.some(Boolean)
  const sanctionersVary = hasAnySanctioners && !sanctionersAreCommon
  const ruleResourcesByOccurrence = canonical.map(getRulebookResources)
  const { commonUrls: commonRuleUrls, resources: allRuleResources, labels: ruleLabels } =
    buildGroupedShootResources(ruleResourcesByOccurrence.map(resources => [...resources.values()]))
  const commonRules = [...commonRuleUrls].map(url => allRuleResources.get(url))
  const hasAnyRules = allRuleResources.size > 0
  const rulesVary = hasAnyRules && commonRules.length !== allRuleResources.size
  const distinctOccurrenceTitles = new Set(canonical.map(occurrenceTitle).filter(Boolean)).size > 1
  const occurrenceSignature = occurrences.map(occurrenceId).join("|")
  const showAllOccurrences = showAllState.signature === occurrenceSignature && showAllState.expanded
  const shownOccurrences = getInitialShootOccurrences(occurrences, showAllOccurrences)
  const openOccurrenceId = openDetailsState.signature === occurrenceSignature ? openDetailsState.id : null

  React.useEffect(() => {
    if (!occurrences.length || !first) return
    setShowAllState({ signature: occurrenceSignature, expanded: false })
    setOpenDetailsState({ signature: occurrenceSignature, id: null })
  }, [occurrenceSignature, occurrences.length, first])

  if (!occurrences.length || !first) return null

  const organizerHref = shoot => {
    const organizer = getShootOrganizerReference(shoot)
    if (organizer?.type === "venue") {
      return getDirectoryRecordHref("/venues", "venueId", "venue-", organizer.id)
    }
    if (organizer?.type === "association") {
      return getDirectoryRecordHref("/associations", "associationId", "association-", organizer.id)
    }
    return null
  }
  const ruleResourceLabel = resource => {
    const associations = [...resource.associations].sort()
    const ruleName = ruleLabels.get(resource.url)
    return associations.length ? `${associations.join(", ")} · ${ruleName}` : ruleName
  }
  const ruleResourceAccessibleName = resource => {
    const associations = [...resource.associations].sort().join(", ") || "Association"
    const names = [...resource.names].sort()
    if (names.length === 1 && /^official rules$/i.test(names[0])) return `${associations} official rules`
    return `${associations} official rules${names.length ? `: ${names.join(", ")}` : ""}`
  }
  const renderRuleLinks = (resources, className = "") => resources.length > 0 && (
    <div className={`grouped-shoot-details__resource-links ${className}`.trim()}>
      {resources.map(resource => (
        <a
          key={resource.url}
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ruleResourceAccessibleName(resource)}
        >
          {ruleResourceLabel(resource)} <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  )

  const commonRuleFallback = commonSanctioners.length && !hasAnyRules
    ? <span>{commonSanctioners.every(item => item.acronym)
      ? `${commonSanctioners.map(item => item.acronym).join(", ")} · Official rules unavailable`
      : "Sanctioning Association not resolved"}</span>
    : hasAnyRules || sanctionersVary
      ? <span>{SEE_SHOOT_DETAILS}</span>
      : null

  const renderOccurrenceDetails = (shoot, index) => {
    const shootId = occurrenceId(shoot, index)
    const detailId = `${idPrefix}-occurrence-${encodeURIComponent(shootId)}`
    const organizer = getShootOrganizerReference(shoot)
    const resolved = resolveShootLocation(shoot)
    const location = resolved.location || {}
    const cityState = [location.city, location.state]
      .filter(value => typeof value === "string" && value.trim())
      .join(", ")
    const addressText = [location.address, cityState, location.zip]
      .filter(value => typeof value === "string" && value.trim())
      .join(", ")
    const locationName = typeof location.name === "string" ? location.name.trim() : ""
    const displayLocationName = locationName
    const locationNote = getLocationProvenanceLabel(resolved.provenance)
    const eventTitle = occurrenceTitle(shoot)
    const registrationUrl = safeExternalUrl(shoot.registrationUrl || shoot.registerUrl)
    const entryFee = getShootPricingDisplay(shoot)
    const occurrenceSchedule = hasVaryingSchedule ? getShootSchedule(shoot) : []
    const showOccurrenceFee = hasVaryingPricing
    const hasMapLocation = hasValidLocationCoordinates(location)
    const hasLocationInformation = Boolean(addressText || displayLocationName || hasMapLocation)
    const canonicalIndex = canonical.indexOf(shoot)
    const occurrenceDescriptionText = getOccurrenceDescription(shoot, sharedDescription, {
      records: canonical,
      index: canonicalIndex >= 0 ? canonicalIndex : index,
      isExplicitGroup,
    })
    const occurrenceOrganizerName = organizer ? getShootOrganizerLabel(shoot) : ""
    const occurrenceSanctioners = sanctionersAreCommon ? [] : getSanctioners(shoot)
    const occurrenceRules = [...getRulebookResources(shoot).values()]
      .filter(resource => !commonRuleUrls.has(resource.url))
    const occurrenceFacts = generalShootFacts
      .filter(([, value]) => value === "Varies by Shoot")
      .map(([label]) => [label, getFactValue(shoot, label)])
      .filter(([, value]) => value)
    const occurrenceAmenities = eventAmenityValues === "Varies by Shoot" ? getAmenities(shoot).join(", ") : ""
    const hostHref = organizerHref(shoot)

    return (
      <div className="shoot-occurrence-detail-panel" key={shootId}>
        {showOccurrenceFee && <EntryFeeInformation pricing={entryFee} id={`${detailId}-entry-fee`} />}

        <div className="shoot-occurrence-detail-panel__columns">
          {hasLocationInformation && <section className="shoot-occurrence-detail-panel__location" aria-labelledby={`${detailId}-location-heading`}>
            <h4 id={`${detailId}-location-heading`}>Location</h4>
            {occurrenceOrganizerName && <p className="shoot-occurrence-detail-panel__location-name">
              <strong>Organizer:</strong>{" "}
              {hostHref
                ? <Link to={hostHref} aria-label={`Shoot host: ${occurrenceOrganizerName}`}>{occurrenceOrganizerName}</Link>
                : occurrenceOrganizerName}
            </p>}
            {displayLocationName && displayLocationName !== occurrenceOrganizerName && (
              <p className="shoot-occurrence-detail-panel__site-name"><strong>Event site:</strong> {displayLocationName}</p>
            )}
            {addressText && <address>{addressText}</address>}
            {locationNote && <p className="shoot-schedule-table__provenance">{locationNote}</p>}
            {hasMapLocation && (
              <div className="shoot-occurrence-detail-panel__actions">
                <button
                  className="shoot-occurrence-detail-panel__map-action"
                  type="button"
                  onClick={() => onSelectShoot?.(shoot)}
                  aria-label={`Map | Directions for ${eventTitle}; select its map marker`}
                >
                  Map <span aria-hidden="true">|</span> Directions
                </button>
              </div>
            )}
          </section>}
          {(occurrenceDescriptionText || registrationUrl) && <section className="shoot-occurrence-detail-panel__contact" aria-labelledby={registrationUrl ? `${detailId}-contact-heading` : undefined} aria-label={!registrationUrl ? "Shoot description" : undefined}>
            {occurrenceDescriptionText && <p><strong>Shoot Description:</strong> {occurrenceDescriptionText}</p>}
            {registrationUrl && <h4 id={`${detailId}-contact-heading`}>Registration</h4>}
            {registrationUrl && (
              <div className="shoot-occurrence-detail-panel__actions">
                <a className="shoot-occurrence-detail-panel__primary-action" href={registrationUrl} target="_blank" rel="noopener noreferrer" aria-label={`Registration for ${eventTitle}`}>
                  Registration <span aria-hidden="true">↗</span>
                </a>
              </div>
            )}
          </section>}
        </div>

        {occurrenceSchedule.length > 0 && <>
          <hr className="mt-3 mb-3" />
          <section className="shoot-occurrence-detail-panel__schedule" aria-labelledby={`${detailId}-schedule-heading`}>
            <h4 id={`${detailId}-schedule-heading`}>Shoot Times</h4>
            <ShootScheduleList schedule={occurrenceSchedule} />
          </section>
        </>}

        <>
          <hr className="mt-3 mb-3" />
          <section className="shoot-occurrence-detail-panel__additional" aria-labelledby={`${detailId}-additional-heading`}>
            <h4 id={`${detailId}-additional-heading`}>Shoot-specific notes and resources</h4>
            <div className="shoot-occurrence-detail-panel__additional-columns">
              <div>
                {occurrenceFacts.length > 0 && <dl className="grouped-shoot-details__facts">
                  {occurrenceFacts.map(([label, value]) => <React.Fragment key={label}><dt>{label}</dt><dd>{value}</dd></React.Fragment>)}
                </dl>}
                {occurrenceAmenities && <p><strong>Event amenities:</strong> {occurrenceAmenities}</p>}
              </div>
              <div>
                {sanctionersVary && occurrenceSanctioners.length > 0 && (
                  <p><span className="visually-hidden">Sanctioning Associations: </span>{occurrenceSanctioners.map(item => item.acronym || item.label).join(", ")}</p>
                )}
                {sanctionersVary && !occurrenceSanctioners.length && <p>Sanctioning Association not listed</p>}
                {renderRuleLinks(occurrenceRules, "shoot-occurrence-detail-panel__resource-links")}
                {sanctionersVary && occurrenceSanctioners.some(item => !item.rulebooks.length) && (
                  <p>{occurrenceSanctioners.filter(item => !item.rulebooks.length).map(item =>
                    item.acronym ? `${item.acronym} · Official rules unavailable` : item.label
                  ).join("; ")}</p>
                )}
                {rulesVary && !occurrenceRules.length && <p>{SEE_SHOOT_DETAILS}</p>}
              </div>
            </div>
          </section>
        </>
      </div>
    )
  }

  return (
    <div className="grouped-shoot-details">
      {isSingleCanonicalShoot ? (
        <div className="grouped-shoot-details__overview grouped-shoot-details__single-overview">
          <section className="grouped-shoot-details__overview-column grouped-shoot-details__about" aria-labelledby={`${idPrefix}-description-heading`}>
            <h3 id={`${idPrefix}-description-heading`}>About the event</h3>
            {sharedDescription.split("\n\n").filter(description => description && description !== NOT_PROVIDED).map((description, index) => <p key={index}>{description}</p>)}
            {eventAmenityValues && <section className="grouped-shoot-details__event-amenities" aria-labelledby={`${idPrefix}-event-amenities-heading`}>
              <h4 id={`${idPrefix}-event-amenities-heading`}>Event Amenities</h4>
              <p>{eventAmenityValues}</p>
            </section>}
            {isExplicitGroup && groupOwnerName && (
              <p className="grouped-shoot-details__series-affiliation">
                {groupOwnerHref ? <Link to={groupOwnerHref} aria-label={`About ${groupOwnerName}`}>{groupOwnerName}</Link> : groupOwnerName}
              </p>
            )}
          </section>
          <section className="grouped-shoot-details__overview-column grouped-shoot-details__information" aria-labelledby={`${idPrefix}-general-information-heading`}>
            <h3 id={`${idPrefix}-general-information-heading`}>General Information</h3>
            {renderGeneralInformation()}
          </section>
        </div>
      ) : (
        <div className="grouped-shoot-details__overview grouped-shoot-details__group-overview">
          <section className="grouped-shoot-details__overview-column grouped-shoot-details__about" aria-labelledby={`${idPrefix}-description-heading`}>
            <h3 id={`${idPrefix}-description-heading`}>About</h3>
            {sharedDescription.split("\n\n").filter(description => description && description !== NOT_PROVIDED).map((description, index) => <p key={index}>{description}</p>)}
            {eventAmenityValues && <section className="grouped-shoot-details__event-amenities" aria-labelledby={`${idPrefix}-event-amenities-heading`}>
              <h4 id={`${idPrefix}-event-amenities-heading`}>Event Amenities</h4>
              <p>{eventAmenityValues}</p>
            </section>}
            {isExplicitGroup && groupOwnerName && (
              <p className="grouped-shoot-details__series-affiliation">
                {groupOwnerHref ? <Link to={groupOwnerHref} aria-label={`About ${groupOwnerName}`}>{groupOwnerName}</Link> : groupOwnerName}
              </p>
            )}
          </section>
          <section className="grouped-shoot-details__overview-column grouped-shoot-details__information" aria-labelledby={`${idPrefix}-general-information-heading`}>
            <h3 id={`${idPrefix}-general-information-heading`}>General Information</h3>
            {renderGeneralInformation()}
          </section>
        </div>
      )}

      <section className="grouped-shoot-details__shared-resources" aria-labelledby={`${idPrefix}-resources-heading`}>
        <h3 id={`${idPrefix}-resources-heading`}>Rules &amp; resources</h3>
        <div className="grouped-shoot-details__resource-content">
          {renderRuleLinks(commonRules)}
          {!commonRules.length && commonRuleFallback && <p className="grouped-shoot-details__resource-fallback">{commonRuleFallback}</p>}
          {rulesVary && commonRules.length > 0 && <p className="grouped-shoot-details__resource-note">{SEE_SHOOT_DETAILS}</p>}
          {isExplicitGroup && commonRules.length > 0 && <p className="grouped-shoot-details__resource-note">Applies to all listed dates unless noted below.</p>}
        </div>
      </section>

      {isExplicitGroup && !isSingleCanonicalShoot ? (
        <section className="grouped-shoot-details__schedule" aria-labelledby={`${idPrefix}-schedule-heading`}>
          <h3 id={`${idPrefix}-schedule-heading`}>Shoot Details</h3>
          <p className="grouped-shoot-details__schedule-summary" role="status" aria-live="polite" aria-atomic="true">
            Showing {shownOccurrences.length} of {occurrences.length} matching Shoots · {canonical.length} total in this {groupLabel}.
          </p>
          <table className="shoot-schedule-table">
            <caption className="visually-hidden">Dates, event locations, and details for each Shoot in this {groupLabel}</caption>
            <colgroup>
              <col className="shoot-schedule-table__date-column" />
              <col className="shoot-schedule-table__location-column" />
              <col className="shoot-schedule-table__actions-column" />
            </colgroup>
            <thead>
              <tr><th scope="col">Date</th><th scope="col">Event location</th><th scope="col">Actions</th></tr>
            </thead>
            <tbody id={`${idPrefix}-schedule-body`}>
              {shownOccurrences.map(shoot => {
                const index = occurrences.indexOf(shoot)
                const shootId = occurrenceId(shoot, index)
                const detailId = `${idPrefix}-occurrence-${encodeURIComponent(shootId)}`
                const isExpanded = openOccurrenceId === shootId
                const location = resolveShootLocation(shoot).location || {}
                const cityState = [location.city, location.state]
                  .filter(value => typeof value === "string" && value.trim())
                  .join(", ")
                const locationName = typeof location.name === "string" ? location.name.trim() : ""
                const organizer = getShootOrganizerReference(shoot)
                const displayLocationName = locationName
                const locationText = [displayLocationName, cityState].filter(Boolean).join(" · ")
                const eventTitle = occurrenceTitle(shoot)

                return (
                  <React.Fragment key={shootId}>
                    <tr className={`shoot-schedule-table__occurrence-row${isExpanded ? " is-expanded" : ""}`}>
                      <td><strong className="shoot-schedule-table__date">{formatDateShort(shoot.date, shoot.endDate)}</strong></td>
                      <td>
                        {distinctOccurrenceTitles && <strong className="shoot-schedule-table__event-title">{eventTitle}</strong>}
                        {locationText && <span className="shoot-schedule-table__location-name">{locationText}</span>}
                      </td>
                      <td>
                        <button
                          className="shoot-schedule-table__details-toggle"
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={detailId}
                          id={`${detailId}-toggle`}
                          aria-label={`${isExpanded ? "Hide" : "Show"} details for ${eventTitle}`}
                          onClick={() => setOpenDetailsState(current => ({
                            signature: occurrenceSignature,
                            id: current.signature === occurrenceSignature && current.id === shootId ? null : shootId,
                          }))}
                        >
                          Details <i className={`bi ${isExpanded ? "bi-chevron-up" : "bi-chevron-down"}`} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                    <tr className="shoot-schedule-table__details-row" aria-labelledby={`${detailId}-toggle`} hidden={!isExpanded}>
                      <td id={detailId} colSpan={3}>{renderOccurrenceDetails(shoot, index)}</td>
                    </tr>
                  </React.Fragment>
                )
              })}
            </tbody>
          </table>
          {occurrences.length > GROUPED_SHOOT_INITIAL_LIMIT && (
            <button
              className="shoot-schedule-table__show-more"
              type="button"
              aria-expanded={showAllOccurrences}
              aria-controls={`${idPrefix}-schedule-body`}
              aria-label={showAllOccurrences
                ? `Show fewer shoots in this ${groupLabel}`
                : `Show all ${occurrences.length} shoots in this ${groupLabel}`}
              onClick={() => {
                const willExpand = !showAllOccurrences
                setShowAllState({ signature: occurrenceSignature, expanded: willExpand })
                if (!willExpand) {
                  const firstVisibleIds = new Set(occurrences
                    .slice(0, GROUPED_SHOOT_INITIAL_LIMIT)
                    .map((shoot, index) => occurrenceId(shoot, index)))
                  if (openOccurrenceId && !firstVisibleIds.has(openOccurrenceId)) {
                    setOpenDetailsState({ signature: occurrenceSignature, id: null })
                  }
                }
              }}
            >
              {showAllOccurrences ? "Show fewer shoots" : `Show all ${occurrences.length} shoots`}
            </button>
          )}
        </section>
      ) : (
        <section className="grouped-shoot-details__single-shoot" aria-labelledby={`${idPrefix}-single-heading`}>
          <h3 id={`${idPrefix}-single-heading`}>Shoot details</h3>
          {renderOccurrenceDetails(occurrences[0], 0, isSingleCanonicalShoot)}
        </section>
      )}
    </div>
  )
}

export default GroupedShootAccordionDetails
