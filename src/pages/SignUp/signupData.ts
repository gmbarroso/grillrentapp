export type Step = 1 | 2 | 3 | 4 | 5

export const STEPS = [
  { label: "Condomínio", description: "Nome e código de acesso" },
  { label: "Administrador", description: "Quem cuida da gestão" },
  { label: "Plano", description: "Assinatura mensal" },
  { label: "Revisão", description: "Confira e confirme" },
] as const

export const PLANS = [
  {
    id: "essencial",
    name: "Essencial",
    price: "89",
    description: "Para organizar a rotina",
    units: "Até 50 unidades",
    features: ["Avisos e comunicados", "Reservas de espaços", "Gestão de moradores"],
  },
  {
    id: "gestao",
    name: "Gestão",
    price: "149",
    description: "Mais controle para crescer",
    units: "Até 150 unidades",
    features: ["Tudo do Essencial", "Comunicação por WhatsApp", "Relatórios administrativos"],
    recommended: true,
  },
  {
    id: "completo",
    name: "Completo",
    price: "249",
    description: "Para toda a operação",
    units: "Unidades ilimitadas",
    features: ["Tudo do Gestão", "Suporte prioritário", "Configurações avançadas"],
  },
] as const

export type Plan = (typeof PLANS)[number]

export const PASSWORD_POLICY_HINT = "Use 8+ caracteres, com 1 letra maiúscula, 1 número e 1 caractere especial."
