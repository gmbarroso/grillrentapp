import { describe, expect, it } from 'vitest'
import { zonedReservationInstant } from './reservationPayments'
describe('reservation times belong to the condominium', () => {
  it('converts São Paulo independently of the browser timezone', () =>
    expect(
      zonedReservationInstant(
        '2026-11-23',
        '08:00',
        'America/Sao_Paulo',
      ).toISOString(),
    ).toBe('2026-11-23T11:00:00.000Z'))
  it('supports a condominium in Manaus', () =>
    expect(
      zonedReservationInstant(
        '2026-11-23',
        '08:00',
        'America/Manaus',
      ).toISOString(),
    ).toBe('2026-11-23T12:00:00.000Z'))
  it('keeps a daily boundary on the actual local date', () =>
    expect(
      zonedReservationInstant(
        '2026-11-24',
        '00:00',
        'America/Sao_Paulo',
      ).toISOString(),
    ).toBe('2026-11-24T03:00:00.000Z'))
  it('rejects invalid calendar dates instead of silently shifting them', () =>
    expect(() =>
      zonedReservationInstant('2026-02-30', '08:00', 'America/Sao_Paulo'),
    ).toThrow())
  it('rejects a local time skipped by daylight saving', () =>
    expect(() =>
      zonedReservationInstant('2027-03-14', '02:30', 'America/New_York'),
    ).toThrow())
})

import {
  paidReservationInterval,
  reservationReturnDestination,
  type PaidReservation,
  type ResourcePaymentPolicy,
} from './reservationPayments'
describe('paid reservations use the selected resource policy', () => {
  const policy = {
    resourceId: 'court',
    type: 'hourly',
    pricing: { mode: 'per_block', blockMinutes: 120 },
  } as ResourcePaymentPolicy
  it('reserves the full configured block in the condominium timezone', () => {
    expect(
      paidReservationInterval(policy, '2026-11-26', '09:00', 'America/Manaus'),
    ).toEqual({
      resourceId: 'court',
      startTime: '2026-11-26T13:00:00.000Z',
      endTime: '2026-11-26T15:00:00.000Z',
    })
  })
  it('reserves daily resources from local midnight to the next local midnight', () => {
    expect(
      paidReservationInterval(
        { ...policy, type: 'daily', pricing: { mode: 'per_day' } },
        '2026-11-30',
        '07:00',
        'America/Sao_Paulo',
      ),
    ).toEqual({
      resourceId: 'court',
      startTime: '2026-11-30T03:00:00.000Z',
      endTime: '2026-12-01T03:00:00.000Z',
    })
  })
  it('only shows a confirmed return when the server confirms the reservation', () => {
    expect(
      reservationReturnDestination(
        { id: 'id', state: 'confirmed' } as PaidReservation,
        true,
      ),
    ).toContain('/mybookeddates?reservation=id&payment=confirmed')
    expect(
      reservationReturnDestination(
        { id: 'id', state: 'pending_payment' } as PaidReservation,
        false,
      ),
    ).toContain('payment=pending')
    expect(
      reservationReturnDestination(
        { id: 'id', state: 'processing' } as PaidReservation,
        true,
      ),
    ).toContain('payment=pending')
  })
  it('keeps failed and interrupted attempts in history with a retry path', () => {
    for (const row of [
      { state: 'pending_payment', paymentFailed: true },
      { state: 'expired' },
      { state: 'canceled' },
    ])
      expect(
        reservationReturnDestination(
          { id: 'id', ...row } as PaidReservation,
          false,
        ),
      ).toBe('/reservation-payments?reservation=id&payment=incomplete')
    expect(
      reservationReturnDestination(
        { id: 'id', state: 'pending_payment' } as PaidReservation,
        true,
      ),
    ).toContain('payment=incomplete')
  })
})
