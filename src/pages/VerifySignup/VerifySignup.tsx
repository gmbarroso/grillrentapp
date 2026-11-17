import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BrandMark } from '../../components'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { onboardingRequest } from '../../hooks/onboarding/onboarding-api'
import {
  persistAccessToken,
  persistAuthIdentityHint,
} from '../../utils/auth-storage'
import { persistCsrfToken } from '../../utils/csrf'

interface VerifiedSession {
  access_token: string
  csrfToken: string
  organization: { slug: string }
  user: { apartment: string; block: number }
}
export default function VerifySignup() {
  const [token] = useState(
    () => new URLSearchParams(window.location.hash.slice(1)).get('token') || '',
  )
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [slug, setSlug] = useState('')
  const [email, setEmail] = useState('')
  const confirm = async () => {
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      const session = await onboardingRequest<VerifiedSession>('verify-email', {
        token,
      })
      persistAccessToken(session.access_token)
      persistCsrfToken(session.csrfToken)
      persistAuthIdentityHint({
        organizationSlug: session.organization.slug,
        apartment: session.user.apartment,
        block: session.user.block,
      })
      window.history.replaceState({}, '', '/signup/verify')
      window.location.replace('/dashboard')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível confirmar seu e-mail.',
      )
      setBusy(false)
    }
  }
  const resend = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      const result = await onboardingRequest<{ message: string }>(
        'resend-verification',
        { slug, email },
      )
      setMessage(result.message)
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Não foi possível reenviar.',
      )
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="shadcn-pilot tw:flex tw:min-h-dvh tw:items-center tw:justify-center tw:p-5">
      <div className="tw:flex tw:w-full tw:max-w-md tw:flex-col tw:gap-6 tw:rounded-2xl tw:border tw:border-border tw:bg-card tw:p-7">
        <BrandMark showTagline={false} />
        <h1 className="tw:text-2xl tw:font-semibold">
          Confirme seu e-mail para começar
        </h1>
        <p className="tw:text-sm tw:leading-6 tw:text-muted-foreground">
          Ao confirmar, seu condomínio fica disponível e os 15 dias grátis
          começam. Nenhum cartão é necessário.
        </p>
        {token && (
          <Button onClick={confirm} disabled={busy}>
            Confirmar e começar meu teste
          </Button>
        )}
        <p role="status" className="tw:text-sm tw:leading-6 tw:empty:hidden">
          {message}
        </p>
        <details>
          <summary className="tw:cursor-pointer tw:text-sm tw:font-semibold tw:text-primary">
            Precisa de um novo link?
          </summary>
          <form
            onSubmit={resend}
            className="tw:mt-4 tw:flex tw:flex-col tw:gap-3"
          >
            <label htmlFor="resend-slug" className="tw:text-sm">
              Código do condomínio
            </label>
            <Input
              id="resend-slug"
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
            />
            <label htmlFor="resend-email" className="tw:text-sm">
              E-mail do administrador
            </label>
            <Input
              id="resend-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button variant="secondary" disabled={busy}>
              Reenviar confirmação
            </Button>
          </form>
        </details>
        <Link
          to="/login"
          className="tw:text-sm tw:font-semibold tw:text-primary tw:hover:underline"
        >
          Já confirmei. Ir para o login
        </Link>
      </div>
    </section>
  )
}
