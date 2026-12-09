import { Card as UiCard } from "../../components/ui/card"
import { Input as UiInput } from "../../components/ui/input"
import { NativeSelect as UiNativeSelect } from "../../components/ui/native-select"
import { Textarea as UiTextarea } from "../../components/ui/textarea"
import { Badge as UiBadge } from "../../components/ui/badge"
import { Button as UiButton } from "../../components/ui/button"
import { CalendarDays, CreditCard, ListChecks, Plus, Settings2 } from "lucide-react"
import { useUpdateResourceRules } from "../../hooks/resource/useUpdateResourceRules"
import { formatCurrencyCents } from "../../utils/booking-status"
import { GUEST_LIST_FEATURE_ENABLED } from "../../utils/features"
import ResourceAccessRulesFields, { centsToFeeText, EMPTY_ACCESS_RULES, parseFeeToCents, type ResourceAccessRules } from "./ResourceAccessRulesFields"
import { useMemo, useState } from "react"
import { AdminCardsPageSkeleton, Button, Modal } from "../../components"
import { useAllResources } from "../../hooks/resource/useAllResources"
import { useCreateResource } from "../../hooks/resource/useCreateResource"
import { useAuth } from "../../context/AuthContext"
import { useToast } from "../../context/ToastContext"
import type { Resource } from "../../types"
import { styles as uiStyles } from "./AdminResources.styles"

const DESCRIPTION_MAX_LENGTH = 160

const AdminResources = () => {
  const { token } = useAuth()
  const { showToast } = useToast()
  const { data: resources, isLoading, fetchResources } = useAllResources(token ?? "")
  const { createResource, isLoading: isCreatingResource } = useCreateResource(token ?? "")

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [name, setName] = useState("")
  const [type, setType] = useState<"hourly" | "daily">("hourly")
  const [description, setDescription] = useState("")
  const [accessRules, setAccessRules] = useState<ResourceAccessRules>(EMPTY_ACCESS_RULES)
  const [rulesResource, setRulesResource] = useState<Resource | null>(null)
  const [editingRules, setEditingRules] = useState<ResourceAccessRules>(EMPTY_ACCESS_RULES)
  const { updateRules, isSaving: isSavingRules } = useUpdateResourceRules()
  const showAccessRules = GUEST_LIST_FEATURE_ENABLED

  const openRulesModal = (resource: Resource) => {
    setRulesResource(resource)
    setEditingRules({ requiresGuestList: Boolean(resource.requiresGuestList), feeText: centsToFeeText(resource.bookingFeeCents) })
  }

  const handleSaveRules = async () => {
    if (!rulesResource) return
    const bookingFeeCents = parseFeeToCents(editingRules.feeText)
    if (bookingFeeCents === null) {
      showToast("Informe uma taxa válida, por exemplo 50,00 (máximo R$ 1.000,00).", "error")
      return
    }
    try {
      await updateRules(rulesResource.id, { requiresGuestList: editingRules.requiresGuestList, bookingFeeCents })
      await fetchResources()
      showToast("Regras salvas. Valem para as próximas reservas.", "success")
      setRulesResource(null)
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Não foi possível salvar as regras.", "error")
    }
  }

  const remainingDescriptionChars = useMemo(
    () => DESCRIPTION_MAX_LENGTH - description.length,
    [description.length],
  )

  const resetForm = () => {
    setName("")
    setType("hourly")
    setDescription("")
    setAccessRules(EMPTY_ACCESS_RULES)
  }

  const closeModal = () => {
    setIsCreateModalOpen(false)
    resetForm()
  }

  const handleCreateResource = async () => {
    const trimmedName = name.trim()
    const trimmedDescription = description.trim()

    if (!trimmedName) {
      showToast("Informe o nome do recurso.", "error")
      return
    }

    if (trimmedDescription.length > DESCRIPTION_MAX_LENGTH) {
      showToast(`A descrição deve ter no máximo ${DESCRIPTION_MAX_LENGTH} caracteres.`, "error")
      return
    }

    const includeRules = showAccessRules && type === "daily"
    const bookingFeeCents = includeRules ? parseFeeToCents(accessRules.feeText) : 0
    if (bookingFeeCents === null) {
      showToast("Informe uma taxa válida, por exemplo 50,00 (máximo R$ 1.000,00).", "error")
      return
    }

    try {
      await createResource({
        name: trimmedName,
        type,
        ...(trimmedDescription ? { description: trimmedDescription } : {}),
        ...(includeRules ? { requiresGuestList: accessRules.requiresGuestList, bookingFeeCents } : {}),
      })
      await fetchResources()
      showToast("Recurso criado com sucesso.", "success")
      closeModal()
    } catch (error) {
      console.error("Error creating resource:", error)
      showToast("Não foi possível criar o recurso.", "error")
    }
  }

  if (isLoading) return <AdminCardsPageSkeleton />

  return (
    <div className={uiStyles("admin-resources-page")}>
      <header className={uiStyles("admin-page-heading with-action")}>
        <div>
          <h2>Recursos</h2>
          <p>Gerencie os recursos disponíveis para reserva pelos moradores</p>
        </div>

        <Button variant="primary" onClick={() => setIsCreateModalOpen(true)}>
          <Plus size={14} />
          Novo Recurso
        </Button>
      </header>

      <section className={uiStyles("resources-grid")}>
        {(resources ?? []).map((resource: Resource) => {
          const isHourly = resource.type === "hourly"
          return (
            <UiCard as="article" key={resource.id} className={uiStyles("resource-card")}>
              <header>
                <div className={uiStyles("resource-title-block")}>
                  <span className={uiStyles("resource-icon-box")}>
                    <CalendarDays size={14} />
                  </span>
                  <div>
                    <h3>{resource.name}</h3>
                  </div>
                </div>
                <small>{isHourly ? "Por hora" : "Dia inteiro"}</small>
              </header>

              <p className={uiStyles("resource-description")}>
                {resource.description?.trim() || (isHourly ? "Recurso com reserva por faixa de horário" : "Recurso com reserva por dia completo")}
              </p>

              {showAccessRules && !isHourly && (
                <div className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-2 tw:border-t tw:border-border tw:pt-3">
                  <div className="tw:flex tw:flex-wrap tw:gap-1.5">
                    {resource.requiresGuestList && <UiBadge variant="outline"><ListChecks aria-hidden="true" />Lista de convidados</UiBadge>}
                    {(resource.bookingFeeCents ?? 0) > 0 && <UiBadge variant="outline"><CreditCard aria-hidden="true" />Taxa {formatCurrencyCents(resource.bookingFeeCents ?? 0)}</UiBadge>}
                    {!resource.requiresGuestList && !(resource.bookingFeeCents ?? 0) && <span className="tw:text-xs tw:text-muted-foreground">Sem lista e sem taxa</span>}
                  </div>
                  <UiButton type="button" variant="ghost" size="sm" onClick={() => openRulesModal(resource)}>
                    <Settings2 aria-hidden="true" />Regras de acesso
                  </UiButton>
                </div>
              )}
            </UiCard>
          )
        })}
      </section>

      <Modal isOpen={isCreateModalOpen} onClose={closeModal} wide>
        <div className={uiStyles("resource-modal")}>
          <h3>Novo Recurso</h3>

          <div className={uiStyles("resource-modal-grid")}>
            <label>
              Nome
              <UiInput
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex.: Salão de Festas"
                maxLength={80}
              />
            </label>

            <label>
              Tipo de Reserva
              <UiNativeSelect value={type} onChange={(event) => setType(event.target.value as "hourly" | "daily")}>
                <option value="hourly">Por hora</option>
                <option value="daily">Dia inteiro</option>
              </UiNativeSelect>
            </label>
          </div>

          <label>
            Descrição
            <UiTextarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Descreva o recurso, capacidade, regras etc."
              maxLength={DESCRIPTION_MAX_LENGTH}
              rows={4}
            />
          </label>

          <small className={uiStyles("description-counter")}>{remainingDescriptionChars} caracteres restantes</small>

          {showAccessRules && type === "daily" && <ResourceAccessRulesFields value={accessRules} onChange={setAccessRules} />}

          <div className={uiStyles("resource-modal-actions")}>
            <Button variant="secondary" onClick={closeModal}>
              Cancelar
            </Button>
            <Button variant="primary" onClick={handleCreateResource} disabled={isCreatingResource}>
              Criar Recurso
            </Button>
          </div>
        </div>
      </Modal>

      {showAccessRules && (
        <Modal isOpen={Boolean(rulesResource)} onClose={() => setRulesResource(null)}>
          <div className="tw:flex tw:flex-col tw:gap-4">
            <div className="tw:flex tw:flex-col tw:gap-1 tw:pr-8">
              <h3 className="tw:text-lg tw:font-semibold">{rulesResource?.name}</h3>
              <p className="tw:text-sm tw:leading-relaxed tw:text-muted-foreground">As mudanças valem para novas reservas. Reservas já feitas mantêm as regras de quando foram criadas.</p>
            </div>
            <ResourceAccessRulesFields value={editingRules} onChange={setEditingRules} />
            <div className="tw:flex tw:justify-end tw:gap-2">
              <Button variant="secondary" onClick={() => setRulesResource(null)}>Cancelar</Button>
              <Button variant="primary" onClick={handleSaveRules} disabled={isSavingRules} isLoading={isSavingRules} loadingText="Salvando...">Salvar regras</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default AdminResources
