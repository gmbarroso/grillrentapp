import { useEffect, useState } from 'react'
import type { BillingSummary } from './billing-api'
import { billingFeedback } from './billing-feedback'

// Per-tab, per-user memory only supports feedback after reload. Access always comes from the API.
export function useBillingFeedback(
  userId: string | undefined,
  summary: BillingSummary | undefined,
) {
  const [feedback, setFeedback] = useState<string | null>(null)
  useEffect(() => setFeedback(null), [userId])
  useEffect(() => {
    if (!userId || !summary) return
    const key = `seuze:billing-observed:${userId}`
    try {
      const raw = sessionStorage.getItem(key)
      const previous = raw ? (JSON.parse(raw) as BillingSummary) : null
      if (previous && !Array.isArray(previous.invoices))
        throw new Error('Invalid snapshot')
      const next = billingFeedback(previous, summary)
      if (next) setFeedback(next)
      else if (previous?.subscriptionStatus !== summary.subscriptionStatus)
        setFeedback(null)
      sessionStorage.setItem(key, JSON.stringify(summary))
    } catch {
      // Storage may be disabled; the current status remains visible without a transient message.
      try {
        sessionStorage.removeItem(key)
      } catch {
        /* optional storage */
      }
    }
  }, [userId, summary])
  useEffect(() => {
    if (!feedback) return
    const timeout = setTimeout(() => setFeedback(null), 15000)
    return () => clearTimeout(timeout)
  }, [feedback])
  return feedback
}
