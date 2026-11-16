export type WhatsappHealth = "loading" | "connected" | "disconnected" | "unconfigured" | "warning" | "unavailable"

interface SettingsSnapshot {
  status?: string
  noticeGroupJid?: string | null
}

export function getWhatsappHealth(
  settings: SettingsSnapshot,
  groups: { groupJid: string }[] | null,
): WhatsappHealth {
  if (settings.status === "disconnected") return "disconnected"
  if (settings.status !== "connected") return "unavailable"
  if (groups === null) return "warning"
  if (!settings.noticeGroupJid) return "unconfigured"
  return groups.some((group) => group.groupJid === settings.noticeGroupJid) ? "connected" : "warning"
}

export const whatsappHealthLabels: Record<WhatsappHealth, string> = {
  loading: "Verificando…",
  connected: "Conectado",
  disconnected: "Desconectado",
  unconfigured: "Configuração pendente",
  warning: "Atenção",
  unavailable: "Não foi possível verificar",
}
