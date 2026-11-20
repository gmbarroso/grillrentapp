import { fetchWithAuthHandling, getApiBaseUrl } from '../../utils/api'
import { isLocalPaymentDemoUrl } from '../../utils/localPaymentDemo'
export interface BillingInvoice {
  id: string
  status: string
  amountPaid: number
  amountRefunded: number
  currency: string
  issuedAt: string
  receiptUrl: string | null
}
export interface BillingSummary {
  subscriptionStatus: string
  canWrite?: boolean
  billingEnabled: boolean
  hasBillingSubscription?: boolean
  planId?: string
  billingCycle?: 'monthly' | 'annual' | null
  amountCents?: number | null
  billingStatus?: string
  paidUntil?: string | null
  nextBillingAt?: string | null
  cancelAtPeriodEnd?: boolean
  graceEndsAt?: string | null
  invoices: BillingInvoice[]
}
export async function billingRequest<T>(
  path: string,
  body?: unknown,
  key?: string,
): Promise<T> {
  const response = await fetchWithAuthHandling(
    `${getApiBaseUrl()}/billing/${path}`,
    {
      method: body === undefined ? 'GET' : 'POST',
      credentials: 'include',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { 'Idempotency-Key': key } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    },
  )
  const payload = await response.json()
  if (!response.ok)
    throw new Error(
      payload.message || 'Não foi possível consultar o pagamento.',
    )
  return payload
}
export function stripeUrl(value: string) {
  const url = new URL(value)
  if (isLocalPaymentDemoUrl(url)) return url.href
  if (
    url.protocol !== 'https:' ||
    ![
      'checkout.stripe.com',
      'billing.stripe.com',
      'invoice.stripe.com',
      'pay.stripe.com',
    ].includes(url.hostname)
  )
    throw new Error('Link de pagamento inválido.')
  return url.href
}
export function billingDate(value?: string | null) {
  return value
    ? new Intl.DateTimeFormat('pt-BR', {
        dateStyle: 'short',
        timeZone: 'America/Sao_Paulo',
      }).format(new Date(value))
    : '—'
}
