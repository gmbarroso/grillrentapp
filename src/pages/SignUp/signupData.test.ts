import { describe, expect, it } from "vitest"
import { describePlanPrice, getPlanPricing, getRecommendedPlan, getSignupPlanSelection, getApplicablePlans, isPlanAvailable, isPlanSelectable, parseUnitCount, PLANS } from "./signupData"

const planIds = (count: number) => getApplicablePlans(count).map((plan) => plan.id)
const byId = (id: string) => PLANS.find((plan) => plan.id === id)!

describe("parseUnitCount", () => {
  it("accepts positive integers only", () => {
    expect(parseUnitCount("48")).toBe(48)
    expect(parseUnitCount(" 120 ")).toBe(120)
    expect(parseUnitCount("0")).toBeNull()
    expect(parseUnitCount("-3")).toBeNull()
    expect(parseUnitCount("4.5")).toBeNull()
    expect(parseUnitCount("")).toBeNull()
    expect(parseUnitCount("abc")).toBeNull()
  })
})

describe("getApplicablePlans", () => {
  it("offers the up-to-80 plans and Completo for small condominiums", () => {
    expect(planIds(1)).toEqual(["essencial-ate-80", "essencial-estoque-ate-80", "completo"])
    expect(planIds(80)).toEqual(["essencial-ate-80", "essencial-estoque-ate-80", "completo"])
  })

  it("offers Essencial R$ 189 and Completo from 81 units", () => {
    expect(planIds(81)).toEqual(["essencial-81-mais", "completo"])
  })
})

describe("plan availability", () => {
  it("only enables plans whose modules are released", () => {
    expect(isPlanAvailable(byId("essencial-ate-80"))).toBe(true)
    expect(isPlanAvailable(byId("essencial-estoque-ate-80"))).toBe(false)
    expect(isPlanAvailable(byId("completo"))).toBe(false)
  })

  it("invalidates the selection when the unit count changes the price tier", () => {
    expect(isPlanSelectable(byId("essencial-ate-80"), 50)).toBe(true)
    expect(isPlanSelectable(byId("essencial-ate-80"), 81)).toBe(false)
    expect(isPlanSelectable(byId("essencial-81-mais"), 80)).toBe(false)
  })
})


describe("billing prices", () => {
  it.each([
    ["essencial-ate-80", 94.05, 1128.6, 59.4],
    ["essencial-estoque-ate-80", 141.55, 1698.6, 89.4],
    ["essencial-81-mais", 179.55, 2154.6, 113.4],
    ["completo", 284.05, 3408.6, 179.4],
  ])("applies exactly 5 percent to the annual total for %s", (id, monthlyEquivalent, total, annualSavings) => {
    expect(getPlanPricing(byId(String(id)), "annual")).toEqual({ monthlyEquivalent, total, annualSavings })
  })

  it("keeps monthly billing unchanged and makes the annual commitment explicit", () => {
    const plan = byId("essencial-ate-80")
    expect(getPlanPricing(plan, "monthly").total).toBe(99)
    expect(describePlanPrice(plan, "annual")).toMatch(/1\.128,60.*ano.*94,05.*mês.*5%/)
  })
})

describe("landing plan recommendation and signup", () => {
  it("switches the recommended tier at 81 units and excludes unreleased plans", () => {
    expect(getRecommendedPlan(80)?.id).toBe("essencial-ate-80")
    expect(getRecommendedPlan(81)?.id).toBe("essencial-81-mais")
    expect(getRecommendedPlan(0)).toBeNull()
  })

  it("carries an eligible plan, unit count and annual cycle into signup", () => {
    expect(getSignupPlanSelection("?units=81&plan=essencial-81-mais&billing=annual")).toEqual({ unitCount: 81, planId: "essencial-81-mais", billingCycle: "annual" })
  })

  it("rejects invalid quantities, mismatched tiers and unavailable plans from URLs", () => {
    expect(getSignupPlanSelection("?units=0&plan=completo&billing=invalid")).toEqual({ unitCount: null, planId: null, billingCycle: "monthly" })
    expect(getSignupPlanSelection("?units=81&plan=essencial-ate-80").planId).toBeNull()
    expect(getSignupPlanSelection("?units=40&plan=completo").planId).toBeNull()
  })
})
