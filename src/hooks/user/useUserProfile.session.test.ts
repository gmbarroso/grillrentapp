import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  useFetch: vi.fn(),
  boundMutate: vi.fn(),
  mutateCache: vi.fn(),
  fetch: vi.fn(),
}))
vi.mock("../useFetch", () => ({ useFetch: mocks.useFetch }))
vi.mock("swr", () => ({ useSWRConfig: () => ({ mutate: mocks.mutateCache }) }))
vi.mock("../../utils/api", () => ({
  getApiBaseUrl: () => "/api",
  fetchWithAuthHandling: mocks.fetch,
  logApiRequest: vi.fn(), logApiResponse: vi.fn(),
  handleApiError: (error: unknown) => error,
}))
import { useUserProfile } from "./useUserProfile"

const profile = { user: { id: "fixture-user", name: "Local fixture" } }
beforeEach(() => {
  vi.clearAllMocks()
  // A disabled SWR key does not run a bound mutation's callback.
  mocks.boundMutate.mockResolvedValue(undefined)
  mocks.useFetch.mockReturnValue({ data: undefined, isError: undefined, isLoading: false, mutate: mocks.boundMutate })
  mocks.mutateCache.mockImplementation(async (_key, fetcher) => fetcher())
  mocks.fetch.mockResolvedValue(new Response(JSON.stringify(profile), { status: 200 }))
})
describe("profile bootstrap after a successful login", () => {
  it("requests and caches the profile even after expiry disabled the session key", async () => {
    const hook = useUserProfile(null)
    await expect(hook.fetchProfile()).resolves.toEqual(profile)
    expect(mocks.useFetch).toHaveBeenCalledWith(null, expect.any(Object))
    expect(mocks.fetch).toHaveBeenCalledTimes(1)
    expect(mocks.fetch).toHaveBeenCalledWith("/api/users/profile", { headers: undefined })
    expect(mocks.mutateCache).toHaveBeenCalledWith("/api/users/profile", expect.any(Function), { revalidate: false })
    expect(mocks.boundMutate).not.toHaveBeenCalled()
  })
  it("retains the explicit bearer fallback without using the disabled bound key", async () => {
    await expect(useUserProfile(null).fetchProfile({ bearerToken: "fixture-token" })).resolves.toEqual(profile)
    expect(mocks.fetch).toHaveBeenCalledWith("/api/users/profile", { headers: { Authorization: "Bearer fixture-token" } })
  })
  it("preserves the actual API status if the profile really is unavailable", async () => {
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify({ message: "Profile unavailable" }), { status: 503 }))
    await expect(useUserProfile(null).fetchProfile()).rejects.toMatchObject({ status: 503, message: "Profile unavailable" })
  })
  it("keeps an actual unauthorized response distinct from a disabled hook", async () => {
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify({ message: "Token not provided", code: "TOKEN_NOT_PROVIDED" }), { status: 401 }))
    await expect(useUserProfile(null).fetchProfile()).rejects.toMatchObject({ status: 401, code: "TOKEN_NOT_PROVIDED" })
  })
})
