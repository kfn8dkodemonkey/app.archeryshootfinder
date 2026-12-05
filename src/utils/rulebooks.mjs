function safeRulebookUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null
  } catch {
    return null
  }
}

function safeOfficialRulesUrl(value) {
  if (typeof value !== "string" || !value.trim()) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null
  } catch {
    return null
  }
}

/** Normalize the V2 URL-string and named-object rulebook forms for display. */
export function normalizeRulebooks(entries) {
  if (!Array.isArray(entries)) return []

  return entries.flatMap(entry => {
    const isUrlString = typeof entry === "string"
    const url = safeRulebookUrl(isUrlString ? entry : entry?.rulebookUrl)
    if (!url) return []

    const ruleName = !isUrlString && typeof entry?.ruleName === "string"
      ? entry.ruleName.trim()
      : ""
    return [{ url, ruleName: ruleName || null, label: ruleName || "View rulebook" }]
  })
}

/** Prefer the canonical V2 Association rules page; use legacy books only if absent. */
export function normalizeAssociationRules(association = {}) {
  const hasRulesUrl = association.rulesUrl !== null && association.rulesUrl !== undefined && (
    typeof association.rulesUrl !== "string" || association.rulesUrl.trim().length > 0
  )
  if (hasRulesUrl) {
    const url = safeOfficialRulesUrl(association.rulesUrl)
    if (!url) return []

    const name = [association.acronym, association.assocName]
      .find(value => typeof value === "string" && value.trim())
      ?.trim() || "Association"
    return [{
      url,
      ruleName: "Official rules",
      label: `${name} official rules`,
      accessibleName: `${name} official rules`,
      isOfficialRules: true,
    }]
  }

  return normalizeRulebooks(association.ruleBooks)
}

/** Return a named general rulebook, or a URL-only fallback for legacy displays. */
export function findGeneralRulebook(entries) {
  const rulebooks = normalizeRulebooks(entries)
  return rulebooks.find(rulebook => /general/i.test(rulebook.ruleName || "")) ||
    rulebooks.find(rulebook => !rulebook.ruleName) ||
    null
}
