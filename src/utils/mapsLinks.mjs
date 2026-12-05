/** Build the same Google Maps search/directions URL used by Venue Spotlight. */
export function getGoogleMapsSearchUrl(location = {}) {
  const query = location.lat != null && location.lng != null
    ? `${location.lat},${location.lng}`
    : [location.address, location.city, location.state, location.zip]
      .filter(value => typeof value === "string" && value.trim())
      .join(", ")

  return query
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
    : null
}
