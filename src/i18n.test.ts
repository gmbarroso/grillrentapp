import { afterEach, describe, expect, it, vi } from "vitest"

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe("idioma padrão da interface", () => {
  it.each(["en-US", "es-ES"])("mantém português quando o navegador e a preferência antiga usam %s", async (language) => {
    vi.stubGlobal("navigator", { language, languages: [language] })
    vi.stubGlobal("localStorage", { getItem: () => language, setItem: vi.fn() })
    const { default: i18n } = await import("./i18n")

    expect(i18n.resolvedLanguage).toBe("pt")
    expect(i18n.t("Login.Apartment")).toBe("Apartamento")
    expect(i18n.t("Login.Password")).toBe("Senha")
    expect(i18n.t("NoticeForm.Cancel")).toBe("Cancelar")
    expect(i18n.t("Calendar.Reserved")).toBe("Reservado")
  })
})
