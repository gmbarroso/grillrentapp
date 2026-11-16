import { describe, expect, it } from "vitest"
import { getWhatsappHealth } from "./whatsapp-health"

describe("saúde da integração WhatsApp", () => {
  const settings = { status: "connected", noticeGroupJid: "grupo@g.us" }

  it("só mostra conectado após confirmar o grupo configurado", () => {
    expect(getWhatsappHealth(settings, [{ groupJid: "grupo@g.us" }])).toBe("connected")
  })

  it("avisa quando a consulta aos grupos falha, mesmo com conexão salva", () => {
    expect(getWhatsappHealth(settings, null)).toBe("warning")
  })

  it("avisa quando o grupo persistido não está mais disponível", () => {
    expect(getWhatsappHealth(settings, [])).toBe("warning")
    expect(getWhatsappHealth(settings, [{ groupJid: "outro@g.us" }])).toBe("warning")
  })

  it("distingue configuração pendente de integração pronta", () => {
    expect(getWhatsappHealth({ status: "connected" }, [])).toBe("unconfigured")
  })

  it("não confunde estado desconhecido com desconexão confirmada", () => {
    expect(getWhatsappHealth({ status: "disconnected" }, null)).toBe("disconnected")
    expect(getWhatsappHealth({}, null)).toBe("unavailable")
  })
})
