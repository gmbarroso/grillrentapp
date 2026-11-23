import type { BillingSummary } from './billing-api'

export function billingFeedback(
  previous: BillingSummary | null,
  current: BillingSummary,
): string | null {
  if (!previous) return null
  if (
    ['past_due', 'suspended'].includes(previous.subscriptionStatus) &&
    current.subscriptionStatus === 'active'
  )
    return 'Pagamento regularizado. Seu condomínio pode continuar utilizando a plataforma.'
  if (!previous.cancelAtPeriodEnd && current.cancelAtPeriodEnd)
    return 'Renovação automática cancelada. O acesso continua até o fim do período vigente.'
  if (
    previous.cancelAtPeriodEnd &&
    !current.cancelAtPeriodEnd &&
    !['canceled', 'incomplete_expired'].includes(current.billingStatus || '')
  )
    return 'Renovação automática reativada.'
  const hasNewPayment = current.invoices.some(
    (invoice) =>
      invoice.status === 'paid' &&
      invoice.amountPaid > invoice.amountRefunded &&
      !previous.invoices.some(
        (old) => old.id === invoice.id && old.status === 'paid',
      ),
  )
  if (
    hasNewPayment &&
    current.subscriptionStatus === 'active' &&
    Date.parse(current.paidUntil || '') > Date.parse(previous.paidUntil || '')
  )
    return 'Renovação aprovada. O período pago e a próxima cobrança foram atualizados abaixo.'
  return null
}
