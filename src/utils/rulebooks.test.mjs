import assert from "node:assert/strict"
import test from "node:test"
import { findGeneralRulebook, normalizeAssociationRules, normalizeRulebooks } from "./rulebooks.mjs"

test("normalizes URL-string entries with an accessible generic label", () => {
  assert.deepEqual(normalizeRulebooks(["https://example.com/rules.pdf"]), [
    {
      url: "https://example.com/rules.pdf",
      ruleName: null,
      label: "View rulebook",
    },
  ])
})

test("preserves names on object entries and locates named general rules", () => {
  const entries = [
    { ruleName: "Bowhunter Rules", rulebookUrl: "https://example.com/bowhunter" },
    { ruleName: "General Rules", rulebookUrl: "https://example.com/general" },
  ]
  assert.equal(normalizeRulebooks(entries)[0].label, "Bowhunter Rules")
  assert.equal(findGeneralRulebook(entries).url, "https://example.com/general")
})

test("handles missing, empty, and malformed optional entries", () => {
  assert.deepEqual(normalizeRulebooks(undefined), [])
  assert.deepEqual(normalizeRulebooks([]), [])
  assert.deepEqual(normalizeRulebooks([null, {}, { ruleName: "Rules" }, ""]), [])
  assert.deepEqual(
    normalizeRulebooks([
      "javascript:alert(1)",
      "//example.com/rules",
      { ruleName: "Unsafe", rulebookUrl: "data:text/html,bad" },
      { ruleName: "Malformed", rulebookUrl: "not a url" },
    ]),
    []
  )
  assert.equal(findGeneralRulebook(undefined), null)
})

test("prefers a valid V2 rulesUrl over legacy rulebooks", () => {
  assert.deepEqual(normalizeAssociationRules({
    acronym: "NFAA",
    assocName: "National Field Archery Association",
    rulesUrl: "https://nfaa.example.org/rules",
    ruleBooks: ["https://nfaa.example.org/legacy.pdf"],
  }), [{
    url: "https://nfaa.example.org/rules",
    ruleName: "Official rules",
    label: "NFAA official rules",
    accessibleName: "NFAA official rules",
    isOfficialRules: true,
  }])
})

test("uses legacy rulebooks only when rulesUrl is absent", () => {
  assert.equal(
    normalizeAssociationRules({ acronym: "NFAA", ruleBooks: ["https://nfaa.example.org/legacy.pdf"] })[0].url,
    "https://nfaa.example.org/legacy.pdf"
  )
  assert.equal(
    normalizeAssociationRules({ rulesUrl: "", ruleBooks: ["https://nfaa.example.org/legacy.pdf"] })[0].url,
    "https://nfaa.example.org/legacy.pdf"
  )
  assert.equal(
    normalizeAssociationRules({
      rulesUrl: null,
      acronym: "NFAA",
      ruleBooks: [{ ruleName: "Indoor Rules", rulebookUrl: "https://nfaa.example.org/indoor.pdf" }],
    })[0].label,
    "Indoor Rules"
  )
})

test("does not fall back to legacy rulebooks when a supplied rulesUrl is unusable", () => {
  const legacy = ["https://nfaa.example.org/legacy.pdf"]
  assert.deepEqual(normalizeAssociationRules({ rulesUrl: "http://nfaa.example.org/rules", ruleBooks: legacy }), [])
  assert.deepEqual(normalizeAssociationRules({ rulesUrl: "not a URL", ruleBooks: legacy }), [])
})
