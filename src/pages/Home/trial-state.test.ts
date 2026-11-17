import { describe, expect, it } from 'vitest'
import { getTrialState } from './trial-state'
const start = Date.parse('2026-11-17T12:00:00Z')
const end = new Date(start + 15 * 86400000).toISOString()
describe('trial widget timing', () => {
  it('counts down from server time and shows the correct 15-day window', () => {
    expect(getTrialState(end, start)).toMatchObject({
      days: 15,
      hours: 0,
      expired: false,
      urgent: false,
      progress: 0,
    })
    expect(getTrialState(end, start + 12 * 86400000 + 3600000)).toMatchObject({
      days: 2,
      hours: 23,
      urgent: true,
    })
  })
  it('expires at the exact deadline, including after a suspended browser tab', () => {
    expect(getTrialState(end, Date.parse(end))).toMatchObject({
      expired: true,
      progress: 100,
    })
    expect(getTrialState(end, Date.parse(end) + 86400000)).toMatchObject({
      expired: true,
      days: 0,
    })
  })
  it('does not display invalid dates', () => {
    expect(getTrialState('invalid', start)).toBeNull()
  })
})
