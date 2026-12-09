import { useId, useState, type FormEvent } from "react"
import { useAuth } from "../../context/AuthContext"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { readStoredOrganizationSlug } from "../../utils/organization-session"

export default function PortariaLogin() {
  const { loginDoorman } = useAuth()
  const [organizationSlug, setOrganizationSlug] = useState(() => readStoredOrganizationSlug())
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const slugId = useId()
  const usernameId = useId()
  const passwordId = useId()
  const errorId = useId()

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    const result = await loginDoorman(organizationSlug.trim().toLowerCase(), username.trim().toLowerCase(), password)
    setIsSubmitting(false)
    if (!result.success) {
      setPassword("")
      setError(result.errorMessage || "Não foi possível entrar. Confira os dados.")
    }
  }

  return (
    <div className="tw:flex tw:flex-col tw:gap-6 tw:py-4">
      <div className="tw:flex tw:flex-col tw:gap-2">
        <h1 className="tw:text-2xl tw:font-semibold tw:tracking-tight tw:text-balance">Entrar na portaria</h1>
        <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">Use o usuário e a senha que a administração do condomínio criou para você.</p>
      </div>

      <form onSubmit={submit} className="tw:flex tw:flex-col tw:gap-4" aria-describedby={error ? errorId : undefined}>
        <div className="tw:flex tw:flex-col tw:gap-1.5">
          <label htmlFor={slugId} className="tw:text-sm tw:font-medium">Código do condomínio</label>
          <Input id={slugId} className="tw:h-12 tw:text-base" value={organizationSlug} onChange={(e) => setOrganizationSlug(e.target.value)} autoCapitalize="none" spellCheck={false} required />
        </div>
        <div className="tw:flex tw:flex-col tw:gap-1.5">
          <label htmlFor={usernameId} className="tw:text-sm tw:font-medium">Usuário</label>
          <Input id={usernameId} className="tw:h-12 tw:text-base" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} required />
        </div>
        <div className="tw:flex tw:flex-col tw:gap-1.5">
          <label htmlFor={passwordId} className="tw:text-sm tw:font-medium">Senha</label>
          <Input id={passwordId} type="password" className="tw:h-12 tw:text-base" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </div>
        <div role="alert" className="tw:empty:hidden">
          {error && <p id={errorId} className="tw:text-sm tw:text-destructive">{error}</p>}
        </div>
        <Button type="submit" className="tw:h-12 tw:text-base" disabled={isSubmitting}>
          {isSubmitting ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </div>
  )
}
