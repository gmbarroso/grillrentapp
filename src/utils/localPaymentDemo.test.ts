import { describe, expect, it } from 'vitest'
import { isLocalPaymentDemoLink, isLocalPaymentDemoUrl } from './localPaymentDemo'
describe('local payment simulator is opt-in', () => {
  it('does not allow local simulator redirects in the default build/test configuration', () => {
    expect(isLocalPaymentDemoUrl(new URL('http://127.0.0.1:5184/__demo/checkout/test'))).toBe(false)
    expect(isLocalPaymentDemoLink('http://127.0.0.1:5184/__demo/account/test')).toBe(false)
  })
  it('does not allow arbitrary or malformed redirects', () => {
    expect(isLocalPaymentDemoLink('javascript:alert(1)')).toBe(false)
    expect(isLocalPaymentDemoLink('https://example.com/__demo/checkout')).toBe(false)
    expect(isLocalPaymentDemoLink('invalid URL')).toBe(false)
  })
})
