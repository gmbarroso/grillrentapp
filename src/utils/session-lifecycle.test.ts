import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { beginBrowserSession, endBrowserSession, getSessionEndReason, SESSION_IDLE_MS, startSessionMonitor } from './session-lifecycle'

describe('browser session expiration', () => {
  let target: EventTarget
  let doc: EventTarget
  let cleanup: (() => void) | undefined
  const token = (seconds: number) => `header.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + seconds }))}.signature`
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-01T15:00:00Z'))
    target = new EventTarget()
    doc = new EventTarget()
    const values = new Map<string, string>()
    vi.stubGlobal('window', Object.assign(target, { sessionStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    } }))
    vi.stubGlobal('document', Object.assign(doc, { visibilityState: 'visible' }))
    beginBrowserSession()
  })
  afterEach(() => { cleanup?.(); cleanup = undefined; vi.useRealTimers(); vi.unstubAllGlobals() })
  it('ends an idle session after 15 minutes, once', () => {
    const end = vi.fn()
    cleanup = startSessionMonitor(() => null, end)
    vi.advanceTimersByTime(SESSION_IDLE_MS - 1)
    expect(end).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    target.dispatchEvent(new Event('focus'))
    expect(end).toHaveBeenCalledExactlyOnceWith('inactivity')
  })
  it('renews inactivity only on user interaction', () => {
    const end = vi.fn()
    cleanup = startSessionMonitor(() => null, end)
    vi.advanceTimersByTime(10 * 60 * 1000)
    target.dispatchEvent(new Event('keydown'))
    vi.advanceTimersByTime(10 * 60 * 1000)
    expect(end).not.toHaveBeenCalled()
    vi.advanceTimersByTime(5 * 60 * 1000)
    expect(end).toHaveBeenCalledExactlyOnceWith('inactivity')
  })
  it('ends at credential expiry even if the person is active', () => {
    const end = vi.fn(), jwt = token(120)
    cleanup = startSessionMonitor(() => jwt, end)
    vi.advanceTimersByTime(60000)
    target.dispatchEvent(new Event('pointerdown'))
    vi.advanceTimersByTime(60000)
    expect(end).toHaveBeenCalledExactlyOnceWith('expired')
  })
  it('checks elapsed real time when a mobile tab wakes, before accepting a touch', () => {
    const end = vi.fn()
    cleanup = startSessionMonitor(() => null, end)
    vi.setSystemTime(Date.now() + SESSION_IDLE_MS + 1)
    target.dispatchEvent(new Event('touchstart'))
    expect(end).toHaveBeenCalledExactlyOnceWith('inactivity')
  })
  it('preserves idle time through reloads instead of granting another 15 minutes', () => {
    const end = vi.fn()
    cleanup = startSessionMonitor(() => null, end)
    vi.advanceTimersByTime(10 * 60 * 1000)
    cleanup()
    cleanup = startSessionMonitor(() => null, end)
    vi.advanceTimersByTime(5 * 60 * 1000)
    expect(end).toHaveBeenCalledExactlyOnceWith('inactivity')
  })
  it('reads a renewed credential instead of logging out at the old token expiry', () => {
    const end = vi.fn()
    let jwt = token(60)
    cleanup = startSessionMonitor(() => jwt, end)
    vi.advanceTimersByTime(30000)
    jwt = token(600)
    vi.advanceTimersByTime(30000)
    expect(end).not.toHaveBeenCalled()
  })
  it('requires a fresh login after forced logout even if a cookie remains', () => {
    endBrowserSession('expired')
    expect(getSessionEndReason()).toBe('expired')
    beginBrowserSession()
    expect(getSessionEndReason()).toBeNull()
  })
})
