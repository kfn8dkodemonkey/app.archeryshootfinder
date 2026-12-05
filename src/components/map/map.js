import * as React from "react"
import { useState, useMemo, useRef, useEffect } from "react"
import PropTypes from "prop-types"
import {
  GoogleMap,
  Marker,
  InfoWindow,
  useJsApiLoader,
} from "@react-google-maps/api"
import { Link } from "gatsby"
import { getDistance } from "../../utils/distance"
import {
  getLocationProvenanceLabel,
  hasValidLocationCoordinates,
  resolveShootLocation,
} from "../../utils/shootLocation.mjs"
import { formatShootDateRange } from "../../utils/shootDates.mjs"

const mapContainerStyle = {
  width: "100%",
  height: "100%",
}

const defaultCenter = {
  lat: 39.8283,
  lng: -98.5795, // Central US
}

const MapComponent = ({
  shoots,
  venues,
  userLocation,
  activeTab,
  selectedShoot,
  onClearSelection,
}) => {
  const [isOnline, setIsOnline] = useState(true)
  const [selectedItem, setSelectedItem] = useState(null)
  const [map, setMap] = useState(null)
  const [center, setCenter] = useState(defaultCenter)
  const infoWindowRef = useRef(null)
  const googleMapsApiKey = process.env.GATSBY_GOOGLE_MAPS_API_KEY
  const { isLoaded, loadError } = useJsApiLoader({ googleMapsApiKey })

  useEffect(() => {
    const updateOnlineStatus = () => setIsOnline(navigator.onLine)

    updateOnlineStatus()
    window.addEventListener("online", updateOnlineStatus)
    window.addEventListener("offline", updateOnlineStatus)

    return () => {
      window.removeEventListener("online", updateOnlineStatus)
      window.removeEventListener("offline", updateOnlineStatus)
    }
  }, [])

  useEffect(() => {
    if (userLocation && map) {
      map.panTo(userLocation)
      setCenter(userLocation)
    }
  }, [userLocation, map])

  useEffect(() => {
    if (selectedShoot && map) {
      // Find the location for this shoot
      const { location: loc } = resolveShootLocation(selectedShoot)
      if (loc) {
        const lat = parseFloat(loc.lat)
        const lng = parseFloat(loc.lng)
        if (hasValidLocationCoordinates(loc)) {
          map.panTo({ lat, lng })
          setSelectedItem(selectedShoot) // opens the InfoWindow
        }
      }
    }
  }, [selectedShoot, map])

  // EventLayout resolves locations too; keep marker creation on the same resolver.
  const enrichedShoots = shoots // Direct pass-through

  const markers = useMemo(() => {
    if (activeTab === "venue") {
      // Venue markers
      return venues
        .map(venue => {
          const location = venue.location
          if (!location) {
            console.warn(
              `Skipping marker for ${
                venue.vname || "Unknown venue"
              }: No location available`
            )
            return null
          }
          const lat = parseFloat(location.lat)
          const lng = parseFloat(location.lng)
          if (
            isNaN(lat) ||
            isNaN(lng) ||
            lat < -90 ||
            lat > 90 ||
            lng < -180 ||
            lng > 180
          ) {
            console.warn(
              `Skipping marker for ${
                venue.vname || "Unknown venue"
              }: Invalid coordinates (${location.lat}, ${location.lng})`
            )
            return null
          }
          const position = { lat, lng }
          return {
            position,
            venue, // Use 'venue' key for this type
            key: venue.venueId || venue.id || `${venue.vname}-${lat}-${lng}`,
          }
        })
        .filter(Boolean) // Remove null entries
    }

    // Existing shoot markers logic (for non-venue tabs)
    return enrichedShoots.map(shoot => {
      const resolved = resolveShootLocation(shoot)
      const location = resolved.location
      if (!location) return null

      const lat = parseFloat(location.lat)
      const lng = parseFloat(location.lng)
      if (!hasValidLocationCoordinates(location)) return null
      const position = { lat, lng }
      return {
        position,
        shoot: { ...shoot, effectiveLocation: location, locationProvenance: resolved.provenance },
        key: shoot.shootId || shoot.id || `${shoot.sname}-${lat}-${lng}`,
      }
    })
      .filter(Boolean)
  }, [enrichedShoots, venues, activeTab]) // Added venues to deps

  const handleMarkerClick = marker => {
    if (marker.shoot) {
      setSelectedItem(marker.shoot)
    } else if (marker.venue) {
      setSelectedItem(marker.venue)
    }
  }

  const handleMapClick = () => {
    setSelectedItem(null)
  }

  const formatDate = dateString => formatShootDateRange(dateString)

  // Custom SVG icon for markers
  const geoIcon = useMemo(
    () => ({
      url:
        "data:image/svg+xml;charset=UTF-8," +
        encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="25" height="25" fill="#dc3545" class="bi bi-geo-alt-fill" viewBox="0 0 16 16">
      <path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10m0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6"/>
    </svg>
  `),
    }),
    []
  )

  // Use the resolved shoot location or the venue's own location.
  const safeInfoPosition = useMemo(() => {
    if (!selectedItem) return null
    const loc = selectedItem.date
      ? resolveShootLocation(selectedItem).location
      : selectedItem.location
    if (!loc) return null
    const lat = parseFloat(loc.lat)
    const lng = parseFloat(loc.lng)
    if (!hasValidLocationCoordinates(loc)) return null
    return { lat, lng }
  }, [selectedItem])

  if (!googleMapsApiKey || loadError) {
    return (
      <div className="m-3">
        {isOnline ? (
          <div className="alert alert-danger" role="alert">
            Google Maps could not load. Check the local Google Maps API key and
            browser console for the Maps JavaScript API error.
          </div>
        ) : (
          <OfflineMapNotice />
        )}
      </div>
    )
  }

  if (!isLoaded) {
    return (
      <div className="position-relative" style={mapContainerStyle}>
        <div className="d-flex align-items-center justify-content-center h-100">
          {isOnline ? "Loading map…" : <OfflineMapNotice />}
        </div>
      </div>
    )
  }

  return (
    <div className="position-relative" style={mapContainerStyle}>
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        center={center}
        zoom={5}
        onLoad={setMap}
        onClick={handleMapClick}
        options={{
          styles: [
            {
              featureType: "poi",
              elementType: "labels",
              stylers: [{ visibility: "off" }],
            },
          ],
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: true,
          mapTypeControlOptions: {
            style: window.google.maps.MapTypeControlStyle.DROPDOWN_MENU,
            position: window.google.maps.ControlPosition.TOP_RIGHT,
          },
        }}
      >
        {markers.map(marker => (
          <Marker
            key={marker.key}
            position={marker.position}
            onClick={() => handleMarkerClick(marker)}
            icon={geoIcon}
          />
        ))}

      {selectedItem && safeInfoPosition && (
        <InfoWindow
          position={safeInfoPosition}
          onCloseClick={() => {
            setSelectedItem(null)
            onClearSelection?.()
          }}
          ref={infoWindowRef}
        >
          {(() => {
            const isShoot = selectedItem.date // Simple check: shoots have 'date'
            const resolved = isShoot ? resolveShootLocation(selectedItem) : null
            const selectedLocation = isShoot ? resolved.location : selectedItem.location
            const locationAddress = [
              selectedLocation?.address,
              [selectedLocation?.city, selectedLocation?.state].filter(Boolean).join(", "),
              selectedLocation?.zip,
            ].filter(Boolean).join(", ")
            if (isShoot) {
              return (
                <div className="p-2">
                  <h6 className="mb-2">
                    {selectedItem.sname || selectedItem.seriesName || "Event"}
                  </h6>
                  <p className="mb-2 small">
                    <strong>Date:</strong> {formatDate(selectedItem.date)}
                  </p>
                  {locationAddress && <p className="mb-2 small"><strong>Location:</strong> {locationAddress}</p>}
                  {getLocationProvenanceLabel(resolved.provenance) && (
                    <p className="mb-2 small">
                      {getLocationProvenanceLabel(resolved.provenance)}
                    </p>
                  )}
                  {userLocation && selectedLocation && (
                    <p className="mb-2 small">
                      <strong>Distance:</strong>{" "}
                      {getDistance(userLocation, selectedLocation).toFixed(1)}{" "}
                      mi
                    </p>
                  )}
                  <div className="d-flex gap-2">
                    <a
                      href={`https://www.google.com/maps?q=${selectedLocation?.lat},${selectedLocation?.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-primary"
                    >
                      Directions
                    </a>
                    {selectedItem.venueId &&
                      (selectedItem.venue?.isClaimed === true ||
                        selectedItem.venue?.isClaimed === "true" ||
                        selectedItem.venue?.isClaimed === 1 ||
                        selectedItem.venue?.isClaimed === "1") && (
                        <Link
                          to={`/venues/${selectedItem.venueId}`}
                          className="btn btn-sm btn-primary"
                        >
                          View Details
                        </Link>
                      )}
                  </div>
                </div>
              )
            } else {
              // Venue
              return (
                <div className="p-2">
                  <h6 className="mb-2">{selectedItem.vname}</h6>
                  <p className="mb-2 small">
                    <strong>Type:</strong> {selectedItem.venueType || "Venue"}
                  </p>
                  {Array.isArray(selectedItem.hours) &&
                    selectedItem.hours.length > 0 && (
                    <p className="mb-2 small">
                      <strong>Hours:</strong>{" "}
                      {selectedItem.hours
                        .map(hours => {
                          const days = Array.isArray(hours.day)
                            ? hours.day.join(", ")
                            : "Hours"
                          const schedule = [hours.open, hours.close]
                            .filter(Boolean)
                            .join("–")
                          return schedule ? `${days}: ${schedule}` : ""
                        })
                        .filter(Boolean)
                        .join(" | ")}
                    </p>
                    )}

                  {selectedItem.contact?.phone && (
                    <p className="mb-2 small text-muted">
                      <strong>Contact:</strong> Phone: {selectedItem.contact.phone}
                    </p>
                  )}
                  {selectedItem.contact?.email && (
                    <p className="mb-2 small">
                      <strong>Email:</strong> {selectedItem.contact.email}
                    </p>
                  )}
                  {locationAddress && <p className="mb-2 small"><strong>Location:</strong> {locationAddress}</p>}
                  <div className="d-flex gap-2">
                    <a
                      href={`https://www.google.com/maps?q=${selectedLocation?.lat},${selectedLocation?.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline-primary"
                    >
                      Directions
                    </a>
                    {selectedItem.venueId &&
                      (selectedItem.isClaimed === true ||
                        selectedItem.isClaimed === "true" ||
                        selectedItem.isClaimed === 1 ||
                        selectedItem.isClaimed === "1") && (
                        <Link
                          to={`/venues/${selectedItem.venueId}`}
                          className="btn btn-sm btn-primary"
                        >
                          View Details
                        </Link>
                      )}
                  </div>
                </div>
              )
            }
          })()}
        </InfoWindow>
      )}
      </GoogleMap>
      {!isOnline && (
        <div className="position-absolute top-0 start-0 end-0 p-2">
          <OfflineMapNotice />
        </div>
      )}
    </div>
  )
}

const OfflineMapNotice = () => (
  <div className="alert alert-warning text-center py-2 mb-0" role="status">
    You’re offline. This map may be unavailable or out of date. Use the{" "}
    <Link to="/venues/">venue list</Link> for saved locations and contact
    details.
  </div>
)

MapComponent.propTypes = {
  shoots: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      shootId: PropTypes.string,
      sname: PropTypes.string,
      venueId: PropTypes.string, // For joining
      date: PropTypes.string.isRequired,
      shootFormat: PropTypes.array,
      shootType: PropTypes.array,
      isIndoor: PropTypes.bool,
      amenities: PropTypes.shape({
        petFriendly: PropTypes.bool,
        food: PropTypes.bool,
        wheelchairAccessible: PropTypes.bool,
        camping: PropTypes.bool,
      }),
      description: PropTypes.string,
      time: PropTypes.string,
    })
  ),
  venues: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      venueId: PropTypes.string,
      vname: PropTypes.string,
      location: PropTypes.shape({
        lat: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        lng: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        city: PropTypes.string,
        state: PropTypes.string,
        address: PropTypes.string,
        zip: PropTypes.string,
      }),
    })
  ).isRequired,
  userLocation: PropTypes.shape({
    lat: PropTypes.number,
    lng: PropTypes.number,
    activeTab: PropTypes.string,
  }),
  selectedShoot: PropTypes.object,
  onClearSelection: PropTypes.func,
}

export default MapComponent
