import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { MyPlanCard } from './MyPlanCard'
import type { OrganizationSettings } from '../../types/Organization'
const organization: OrganizationSettings = { id: 'org', name: 'Condomínio', slug: 'condominio', timezone: 'America/Sao_Paulo' }
const render = (value?: OrganizationSettings) => renderToStaticMarkup(createElement(StaticRouter, { location: '/admin/settings' }, createElement(MyPlanCard, { organization: value })))
describe('subscription entry in settings', () => {
  it('does not introduce a billing card for legacy or older organization responses', () => {
    expect(render()).toBe('')
    expect(render(organization)).toBe('')
    expect(render({ ...organization, subscriptionStatus: 'legacy', planName: 'Essencial' })).toBe('')
  })
  it('keeps canceled renewal distinct from access through the paid period', () => {
    const html = render({ ...organization, subscriptionStatus: 'active', cancelAtPeriodEnd: true, paidUntil: '2026-12-18T15:00:00Z', nextBillingAt: '2026-12-18T15:00:00Z' })
    expect(html).toContain('Sem renovação')
    expect(html).toContain('Acesso até 18/12/2026')
    expect(html).not.toContain('Renova em')
    expect(html).toContain('href="/admin/plans"')
  })
})
