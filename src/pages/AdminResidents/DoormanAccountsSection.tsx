import { useId, useState } from "react"
import { Copy, KeyRound, ShieldCheck, Trash2, UserRoundPlus } from "lucide-react"
import { Card as UiCard } from "../../components/ui/card"
import { Input as UiInput } from "../../components/ui/input"
import { Button as UiButton } from "../../components/ui/button"
import { Button, Modal } from "../../components"
import { useToast } from "../../context/ToastContext"
import { useDoormanAccounts } from "../../hooks/doorman/useDoormanAccounts"
import type { DoormanAccount } from "../../types"
import { meetsPasswordPolicy, PASSWORD_POLICY_MESSAGE } from "../../utils/passwordPolicy"

const USERNAME_PATTERN = /^[a-z0-9._-]{3,30}$/

export default function DoormanAccountsSection() {
  const { showToast } = useToast()
  const { doormen, isLoading, createDoorman, removeDoorman } = useDoormanAccounts()
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [name, setName] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [removing, setRemoving] = useState<DoormanAccount | null>(null)
  const headingId = useId()
  const portariaUrl = `${window.location.origin}/portaria`

  const openCreate = () => {
    setName("")
    setUsername("")
    setPassword("")
    setIsCreateOpen(true)
  }

  const handleCreate = async () => {
    const normalizedUsername = username.trim().toLowerCase()
    if (!name.trim() || !normalizedUsername || !password) return showToast("Preencha nome, usuário e senha.", "error")
    if (!USERNAME_PATTERN.test(normalizedUsername)) return showToast("O usuário deve ter de 3 a 30 letras minúsculas, números, ponto ou hífen.", "error")
    if (!meetsPasswordPolicy(password)) return showToast(`Senha inválida. ${PASSWORD_POLICY_MESSAGE}`, "error")

    setIsSaving(true)
    try {
      await createDoorman({ name: name.trim(), username: normalizedUsername, password })
      showToast("Acesso da portaria criado. Compartilhe o usuário e a senha com o porteiro.", "success")
      setIsCreateOpen(false)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Não foi possível criar o acesso.", "error")
    } finally {
      setIsSaving(false)
    }
  }

  const handleRemove = async () => {
    if (!removing) return
    try {
      await removeDoorman(removing.id)
      showToast("Acesso removido.", "success")
      setRemoving(null)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Não foi possível remover o acesso.", "error")
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(portariaUrl)
      showToast("Link da portaria copiado.", "success")
    } catch {
      showToast(`Não foi possível copiar. O endereço é ${portariaUrl}`, "error")
    }
  }

  return (
    <UiCard as="section" aria-labelledby={headingId} className="tw:flex tw:flex-col tw:gap-4 tw:p-5">
      <header className="tw:flex tw:flex-wrap tw:items-start tw:justify-between tw:gap-3">
        <div className="tw:flex tw:flex-col tw:gap-1">
          <h3 id={headingId} className="tw:flex tw:items-center tw:gap-2 tw:text-base tw:font-semibold">
            <ShieldCheck className="tw:size-4 tw:text-primary" aria-hidden="true" />
            Portaria
          </h3>
          <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">
            Porteiros veem apenas as reservas do dia e as listas de convidados. Eles entram pelo endereço{" "}
            <button type="button" onClick={copyLink} className="tw:inline-flex tw:items-center tw:gap-1 tw:font-medium tw:text-primary tw:underline-offset-4 tw:hover:underline">
              /portaria <Copy className="tw:size-3.5" aria-hidden="true" />
              <span className="tw:sr-only">(copiar link)</span>
            </button>
          </p>
        </div>
        <Button variant="secondary" onClick={openCreate}>
          <UserRoundPlus size={14} />
          Novo porteiro
        </Button>
      </header>

      {isLoading ? (
        <p className="tw:text-sm tw:text-muted-foreground">Carregando…</p>
      ) : doormen.length === 0 ? (
        <p className="tw:rounded-lg tw:bg-muted tw:p-4 tw:text-sm tw:text-muted-foreground">Nenhum porteiro cadastrado ainda.</p>
      ) : (
        <ul className="tw:m-0 tw:flex tw:list-none tw:flex-col tw:divide-y tw:divide-border tw:rounded-lg tw:border tw:border-border tw:p-0">
          {doormen.map((doorman) => (
            <li key={doorman.id} className="tw:flex tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:py-3">
              <span className="tw:flex tw:min-w-0 tw:flex-col">
                <span className="tw:truncate tw:text-sm tw:font-medium">{doorman.name}</span>
                <span className="tw:flex tw:items-center tw:gap-1 tw:text-xs tw:text-muted-foreground">
                  <KeyRound className="tw:size-3" aria-hidden="true" />
                  {doorman.username}
                </span>
              </span>
              <UiButton variant="ghost" size="icon-sm" type="button" className="tw:text-destructive tw:hover:bg-destructive/10 tw:hover:text-destructive" aria-label={`Remover acesso de ${doorman.name}`} onClick={() => setRemoving(doorman)}>
                <Trash2 size={14} />
              </UiButton>
            </li>
          ))}
        </ul>
      )}

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)}>
        <form
          className="tw:flex tw:flex-col tw:gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            void handleCreate()
          }}
        >
          <div className="tw:flex tw:flex-col tw:gap-1 tw:pr-8">
            <h3 className="tw:text-lg tw:font-semibold">Novo porteiro</h3>
            <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">O porteiro entra com usuário e senha, sem apartamento.</p>
          </div>
          <label className="tw:flex tw:flex-col tw:gap-1.5 tw:text-sm tw:font-medium">
            Nome
            <UiInput value={name} onChange={(event) => setName(event.target.value)} maxLength={50} autoComplete="off" />
          </label>
          <label className="tw:flex tw:flex-col tw:gap-1.5 tw:text-sm tw:font-medium">
            Usuário
            <UiInput value={username} onChange={(event) => setUsername(event.target.value.toLowerCase())} maxLength={30} placeholder="ex.: jose.portaria" autoComplete="off" autoCapitalize="none" spellCheck={false} />
          </label>
          <label className="tw:flex tw:flex-col tw:gap-1.5 tw:text-sm tw:font-medium">
            Senha
            <UiInput type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} maxLength={100} autoComplete="new-password" />
            <small className="tw:text-xs tw:font-normal tw:text-muted-foreground">{PASSWORD_POLICY_MESSAGE}</small>
          </label>
          <div className="tw:flex tw:justify-end tw:gap-2">
            <Button type="button" variant="secondary" onClick={() => setIsCreateOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="primary" disabled={isSaving} isLoading={isSaving} loadingText="Criando...">Criar acesso</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={Boolean(removing)} onClose={() => setRemoving(null)}>
        <div className="tw:flex tw:flex-col tw:gap-4">
          <h3 className="tw:pr-8 tw:text-lg tw:font-semibold">Remover acesso</h3>
          <p className="tw:text-sm">
            <strong>{removing?.name}</strong> não vai mais conseguir entrar na portaria.
          </p>
          <div className="tw:flex tw:justify-end tw:gap-2">
            <Button variant="secondary" onClick={() => setRemoving(null)}>Cancelar</Button>
            <Button variant="danger" onClick={handleRemove}>Remover</Button>
          </div>
        </div>
      </Modal>
    </UiCard>
  )
}
