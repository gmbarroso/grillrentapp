export type DemoRole = "morador" | "admin" | "porteiro"

const ROLE_KEY = "grillrent:demo-role"
const LOGGED_OUT_KEY = "grillrent:demo-logged-out"

export const DEMO_ROLES: Record<DemoRole, { label: string; home: string }> = {
  morador: { label: "Morador", home: "/mybookeddates" },
  admin: { label: "Síndico", home: "/admin/resources" },
  porteiro: { label: "Porteiro", home: "/portaria" },
}

const isDemoRole = (value: string | null): value is DemoRole => value !== null && value in DEMO_ROLES

export const readDemoRole = (): DemoRole | null => {
  const stored = window.sessionStorage.getItem(ROLE_KEY)
  return isDemoRole(stored) ? stored : null
}

export const setDemoRole = (role: DemoRole) => {
  window.sessionStorage.setItem(ROLE_KEY, role)
  window.sessionStorage.removeItem(LOGGED_OUT_KEY)
}

export const isDemoLoggedOut = () => window.sessionStorage.getItem(LOGGED_OUT_KEY) === "true"

export const setDemoLoggedOut = (loggedOut: boolean) => {
  if (loggedOut) window.sessionStorage.setItem(LOGGED_OUT_KEY, "true")
  else window.sessionStorage.removeItem(LOGGED_OUT_KEY)
}

export const switchDemoRole = (role: DemoRole) => {
  setDemoRole(role)
  window.location.assign(DEMO_ROLES[role].home)
}

/** Reads `?demo=morador|admin|porteiro` (or `?demo=off`) and returns the active demo role. */
export const resolveDemoModeFromUrl = (): DemoRole | null => {
  const url = new URL(window.location.href)
  const requested = url.searchParams.get("demo")
  if (requested !== null) {
    if (requested === "off") {
      window.sessionStorage.removeItem(ROLE_KEY)
      window.sessionStorage.removeItem(LOGGED_OUT_KEY)
    } else if (isDemoRole(requested)) {
      setDemoRole(requested)
    }
    url.searchParams.delete("demo")
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`)
  }
  return readDemoRole()
}
