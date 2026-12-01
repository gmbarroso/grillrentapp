import { describe, expect, it } from 'vitest'
import { reservationAccess } from './reservation-access'
import type { OrganizationSettings } from '../types/Organization'
const org = (data: Partial<OrganizationSettings>) => ({
  id: 'org',
  name: 'Condomínio de teste',
  slug: 'test',
  timezone: 'America/Sao_Paulo',
  ...data,
})
describe('reservation controls reflect actual entitlement', () => {
  it('does not misrepresent an expired session as a condominium problem', () => {
    const error = Object.assign(new Error('Invalid or expired token'), { status: 401 })
    expect(reservationAccess(org({ subscriptionStatus: 'legacy' }), 'admin', error))
      .toEqual({ canReserve: false, message: '' })
  })
  it('blocks suspended and expired subscriptions for residents and administrators', () => {
    for (const role of ['resident', 'admin'])
      for (const subscriptionStatus of ['suspended', 'trial_expired'] as const)
        expect(
          reservationAccess(org({ subscriptionStatus, canWrite: false }), role)
            .canReserve,
        ).toBe(false)
    expect(
      reservationAccess(org({ subscriptionStatus: 'suspended' }), 'resident')
        .message,
    ).toContain('síndico')
  })
  it('preserves an unpaid renewal inside grace and a canceled renewal with paid time remaining', () => {
    expect(
      reservationAccess(
        org({ subscriptionStatus: 'past_due', canWrite: true }),
        'resident',
      ).canReserve,
    ).toBe(true)
    expect(
      reservationAccess(
        org({
          subscriptionStatus: 'active',
          canWrite: true,
          cancelAtPeriodEnd: true,
        }),
        'resident',
      ).canReserve,
    ).toBe(true)
  })
  it('blocks if the API removes write access, even when the provider status otherwise looks active', () => {
    expect(
      reservationAccess(
        org({ subscriptionStatus: 'active', canWrite: false }),
        'resident',
      ).canReserve,
    ).toBe(false)
  })
  it('keeps legacy and older organizations with no billing status working', () => {
    expect(
      reservationAccess(org({ subscriptionStatus: 'legacy' }), 'resident')
        .canReserve,
    ).toBe(true)
    expect(reservationAccess(org({}), 'resident').canReserve).toBe(true)
  })
  it('does not enable creating reservations while access is unknown or unavailable', () => {
    expect(reservationAccess(undefined, 'resident').canReserve).toBe(false)
    expect(
      reservationAccess(
        org({ subscriptionStatus: 'active', canWrite: true }),
        'resident',
        new Error('offline'),
      ).canReserve,
    ).toBe(false)
  })
})
