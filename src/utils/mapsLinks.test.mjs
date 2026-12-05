import assert from "node:assert/strict"
import test from "node:test"
import { getGoogleMapsSearchUrl } from "./mapsLinks.mjs"

test("builds map directions from coordinates when both are available", () => {
  assert.equal(
    getGoogleMapsSearchUrl({ lat: 40.1, lng: -105.2, address: "ignored" }),
    "https://www.google.com/maps/search/?api=1&query=40.1%2C-105.2"
  )
})

test("falls back to an encoded address and omits a link without location", () => {
  assert.equal(
    getGoogleMapsSearchUrl({ address: "123 Main St", city: "Boulder", state: "CO" }),
    "https://www.google.com/maps/search/?api=1&query=123%20Main%20St%2C%20Boulder%2C%20CO"
  )
  assert.equal(getGoogleMapsSearchUrl({}), null)
})
