const DAY_MS = 86400000
export function getTrialState(endsAt: string, now: number) {
  const end = Date.parse(endsAt)
  if (!Number.isFinite(end) || !Number.isFinite(now)) return null
  const remaining = Math.max(0, end - now)
  const totalMinutes = Math.ceil(remaining / 60000)
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)
  const minutes = totalMinutes % 60
  return {
    expired: remaining === 0,
    days,
    hours,
    minutes,
    urgent: remaining <= 3 * DAY_MS,
    progress: Math.min(100, Math.max(0, (1 - remaining / (15 * DAY_MS)) * 100)),
  }
}
