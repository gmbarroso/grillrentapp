import { describe, expect, it } from "vitest"
import { getApplicablePlans, isPlanAvailable, isPlanSelectable, parseUnitCount, PLANS } from "./signupData"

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
