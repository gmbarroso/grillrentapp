import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { AUTH_UNAUTHORIZED_EVENT, clearRuntimeBearerToken, fetchWithAuthHandling, resetUnauthorizedSignal, setRuntimeBearerToken } from "./api"
import { clearStoredAccessToken, clearStoredAuthIdentityHint, persistAccessToken, persistAuthIdentityHint } from "./auth-storage"

describe("fetchWithAuthHandling runtime bearer fallback", () => {
  let fetchMock: ReturnType<typeof vi.fn>

  beforeEach(() => {
    clearRuntimeBearerToken()
    resetUnauthorizedSignal()
    clearStoredAccessToken()
    clearStoredAuthIdentityHint()
    fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      return new Response(JSON.stringify({ ok: true, headers: Object.fromEntries(new Headers(init?.headers).entries()) }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    })
    vi.stubGlobal("fetch", fetchMock)
  })

  afterEach(() => {
    clearRuntimeBearerToken()
    clearStoredAccessToken()
    clearStoredAuthIdentityHint()
    vi.unstubAllGlobals()
  })

  it("attaches runtime bearer token when request has no Authorization header", async () => {
    setRuntimeBearerToken("runtime-token")

    await fetchWithAuthHandling("https://example.com/protected")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("Authorization")).toBe("Bearer runtime-token")
  })

  it('rejects an already expired credential before making a protected request', async () => {
    const events = new EventTarget(), expired = vi.fn()
    events.addEventListener(AUTH_UNAUTHORIZED_EVENT, expired)
    vi.stubGlobal('window', events)
    setRuntimeBearerToken(`e30.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) - 60 }))}.test`)
    const response = await fetchWithAuthHandling('https://example.com/organizations/current')
    expect(response.status).toBe(401)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(expired).toHaveBeenCalledOnce()
  })

  it('signals forced login when the server rejects the current session', async () => {
    const events = new EventTarget(), expired = vi.fn()
    events.addEventListener(AUTH_UNAUTHORIZED_EVENT, expired)
    vi.stubGlobal('window', events)
    setRuntimeBearerToken('current-token')
    fetchMock.mockResolvedValueOnce(new Response('{}', { status: 401 }))
    await fetchWithAuthHandling('https://example.com/organizations/current')
    expect(expired).toHaveBeenCalledOnce()
  })

  it('does not terminate a new login because an old request returned 401 late', async () => {
    const events = new EventTarget(), expired = vi.fn()
    events.addEventListener(AUTH_UNAUTHORIZED_EVENT, expired)
    vi.stubGlobal('window', events)
    let resolve!: (response: Response) => void
    fetchMock.mockImplementationOnce(() => new Promise<Response>(r => { resolve = r }))
    setRuntimeBearerToken('old-token')
    const pending = fetchWithAuthHandling('https://example.com/organizations/current')
    setRuntimeBearerToken('fresh-token')
    resolve(new Response('{}', { status: 401 }))
    await pending
    expect(expired).not.toHaveBeenCalled()
  })

  it("does not override explicit Authorization header", async () => {
    setRuntimeBearerToken("runtime-token")

    await fetchWithAuthHandling("https://example.com/protected", {
      headers: { Authorization: "Bearer explicit-token" },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("Authorization")).toBe("Bearer explicit-token")
  })

  it("stops attaching Authorization after runtime token is cleared", async () => {
    setRuntimeBearerToken("runtime-token")
    clearRuntimeBearerToken()

    await fetchWithAuthHandling("https://example.com/protected")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("Authorization")).toBeNull()
  })

  it("attaches stored access token when runtime token is absent", async () => {
    persistAccessToken("persisted-token")

    await fetchWithAuthHandling("https://example.com/protected")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("Authorization")).toBe("Bearer persisted-token")
  })

  it("prefers runtime token over stored access token", async () => {
    persistAccessToken("persisted-token")
    setRuntimeBearerToken("runtime-token")

    await fetchWithAuthHandling("https://example.com/protected")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("Authorization")).toBe("Bearer runtime-token")
  })

  it("stops attaching Authorization after stored token is cleared", async () => {
    persistAccessToken("persisted-token")
    clearStoredAccessToken()

    await fetchWithAuthHandling("https://example.com/protected")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("Authorization")).toBeNull()
  })

  it("attaches apartment identity hints when available", async () => {
    persistAuthIdentityHint({ organizationSlug: "seuze", apartment: "1201", block: 1 })

    await fetchWithAuthHandling("https://example.com/protected")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("X-Organization-Slug-Hint")).toBe("seuze")
    expect(headers.get("X-User-Apartment-Hint")).toBe("1201")
    expect(headers.get("X-User-Block-Hint")).toBe("1")
  })

  it("does not attach identity hint headers when hint is absent", async () => {
    await fetchWithAuthHandling("https://example.com/protected")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("X-Organization-Slug-Hint")).toBeNull()
    expect(headers.get("X-User-Apartment-Hint")).toBeNull()
    expect(headers.get("X-User-Block-Hint")).toBeNull()
  })

  it("does not attach identity hint headers after hint is cleared", async () => {
    persistAuthIdentityHint({ organizationSlug: "seuze", apartment: "1201", block: 1 })
    clearStoredAuthIdentityHint()

    await fetchWithAuthHandling("https://example.com/protected")

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("X-Organization-Slug-Hint")).toBeNull()
    expect(headers.get("X-User-Apartment-Hint")).toBeNull()
    expect(headers.get("X-User-Block-Hint")).toBeNull()
  })

  it("does not override explicit identity hint headers provided in options", async () => {
    persistAuthIdentityHint({ organizationSlug: "seuze", apartment: "1201", block: 1 })

    await fetchWithAuthHandling("https://example.com/protected", {
      headers: {
        "X-Organization-Slug-Hint": "explicit-org",
        "X-User-Apartment-Hint": "explicit-apt",
        "X-User-Block-Hint": "explicit-block",
      },
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const init = fetchMock.mock.calls[0][1] as RequestInit
    const headers = new Headers(init.headers)
    expect(headers.get("X-Organization-Slug-Hint")).toBe("explicit-org")
    expect(headers.get("X-User-Apartment-Hint")).toBe("explicit-apt")
    expect(headers.get("X-User-Block-Hint")).toBe("explicit-block")
  })
})
