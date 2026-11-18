import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  billingDate,
  billingRequest,
  type BillingSummary,
} from '../../hooks/billing/billing-api'
import { useOrganizationSettings } from '../../hooks/organization/useOrganizationSettings'
import { Button } from '../../components/ui/button'
export default function BillingReturn() {
  const [params] = useSearchParams()
  const sessionId = params.get('session_id')
  const [message, setMessage] = useState('Confirmando sua contratação…')
  const [complete, setComplete] = useState(false)
  const [retry, setRetry] = useState(0)
  const { mutate } = useOrganizationSettings()
  useEffect(() => {
    let active = true
    let timer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0
    setComplete(false)
    const check = async () => {
      if (!sessionId || !/^cs_[a-zA-Z0-9_]{5,250}$/.test(sessionId)) {
        setMessage('Não encontramos um checkout válido. Consulte seus planos.')
        return
      }
      try {
        const result = await billingRequest<
          BillingSummary & { status: string }
        >('sync', { sessionId })
        if (!active) return
        if (
          result.hasBillingSubscription &&
          ['trialing', 'active'].includes(result.subscriptionStatus)
        ) {
          setComplete(true)
          setMessage(
            result.subscriptionStatus === 'trialing'
              ? `Cartão cadastrado. Seus dias grátis continuam e a primeira cobrança será em ${billingDate(result.nextBillingAt)}.`
              : 'Pagamento confirmado. Sua assinatura está ativa!',
          )
          await mutate()
          return
        }
        if (result.status === 'expired') {
          setMessage(
            'O checkout expirou. Volte aos planos para iniciar uma nova contratação.',
          )
          return
        }
        if (++attempts < 10) {
          timer = setTimeout(() => {
            void check()
          }, 2500)
          return
        }
        setMessage(
          'A confirmação ainda está pendente. Você pode consultar novamente; seu acesso será atualizado após a confirmação do pagamento.',
        )
      } catch (error) {
        if (active)
          setMessage(
            error instanceof Error
              ? error.message
              : 'Não foi possível confirmar agora.',
          )
      }
    }
    void check()
    return () => {
      active = false
      if (timer) clearTimeout(timer)
    }
  }, [sessionId, retry, mutate])
  return (
    <section className="tw:mx-auto tw:max-w-xl tw:space-y-6 tw:rounded-xl tw:border tw:bg-card tw:p-6">
      <h2 className="tw:text-2xl tw:font-semibold">
        {complete
          ? 'Tudo certo com sua assinatura'
          : 'Confirmação da contratação'}
      </h2>
      <p role="status" className="tw:text-sm tw:leading-relaxed">
        {message}
      </p>
      <div className="tw:flex tw:flex-wrap tw:gap-3">
        {!complete && (
          <Button onClick={() => setRetry((n) => n + 1)}>
            Consultar novamente
          </Button>
        )}
        <Button asChild variant="outline">
          <Link to="/admin/plans">Voltar aos planos</Link>
        </Button>
        {complete && (
          <Button asChild>
            <Link to="/dashboard">Ir para o início</Link>
          </Button>
        )}
      </div>
    </section>
  )
}
