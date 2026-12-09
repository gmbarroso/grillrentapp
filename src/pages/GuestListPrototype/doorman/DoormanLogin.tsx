import { useId, useState, type FormEvent } from "react"
import { ShieldCheck } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Input } from "../../../components/ui/input"
import { usePrototype } from "../prototypeStore"

export function DoormanLogin() {
  const { doormanLogin } = usePrototype()
  const [login, setLogin] = useState("")
  const [pin, setPin] = useState("")
  const [error, setError] = useState<string | null>(null)
  const loginId = useId()
  const pinId = useId()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = doormanLogin(login, pin)
    setError(result)
    if (result) setPin("")
  }

  return (
    <div className="tw:mx-auto tw:flex tw:w-full tw:max-w-sm tw:flex-col tw:gap-6 tw:py-6">
      <div className="tw:flex tw:flex-col tw:items-center tw:gap-3 tw:text-center">
        <span className="tw:flex tw:size-12 tw:items-center tw:justify-center tw:rounded-full tw:bg-primary/10 tw:text-primary">
          <ShieldCheck className="tw:size-6" aria-hidden="true" />
        </span>
        <h1 className="tw:text-2xl tw:font-semibold tw:tracking-tight">Acesso da portaria</h1>
        <p className="tw:text-sm tw:text-muted-foreground">Entre com o usuário e o PIN que a administração passou para você.</p>
      </div>

      <form onSubmit={submit} className="tw:flex tw:flex-col tw:gap-4">
        <div className="tw:flex tw:flex-col tw:gap-1.5">
          <label htmlFor={loginId} className="tw:text-sm tw:font-medium">Usuário</label>
          <Input id={loginId} className="tw:h-12 tw:text-base" value={login} onChange={(e) => setLogin(e.target.value)} autoComplete="username" autoCapitalize="none" required />
        </div>
        <div className="tw:flex tw:flex-col tw:gap-1.5">
          <label htmlFor={pinId} className="tw:text-sm tw:font-medium">PIN</label>
          <Input
            id={pinId}
            className="tw:h-12 tw:font-mono tw:text-lg tw:tracking-[0.4em]"
            type="password"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
            autoComplete="current-password"
            required
          />
        </div>
        <div role="alert" className="tw:empty:hidden">{error && <p className="tw:text-sm tw:text-destructive">{error}</p>}</div>
        <Button type="submit" className="tw:h-12 tw:text-base">Entrar</Button>
      </form>

      <p className="tw:rounded-lg tw:bg-muted tw:p-3 tw:text-xs tw:leading-relaxed tw:text-muted-foreground">
        Protótipo: use <code className="tw:font-mono">jose.ferreira</code> com PIN <code className="tw:font-mono">123456</code>, ou cadastre um porteiro em Admin → Funcionários.
      </p>
    </div>
  )
}
