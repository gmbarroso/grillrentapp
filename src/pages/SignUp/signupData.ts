export type Step = 1 | 2 | 3 | 4 | 5

export const STEPS = [
  { label: "Condomínio", description: "Nome, código e unidades" },
  { label: "Plano", description: "15 dias grátis" },
  { label: "Administrador", description: "Quem cuida da gestão" },
  { label: "Revisão", description: "Confira e confirme" },
] as const

export const TRIAL_DAYS = 15
export const MAX_UNIT_COUNT = 100000

export type PlanModule = "reservas" | "comunicacao" | "estoque" | "financeiro"

export const MODULE_LABELS: Record<PlanModule, string> = {
  reservas: "Reservas de áreas comuns",
  comunicacao: "Centralização da comunicação",
  estoque: "Controle de estoque",
  financeiro: "Gestão financeira",
}

// Módulos já entregues no app; planos que dependem de outros ficam visíveis, mas sem seleção.
export const AVAILABLE_MODULES: ReadonlySet<PlanModule> = new Set(["reservas", "comunicacao"])

export interface Plan {
  id: string
  name: string
  available?: boolean
  monthlyPrice: number
  minUnits: number
  maxUnits: number | null
  modules: PlanModule[]
}

export const PLANS: Plan[] = [
  { id: "essencial-ate-80", name: "Essencial", monthlyPrice: 99, minUnits: 1, maxUnits: 80, modules: ["reservas", "comunicacao"] },
  { id: "essencial-estoque-ate-80", name: "Essencial + Estoque", monthlyPrice: 149, minUnits: 1, maxUnits: 80, modules: ["reservas", "comunicacao", "estoque"] },
  { id: "completo-ate-80", name: "Completo", monthlyPrice: 199, minUnits: 1, maxUnits: 80, modules: ["reservas", "comunicacao", "estoque", "financeiro"] },
  { id: "essencial-81-160", name: "Essencial", monthlyPrice: 149, minUnits: 81, maxUnits: 160, modules: ["reservas", "comunicacao"] },
  { id: "essencial-estoque-81-160", name: "Essencial + Estoque", monthlyPrice: 199, minUnits: 81, maxUnits: 160, modules: ["reservas", "comunicacao", "estoque"] },
  { id: "completo-81-160", name: "Completo", monthlyPrice: 249, minUnits: 81, maxUnits: 160, modules: ["reservas", "comunicacao", "estoque", "financeiro"] },
  { id: "essencial-acima-160", name: "Essencial", monthlyPrice: 199, minUnits: 161, maxUnits: null, modules: ["reservas", "comunicacao"] },
  { id: "essencial-estoque-acima-160", name: "Essencial + Estoque", monthlyPrice: 249, minUnits: 161, maxUnits: null, modules: ["reservas", "comunicacao", "estoque"] },
  { id: "completo-acima-160", name: "Completo", monthlyPrice: 299, minUnits: 161, maxUnits: null, modules: ["reservas", "comunicacao", "estoque", "financeiro"] },
]

export const formatPlanUnitRange = (plan: Plan): string => {
  if (plan.maxUnits === null) return `Acima de ${plan.minUnits - 1} unidades`
  if (plan.minUnits === 1) return `Até ${plan.maxUnits} unidades`
  return `De ${plan.minUnits} a ${plan.maxUnits} unidades`
}

export const getApplicablePlans = (unitCount: number, plans: Plan[] = PLANS): Plan[] =>
  plans.filter((plan) => unitCount >= plan.minUnits && (plan.maxUnits === null || unitCount <= plan.maxUnits))

export const isPlanAvailable = (plan: Plan): boolean => plan.available ?? plan.modules.every((module) => AVAILABLE_MODULES.has(module))

export const isPlanSelectable = (plan: Plan, unitCount: number): boolean =>
  isPlanAvailable(plan) && unitCount >= plan.minUnits && (plan.maxUnits === null || unitCount <= plan.maxUnits)

export const parseUnitCount = (value: string): number | null => {
  const trimmed = value.trim()
  if (!/^\d+$/.test(trimmed)) return null
  const parsed = Number(trimmed)
  return parsed > 0 && parsed <= MAX_UNIT_COUNT ? parsed : null
}

export const formatUnitCount = (count: number): string => `${count.toLocaleString("pt-BR")} ${count === 1 ? "unidade" : "unidades"}`

export const formatPrice = (value: number): string => `R$ ${value.toLocaleString("pt-BR")}`

export const UNIT_COUNT_ERROR = "Informe a quantidade de unidades com um número inteiro maior que zero."

export const PASSWORD_POLICY_HINT = "Use 8+ caracteres, com 1 letra maiúscula, 1 número e 1 caractere especial."

export type BillingCycle = "monthly" | "annual"
export const ANNUAL_DISCOUNT_PERCENT = 5

export const getPlanPricing = (plan: Plan, cycle: BillingCycle) => {
  const fullYearCents = Math.round(plan.monthlyPrice * 100) * 12
  const annualCents = Math.round(fullYearCents * (100 - ANNUAL_DISCOUNT_PERCENT) / 100)
  return {
    monthlyEquivalent: cycle === "annual" ? annualCents / 1200 : plan.monthlyPrice,
    total: cycle === "annual" ? annualCents / 100 : plan.monthlyPrice,
    annualSavings: (fullYearCents - annualCents) / 100,
  }
}

export const formatMoney = (value: number): string => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

export const describePlanPrice = (plan: Plan, cycle: BillingCycle): string => {
  const price = getPlanPricing(plan, cycle)
  return cycle === "annual"
    ? `${formatMoney(price.total)}/ano · equivalente a ${formatMoney(price.monthlyEquivalent)}/mês · 5% de desconto`
    : `${formatMoney(price.total)}/mês`
}

export const getRecommendedPlan = (unitCount: number, plans: Plan[] = PLANS): Plan | null =>
  getApplicablePlans(unitCount, plans).filter(isPlanAvailable).sort((a, b) => a.monthlyPrice - b.monthlyPrice)[0] ?? null

export const getSignupPlanSelection = (search: string) => {
  const params = new URLSearchParams(search)
  const unitCount = parseUnitCount(params.get("units") ?? "")
  const requestedPlan = PLANS.find((plan) => plan.id === params.get("plan"))
  return {
    unitCount,
    planId: unitCount !== null && requestedPlan && isPlanSelectable(requestedPlan, unitCount) ? requestedPlan.id : null,
    billingCycle: params.get("billing") === "annual" ? "annual" as const : "monthly" as const,
  }
}
