import { describe, expect, it } from 'vitest'
import { billingFeedback } from './billing-feedback'
import type { BillingSummary } from './billing-api'
const active: BillingSummary = {
  subscriptionStatus: 'active',
  billingEnabled: true,
  billingStatus: 'active',
  paidUntil: '2026-12-23T12:00:00Z',
  invoices: [
    {
      id: 'paid-1',
      status: 'paid',
      amountPaid: 9900,
      amountRefunded: 0,
      currency: 'brl',
      issuedAt: '2026-11-23T12:00:00Z',
      receiptUrl: null,
    },
  ],
}
describe('billing feedback from confirmed state', () => {
  it('does not claim a new success on first visit or unchanged data', () => {
    expect(billingFeedback(null, active)).toBeNull()
    expect(billingFeedback(active, { ...active })).toBeNull()
  })
  it('acknowledges regularization only once access is active again', () => {
    expect(
      billingFeedback({ ...active, subscriptionStatus: 'past_due' }, active),
    ).toContain('Pagamento regularizado')
    expect(
      billingFeedback(
        { ...active, subscriptionStatus: 'suspended' },
        { ...active, subscriptionStatus: 'past_due' },
      ),
    ).toBeNull()
  })
  it('requires a new paid invoice and extended period to confirm renewal', () => {
    const extended = { ...active, paidUntil: '2027-01-23T12:00:00Z' }
    expect(billingFeedback(active, extended)).toBeNull()
    expect(
      billingFeedback(active, {
        ...extended,
        invoices: [...active.invoices, { ...active.invoices[0], id: 'paid-2' }],
      }),
    ).toContain('Renovação aprovada')
    expect(
      billingFeedback(active, {
        ...extended,
        invoices: [{ ...active.invoices[0], id: 'open-2', status: 'open' }],
      }),
    ).toBeNull()
  })
  it('distinguishes cancellation and reactivation from ending a subscription', () => {
    const canceledRenewal = { ...active, cancelAtPeriodEnd: true }
    expect(billingFeedback(active, canceledRenewal)).toContain(
      'Renovação automática cancelada',
    )
    expect(billingFeedback(canceledRenewal, active)).toContain('reativada')
    expect(
      billingFeedback(canceledRenewal, {
        ...active,
        billingStatus: 'canceled',
      }),
    ).toBeNull()
  })
})
