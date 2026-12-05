import assert from "node:assert/strict"
import test from "node:test"
import { getSharedShootPricing, getShootPricingDisplay } from "./shootPricing.mjs"

test("preserves legacy fee text and structured adult/youth and per-day prices", () => {
  assert.deepEqual(getShootPricingDisplay({
    entryFee: "Adult and youth rates available",
    currency: "USD",
    pricing: [
      { tier: "Adult", note: "Member", cost1Day: 25, cost2Days: 40 },
      { tier: "Youth", note: "Nonmember", cost1Day: 15, cost2Days: 28 },
    ],
  }), {
    entryFee: "Adult and youth rates available",
    currency: "USD",
    pricing: [
      { key: "Adult-0", tier: "Adult", note: "Member", rates: [{ label: "1 day", value: 25 }, { label: "2 days", value: 40 }] },
      { key: "Youth-1", tier: "Youth", note: "Nonmember", rates: [{ label: "1 day", value: 15 }, { label: "2 days", value: 28 }] },
    ],
  })
})

test("preserves a zero price and does not invent a free price when missing", () => {
  assert.deepEqual(getShootPricingDisplay({ pricing: [{ tier: "Member", cost1Day: 0 }] }).pricing[0].rates, [
    { label: "1 day", value: 0 },
  ])
  assert.deepEqual(getShootPricingDisplay({}), { entryFee: "", currency: "", pricing: [] })
})

test("does not extract late-registration surcharges from narrative descriptions", () => {
  assert.deepEqual(getShootPricingDisplay({
    description: "Late registrations incur a $25 surcharge.",
  }), { entryFee: "", currency: "", pricing: [] })
})

test("shares a fee only when every canonical Shoot supplies the same fee", () => {
  assert.equal(getSharedShootPricing([{ entryFee: "$20" }, { entryFee: "$20" }]).status, "shared")
  assert.equal(getSharedShootPricing([{ entryFee: "$20" }, { entryFee: "$25" }]).status, "varies")
  assert.equal(getSharedShootPricing([{ entryFee: "$20" }, {}]).status, "varies")
  assert.equal(getSharedShootPricing([{}, {}]).status, "missing")
  assert.equal(getSharedShootPricing([{ entryFee: "$20" }]).status, "shared")
  assert.equal(getSharedShootPricing([{}]).status, "missing")
})
