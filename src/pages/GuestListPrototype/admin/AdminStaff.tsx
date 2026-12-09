import { useId, useState, type FormEvent } from "react"
import { KeyRound, Trash2, UserPlus } from "lucide-react"
import { Button } from "../../../components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "../../../components/ui/card"
import { Input } from "../../../components/ui/input"
import { Switch } from "../../../components/ui/switch"
import { generatePin, usePrototype } from "../prototypeStore"
import { PageHeader } from "../shared"

const suggestLogin = (name: string) => {
  const parts = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z\s]/g, "").trim().split(/\s+/).filter(Boolean)
  return parts.length > 1 ? `${parts[0]}.${parts[parts.length - 1]}` : (parts[0] ?? "")
}

export function AdminStaff() {
  const { staff, addStaff, updateStaff, removeStaff } = usePrototype()
  const [name, setName] = useState("")
  const [login, setLogin] = useState("")
  const [loginEdited, setLoginEdited] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [revealedPin, setRevealedPin] = useState<{ name: string; login: string; pin: string } | null>(null)
  const nameId = useId()
  const loginId = useId()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = addStaff(name, login)
    if (result.error || !result.staff) return setError(result.error ?? "Não foi possível cadastrar.")
    setRevealedPin({ name: result.staff.name, login: result.staff.login, pin: result.staff.pin })
    setName("")
    setLogin("")
    setLoginEdited(false)
    setError(null)
  }

  const resetPin = (staffId: string, staffName: string, staffLogin: string) => {
    const pin = generatePin()
    updateStaff(staffId, { pin })
    setRevealedPin({ name: staffName, login: staffLogin, pin })
  }

  return (
    <div className="tw:flex tw:flex-col tw:gap-6">
      <PageHeader eyebrow="Administração" title="Funcionários" description="Cadastre os porteiros que podem acessar a portaria pelo celular. Desativar corta o acesso na hora." />

      <Card>
        <CardHeader>
          <CardTitle className="tw:text-base">Novo porteiro</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="tw:flex tw:flex-col tw:gap-3 tw:sm:flex-row tw:sm:items-end">
            <div className="tw:flex tw:flex-1 tw:flex-col tw:gap-1.5">
              <label htmlFor={nameId} className="tw:text-sm tw:font-medium">Nome</label>
              <Input
                id={nameId}
                className="tw:h-11"
                value={name}
                maxLength={80}
                autoComplete="off"
                placeholder="Nome completo"
                onChange={(e) => {
                  setName(e.target.value)
                  if (!loginEdited) setLogin(suggestLogin(e.target.value))
                }}
              />
            </div>
            <div className="tw:flex tw:flex-col tw:gap-1.5 tw:sm:w-52">
              <label htmlFor={loginId} className="tw:text-sm tw:font-medium">Usuário de acesso</label>
              <Input id={loginId} className="tw:h-11" value={login} maxLength={40} autoComplete="off" autoCapitalize="none" onChange={(e) => { setLogin(e.target.value); setLoginEdited(true) }} />
            </div>
            <Button type="submit" className="tw:h-11">
              <UserPlus aria-hidden="true" /> Cadastrar
            </Button>
          </form>
          <div role="alert" className="tw:mt-3 tw:empty:hidden">{error && <p className="tw:text-sm tw:text-destructive">{error}</p>}</div>
        </CardContent>
      </Card>

      {revealedPin && (
        <div role="status" className="tw:flex tw:flex-col tw:gap-2 tw:rounded-xl tw:border tw:border-primary/30 tw:bg-primary/5 tw:p-4 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between">
          <p className="tw:text-sm tw:leading-relaxed">
            Passe para <strong>{revealedPin.name}</strong>: usuário <code className="tw:font-mono">{revealedPin.login}</code> e PIN{" "}
            <code className="tw:font-mono tw:text-base tw:font-semibold tw:tracking-widest">{revealedPin.pin}</code>. O PIN não será mostrado de novo.
          </p>
          <Button type="button" variant="ghost" size="sm" onClick={() => setRevealedPin(null)}>Entendi</Button>
        </div>
      )}

      <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:gap-2 tw:p-0">
        {staff.map((member) => (
          <li key={member.id} className="tw:flex tw:flex-col tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:flex-row tw:sm:items-center tw:sm:justify-between">
            <div className="tw:flex tw:flex-col">
              <span className={`tw:font-medium ${member.active ? "" : "tw:text-muted-foreground"}`}>{member.name}</span>
              <span className="tw:font-mono tw:text-xs tw:text-muted-foreground">{member.login}</span>
            </div>
            <div className="tw:flex tw:items-center tw:gap-2">
              <label className="tw:flex tw:items-center tw:gap-2 tw:text-sm">
                <Switch checked={member.active} onChange={(e) => updateStaff(member.id, { active: e.target.checked })} aria-label={`Acesso de ${member.name}`} />
                {member.active ? "Ativo" : "Desativado"}
              </label>
              <Button type="button" variant="outline" size="sm" onClick={() => resetPin(member.id, member.name, member.login)}>
                <KeyRound aria-hidden="true" /> Novo PIN
              </Button>
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => removeStaff(member.id)} aria-label={`Remover ${member.name}`}>
                <Trash2 aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
