import assert from "node:assert/strict"
import test from "node:test"
import { safeExternalUrl } from "./safeExternalUrl.mjs"

test("accepts absolute HTTP and HTTPS URLs and normalizes them", () => {
  assert.equal(safeExternalUrl("https://example.org/path"), "https://example.org/path")
  assert.equal(safeExternalUrl("http://example.org/path"), "http://example.org/path")
})

test("rejects missing, relative, credentialed, and non-HTTP URLs", () => {
  for (const value of [null, "", "/relative", "javascript:alert(1)", "mailto:test@example.org", "https://user:pass@example.org"]) {
    assert.equal(safeExternalUrl(value), null)
  }
})
