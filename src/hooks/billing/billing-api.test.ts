import { describe, expect, it } from 'vitest'
import { stripeUrl, billingDate } from './billing-api'
describe('payment redirect and dates', () => {
  it('allows only HTTPS Stripe-hosted checkout/portal/invoice links', () => {
    expect(stripeUrl('https://checkout.stripe.com/c/pay/test')).toContain(
      'checkout.stripe.com',
    )
    expect(stripeUrl('https://billing.stripe.com/p/session/test')).toContain(
      'billing.stripe.com',
    )
    for (const url of [
      'javascript:alert(1)',
      'https://checkout.stripe.com.evil.example',
      'http://checkout.stripe.com/test',
      'https://evil.example',
    ])
      expect(() => stripeUrl(url)).toThrow()
  })
  it('formats the scheduled charge in Brazil time', () => {
    expect(billingDate('2026-11-18T01:00:00Z')).toBe('17/11/2026')
  })
})
