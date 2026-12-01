export const SESSION_IDLE_MS = 15 * 60 * 1000
export type SessionEndReason = 'inactivity' | 'expired'
const ACTIVITY_KEY = 'seuze:last-activity'
const END_REASON_KEY = 'seuze:session-ended'

function read(key: string): string | null {
  try { return window.sessionStorage.getItem(key) } catch { return null }
}
function write(key: string, value: string) {
  try { window.sessionStorage.setItem(key, value) } catch { /* Storage can be unavailable. */ }
}
export function getSessionEndReason(): SessionEndReason | null {
  const reason = read(END_REASON_KEY)
  return reason === 'inactivity' || reason === 'expired' ? reason : null
}
export function endBrowserSession(reason: SessionEndReason) { write(END_REASON_KEY, reason) }
export function beginBrowserSession() {
  try { window.sessionStorage.removeItem(END_REASON_KEY) } catch { /* See read/write. */ }
  write(ACTIVITY_KEY, String(Date.now()))
}
export function tokenExpiresAt(token: string | null): number | null {
  if (!token) return null
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(payload))
    return typeof exp === 'number' && Number.isFinite(exp) ? exp * 1000 : null
  } catch { return null }
}
export function startSessionMonitor(getToken: () => string | null, onEnd: (reason: SessionEndReason) => void) {
  let lastActivity = Number(read(ACTIVITY_KEY)) || Date.now()
  write(ACTIVITY_KEY, String(lastActivity))
  let timer: ReturnType<typeof setTimeout>
  let ended = false
  const check = () => {
    clearTimeout(timer)
    if (ended) return false
    const now = Date.now()
    const expiry = tokenExpiresAt(getToken())
    const reason = expiry !== null && now >= expiry ? 'expired'
      : now - lastActivity >= SESSION_IDLE_MS ? 'inactivity' : null
    if (reason) {
      ended = true
      onEnd(reason)
      return false
    }
    timer = setTimeout(check, Math.min(lastActivity + SESSION_IDLE_MS - now, expiry === null ? SESSION_IDLE_MS : expiry - now))
    return true
  }
  const activity = () => {
    // Check before accepting activity: waking a sleeping tab cannot revive an expired session.
    if (!check() || document.visibilityState === 'hidden') return
    const now = Date.now()
    if (now - lastActivity >= 1000) {
      lastActivity = now
      write(ACTIVITY_KEY, String(now))
      check()
    }
  }
  const events = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'scroll']
  events.forEach(event => window.addEventListener(event, activity, { passive: true, capture: true }))
  window.addEventListener('focus', check)
  window.addEventListener('pageshow', check)
  document.addEventListener('visibilitychange', check)
  check()
  return () => {
    ended = true
    clearTimeout(timer)
    events.forEach(event => window.removeEventListener(event, activity, true))
    window.removeEventListener('focus', check)
    window.removeEventListener('pageshow', check)
    document.removeEventListener('visibilitychange', check)
  }
}
