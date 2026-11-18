import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { OrganizationSettings } from '../../types/Organization'
import { TrialNotice } from './TrialNotice'

const state = vi.hoisted(() => ({
  organization: undefined as OrganizationSettings | undefined,
}))
vi.mock('../../hooks/organization/useOrganizationSettings', () => ({
  useOrganizationSettings: () => ({
    organization: state.organization,
    mutate: vi.fn(async () => undefined),
  }),
}))
const render = () =>
  renderToStaticMarkup(
    createElement(
      StaticRouter,
      { location: '/dashboard' },
      createElement(TrialNotice),
    ),
  )
const base: OrganizationSettings = {
  id: 'existing-org',
  name: 'Cliente existente',
  slug: 'existente',
  timezone: 'America/Sao_Paulo',
}

describe('trial widget eligibility', () => {
  beforeEach(() => {
    state.organization = undefined
  })
  it('does not render for the existing client, even if unrelated trial dates are present', () => {
    state.organization = {
      ...base,
      subscriptionStatus: 'legacy',
      trialEndsAt: '2020-01-01T00:00:00Z',
    }
    expect(render()).toBe('')
  })
  it('does not render while loading or for older organization responses without subscription status', () => {
    expect(render()).toBe('')
    state.organization = { ...base, trialEndsAt: '2099-01-01T00:00:00Z' }
    expect(render()).toBe('')
  })
  it('renders the countdown and purchase link for a newly activated trial', () => {
    state.organization = {
      ...base,
      subscriptionStatus: 'trialing',
      serverTime: '2026-11-17T12:00:00Z',
      trialEndsAt: '2026-12-02T12:00:00Z',
      planName: 'Essencial',
    }
    const html = render()
    expect(html).toContain('Seu teste grátis termina')
    expect(html).toContain('Ver planos e contratar')
  })
  it('hides the trial offer after a paid subscription is active', () => {
    state.organization = {
      ...base,
      subscriptionStatus: 'active',
      paidUntil: '2099-01-01T00:00:00Z',
    }
    expect(render()).toBe('')
  })
  it('shows a regularization action for suspended and overdue subscriptions', () => {
    state.organization = {
      ...base,
      subscriptionStatus: 'suspended',
      canWrite: false,
    }
    expect(render()).toContain('Regularize sua assinatura')
    state.organization = {
      ...base,
      subscriptionStatus: 'past_due',
      canWrite: true,
    }
    expect(render()).toContain('Não conseguimos confirmar a renovação')
  })
})
