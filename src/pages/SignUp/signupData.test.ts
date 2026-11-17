import { describe, expect, it } from "vitest"
import { describePlanPrice, formatPlanUnitRange, getPlanPricing, getRecommendedPlan, getSignupPlanSelection, getApplicablePlans, isPlanAvailable, isPlanSelectable, parseUnitCount, PLANS } from "./signupData"

const byId = (id: string) => PLANS.find((plan) => plan.id === id)!

describe("parseUnitCount", () => {
  it("accepts positive integers only", () => {
    expect(parseUnitCount("48")).toBe(48)
    expect(parseUnitCount(" 120 ")).toBe(120)
    for (const value of ["0", "-3", "4.5", "", "abc", "100001"]) expect(parseUnitCount(value)).toBeNull()
  })
})

describe("plan tiers", () => {
  it.each([
    [1, [99, 149, 199]], [80, [99, 149, 199]],
    [81, [149, 199, 249]], [160, [149, 199, 249]],
    [161, [199, 249, 299]], [100000, [199, 249, 299]],
  ])("offers all three plans with the agreed prices for %i units", (count, prices) => {
    const plans = getApplicablePlans(count as number)
    expect(plans.map((plan) => plan.name)).toEqual(["Essencial", "Essencial + Estoque", "Completo"])
    expect(plans.map((plan) => plan.monthlyPrice)).toEqual(prices)
  })

  it("describes the exact bounds of each tier", () => {
    expect(formatPlanUnitRange(byId("essencial-ate-80"))).toBe("Até 80 unidades")
    expect(formatPlanUnitRange(byId("essencial-81-160"))).toBe("De 81 a 160 unidades")
    expect(formatPlanUnitRange(byId("essencial-acima-160"))).toBe("Acima de 160 unidades")
  })

  it("keeps unreleased modules visible but unavailable in every tier", () => {
    for (const count of [80, 81, 161]) {
      expect(getApplicablePlans(count).map(isPlanAvailable)).toEqual([true, false, false])
    }
  })

  it("invalidates a selected tier across both boundaries", () => {
    expect(isPlanSelectable(byId("essencial-ate-80"), 80)).toBe(true)
    expect(isPlanSelectable(byId("essencial-ate-80"), 81)).toBe(false)
    expect(isPlanSelectable(byId("essencial-81-160"), 80)).toBe(false)
    expect(isPlanSelectable(byId("essencial-81-160"), 160)).toBe(true)
    expect(isPlanSelectable(byId("essencial-81-160"), 161)).toBe(false)
    expect(isPlanSelectable(byId("essencial-acima-160"), 161)).toBe(true)
  })
})

describe("billing prices", () => {
  const annualByMonthlyPrice: Record<number, [number, number, number]> = {
    99: [94.05, 1128.6, 59.4],
    149: [141.55, 1698.6, 89.4],
    199: [189.05, 2268.6, 119.4],
    249: [236.55, 2838.6, 149.4],
    299: [284.05, 3408.6, 179.4],
  }

  it.each(PLANS)("applies exactly 5 percent to the annual total for $id", (plan) => {
    const [monthlyEquivalent, total, annualSavings] = annualByMonthlyPrice[plan.monthlyPrice]
    expect(getPlanPricing(plan, "annual")).toEqual({ monthlyEquivalent, total, annualSavings })
    expect(getPlanPricing(plan, "monthly").total).toBe(plan.monthlyPrice)
  })

  it("makes the annual commitment explicit", () => {
    expect(describePlanPrice(byId("essencial-ate-80"), "annual")).toMatch(/1\.128,60.*ano.*94,05.*mês.*5%/)
  })
})

describe("landing plan recommendation and signup", () => {
  it("recommends the cheapest available plan in each tier", () => {
    expect(getRecommendedPlan(80)?.id).toBe("essencial-ate-80")
    expect(getRecommendedPlan(81)?.id).toBe("essencial-81-160")
    expect(getRecommendedPlan(161)?.id).toBe("essencial-acima-160")
    expect(getRecommendedPlan(0)).toBeNull()
  })

  it.each([[81, "essencial-81-160"], [161, "essencial-acima-160"]])("carries the eligible plan and annual cycle for %i units into signup", (count, id) => {
    expect(getSignupPlanSelection(`?units=${count}&plan=${id}&billing=annual`)).toEqual({ unitCount: count, planId: id, billingCycle: "annual" })
  })

  it("rejects invalid quantities, mismatched tiers and unavailable plans from URLs", () => {
    expect(getSignupPlanSelection("?units=0&plan=completo-ate-80&billing=invalid")).toEqual({ unitCount: null, planId: null, billingCycle: "monthly" })
    expect(getSignupPlanSelection("?units=81&plan=essencial-ate-80").planId).toBeNull()
    expect(getSignupPlanSelection("?units=161&plan=essencial-81-160").planId).toBeNull()
    expect(getSignupPlanSelection("?units=40&plan=completo-ate-80").planId).toBeNull()
  })
})
