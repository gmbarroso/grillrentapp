import { fetchWithAuthHandling, getApiBaseUrl } from './api'
import { isLocalPaymentDemoUrl } from './localPaymentDemo'
export interface LegalDocument {
  version: string
  title: string
  text: string
  sha256: string
}
export interface ResourcePaymentPolicy {
  resourceId: string
  name: string
  type: 'daily' | 'hourly'
  pricing: {
    mode: 'free' | 'per_day' | 'per_block'
    amountCents?: number
    blockMinutes?: number
  }
  deadline: {
    advanceThresholdMinutes: number
    distantPaymentMinutes: number
    nearPaymentMinutes: number
    beforeStartBufferMinutes: number
  }
  cancellation: { beforeStartMinutes: number; refundPercent: number }
  maxMinutesPerDay: number
}
export interface PaidReservation {
  resourceType?: 'daily' | 'hourly'
  paymentFailed?: boolean
  userId?: string
  residentName?: string
  apartment?: string
  block?: number
  id: string
  resourceId: string
  resourceName?: string
  startTime: string
  endTime: string
  dueAt: string
  state: string
  financialState: string
  amountCents: number
  applicationFeeCents: number
  processingFeeCents: number | null
  refundedCents: number
  receiptUrl?: string
  cancellation: { beforeStartMinutes: number; refundPercent: number }
  conditions: LegalDocument
}
export const money = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const acceptanceFor = (document: LegalDocument) => ({
  accepted: true,
  version: document.version,
  sha256: document.sha256,
})
/** Convert a local wall clock in an explicit IANA zone; never use the browser zone. */
export function zonedReservationInstant(
  day: string,
  time: string,
  timeZone: string,
): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !/^\d{2}:\d{2}$/.test(time))
    throw new Error('Data ou horário inválido.')
  const [year, month, date] = day.split('-').map(Number),
    [hour, minute] = time.split(':').map(Number)
  if (hour > 23 || minute > 59) throw new Error('Horário inválido.')
  const wall = Date.UTC(year, month - 1, date, hour, minute)
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  let candidate = wall
  const fields = (value: number) => {
    const parts = fmt.formatToParts(new Date(value))
    const get = (name: string) =>
      Number(parts.find((p) => p.type === name)!.value)
    return [
      get('year'),
      get('month'),
      get('day'),
      get('hour'),
      get('minute'),
      get('second'),
    ]
  }
  for (let i = 0; i < 4; i++) {
    const [y, m, d, h, min, sec] = fields(candidate)
    const diff = wall - Date.UTC(y, m - 1, d, h, min, sec)
    if (diff === 0) break
    candidate += diff
  }
  if (
    fields(candidate).slice(0, 5).join(',') !==
    [year, month, date, hour, minute].join(',')
  )
    throw new Error('Este horário não existe no fuso do condomínio.')
  return new Date(candidate)
}
export async function reservationRequest<T>(
  path: string,
  body?: unknown,
  key?: string,
): Promise<T> {
  const response = await fetchWithAuthHandling(
    `${getApiBaseUrl()}/reservation-payments/${path}`,
    {
      method: body === undefined ? 'GET' : 'POST',
      cache: 'no-store',
      headers: {
        'Content-Type': 'application/json',
        ...(key ? { 'Idempotency-Key': key } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    },
  )
  const result = await response.json()
  if (!response.ok)
    throw new Error(result.message || 'Não foi possível concluir a operação.')
  return result as T
}
export function goToStripe(url: string) {
  const parsed = new URL(url)
  if (isLocalPaymentDemoUrl(parsed)) {
    window.location.assign(parsed.href)
    return
  }
  if (
    parsed.protocol !== 'https:' ||
    ![
      'checkout.stripe.com',
      'connect.stripe.com',
      'dashboard.stripe.com',
    ].includes(parsed.hostname)
  )
    throw new Error('Endereço de pagamento inválido.')
  window.location.assign(parsed.href)
}

export interface ReservationQuote {
  quoteHash: string
  quote: { amountCents: number; paymentDueAt: string }
  cancellation: ResourcePaymentPolicy['cancellation']
}
export function paidReservationInterval(
  policy: ResourcePaymentPolicy,
  day: string,
  time: string,
  timeZone: string,
) {
  const start = zonedReservationInstant(
    day,
    policy.type === 'daily' ? '00:00' : time,
    timeZone,
  )
  const nextDay = new Date(Date.parse(`${day}T00:00:00Z`) + 86400000)
    .toISOString()
    .slice(0, 10)
  const end =
    policy.type === 'daily'
      ? zonedReservationInstant(nextDay, '00:00', timeZone)
      : new Date(start.getTime() + (policy.pricing.blockMinutes || 60) * 60000)
  return {
    resourceId: policy.resourceId,
    startTime: start.toISOString(),
    endTime: end.toISOString(),
  }
}

export function reservationReturnDestination(
  row: PaidReservation,
  canceled: boolean,
) {
  if (row.state === 'confirmed')
    return `/mybookeddates?reservation=${row.id}&payment=confirmed`
  if (
    row.state !== 'processing' &&
    (row.paymentFailed ||
      ['expired', 'canceled'].includes(row.state) ||
      canceled)
  )
    return `/reservation-payments?reservation=${row.id}&payment=incomplete`
  return `/mybookeddates?reservation=${row.id}&payment=pending`
}
