const rateFields = [
  ["1 day", "cost1Day"],
  ["2 days", "cost2Days"],
  ["3 days", "cost3Days"],
  ["4 days", "cost4Days"],
]

/** Preserve the supplied legacy entry-fee text and structured rate tiers for display. */
export function getShootPricingDisplay(shoot = {}) {
  const pricing = Array.isArray(shoot.pricing)
    ? shoot.pricing.filter(item => item && typeof item === "object").map((item, index) => ({
        key: `${item.tier || "rate"}-${index}`,
        tier: typeof item.tier === "string" ? item.tier.trim() : "",
        note: typeof item.note === "string" ? item.note.trim() : "",
        rates: rateFields
          .filter(([, field]) => Number.isFinite(item[field]))
          .map(([label, field]) => ({ label, value: item[field] })),
      }))
    : []

  return {
    entryFee: typeof shoot.entryFee === "string" ? shoot.entryFee.trim() : "",
    currency: typeof shoot.currency === "string" ? shoot.currency.trim() : "",
    pricing,
  }
}

/** Summarize fees only when all canonical occurrences supply the same fee. */
export function getSharedShootPricing(shoots = []) {
  const records = (Array.isArray(shoots) ? shoots : []).map(getShootPricingDisplay)
  const hasPricing = pricing => Boolean(pricing.entryFee || pricing.pricing.length)

  if (!records.length) return { status: "missing", pricing: null }
  if (records.length === 1) {
    return {
      status: hasPricing(records[0]) ? "shared" : "missing",
      pricing: records[0],
    }
  }
  if (!records.some(hasPricing)) return { status: "missing", pricing: records[0] }

  const signatures = records.map(pricing => JSON.stringify(pricing))
  const isShared = records.every(hasPricing) && signatures.every(signature => signature === signatures[0])

  return isShared
    ? { status: "shared", pricing: records[0] }
    : { status: "varies", pricing: null }
}
