import test from "node:test"
import assert from "node:assert/strict"
import { buildGroupedShootResources } from "./groupedShootResources.mjs"

const resource = (url, name, association) => ({
  url,
  names: new Set(name ? [name] : []),
  associations: new Set(association ? [association] : []),
})

test("deduplicates common URLs and keeps same-named resources distinguishable", () => {
  const sharedUrl = "https://rules.example.org/indoor.pdf"
  const resources = buildGroupedShootResources([
    [
      resource(sharedUrl, "Indoor Rules", "NFAA"),
      resource(sharedUrl, "Indoor Rules", "State Archery Association"),
      resource("https://rules.example.org/2027.pdf?edition=one", "Series Rules", "NFAA"),
      resource("https://rules.example.org/2027.pdf?edition=two", "Series Rules", "NFAA"),
    ],
    [
      resource(sharedUrl, "Indoor Rules", "NFAA"),
      resource("https://rules.example.org/2027.pdf?edition=one", "Series Rules", "NFAA"),
    ],
  ])

  assert.equal(resources.resources.size, 3)
  assert.deepEqual([...resources.commonUrls], [sharedUrl, "https://rules.example.org/2027.pdf?edition=one"])
  assert.deepEqual([...resources.resources.get(sharedUrl).associations].sort(), ["NFAA", "State Archery Association"])
  assert.equal(new Set(resources.labels.values()).size, resources.labels.size)
  assert.match(resources.labels.get(sharedUrl), /Indoor Rules/)
  assert.notEqual(
    resources.labels.get("https://rules.example.org/2027.pdf?edition=one"),
    resources.labels.get("https://rules.example.org/2027.pdf?edition=two")
  )
})

test("URL-only links receive a distinguishable source-derived label", () => {
  const { labels } = buildGroupedShootResources([
    [resource("https://rules.example.org/indoor.pdf", "", "NFAA")],
  ])

  assert.match(labels.get("https://rules.example.org/indoor.pdf"), /rules\.example\.org\/indoor\.pdf/)
})
