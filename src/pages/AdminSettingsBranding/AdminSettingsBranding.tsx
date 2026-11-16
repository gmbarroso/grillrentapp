import { Card as UiCard } from "../../components/ui/card"
import { Switch } from "../../components/ui/switch"
import { Input as UiInput } from "../../components/ui/input"
import { Textarea as UiTextarea } from "../../components/ui/textarea"
import { useEffect, useMemo, useState } from "react"
import { Building2, Clock3, Mail, MapPin, Phone, Undo2 } from "lucide-react"
import { Link } from "react-router-dom"
import { Button, ImageDropzone, SettingsFormPageSkeleton } from "../../components"
import { useToast } from "../../context/ToastContext"
import { useOrganizationSettings } from "../../hooks/organization/useOrganizationSettings"
import { styles as uiStyles } from "./AdminSettingsBranding.styles"

interface BrandingFormState {
  showNameInSidebar: boolean
  name: string
  address: string
  email: string
  phone: string
  businessHours: string
  logoUrl: string | null
}

const DEFAULT_FORM: BrandingFormState = {
  showNameInSidebar: true,
  name: "",
  address: "",
  email: "",
  phone: "",
  businessHours: "",
  logoUrl: null,
}

const AdminSettingsBranding = () => {
  const { showToast } = useToast()
  const { organization, isLoading, updateOrganization } = useOrganizationSettings()
  const [form, setForm] = useState<BrandingFormState>(DEFAULT_FORM)
  const [isSaving, setIsSaving] = useState(false)
  const [nameError, setNameError] = useState("")

  const loadedForm = useMemo<BrandingFormState>(() => ({
    showNameInSidebar: organization?.showNameInSidebar ?? true,
    name: organization?.name || "",
    address: organization?.address || "",
    email: organization?.email || "",
    phone: organization?.phone || "",
    businessHours: organization?.businessHours || "",
    logoUrl: organization?.logoUrl || null,
  }), [organization])

  useEffect(() => {
    setForm(loadedForm)
    setNameError("")
  }, [loadedForm])

  const handleSave = async () => {
    const name = form.name.trim()
    if (name.length < 2 || name.length > 120) {
      setNameError("Informe um nome com 2 a 120 caracteres.")
      return
    }
    setNameError("")
    setIsSaving(true)
    try {
      await updateOrganization({
        name,
        showNameInSidebar: form.showNameInSidebar,
        address: form.address,
        email: form.email,
        phone: form.phone,
        businessHours: form.businessHours,
        logoUrl: form.logoUrl,
      })
      showToast("Identidade salva com sucesso.", "success")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Não foi possível salvar a identidade."
      showToast(message, "error")
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <SettingsFormPageSkeleton />
  }

  return (
    <div className={uiStyles("admin-branding-page")}>
      <Link to="/admin/settings" className={uiStyles("settings-back-link")}>
        <Undo2 size={14} />
        Configurações
      </Link>

      <header className={uiStyles("admin-page-heading")}>
        <h2>Identidade</h2>
        <p>Personalize o nome do condomínio, logotipo e dados de contato</p>
      </header>

      <UiCard as="section" className={uiStyles("branding-card")}>
        <header>
          <span className={uiStyles("settings-icon blue")}>
            <Building2 size={15} />
          </span>
          <div>
            <h3>Dados do Condomínio</h3>
            <p>Essas informações aparecem no menu lateral e na página de contato</p>
          </div>
        </header>

        <div className={uiStyles("logo-row")}>
          <ImageDropzone
            imageUrl={form.logoUrl}
            onImageChange={(logoUrl) => setForm((prev) => ({ ...prev, logoUrl }))}
            onImageRemove={() => {
              setForm((prev) => ({ ...prev, logoUrl: null }))
              showToast("Logotipo removido.", "success")
            }}
            onError={(message) => showToast(message, "error")}
            helperText="PNG, JPG ou SVG. Recomendado 200x200px."
            disabled={isLoading || isSaving}
          />
        </div>

        <div className={uiStyles("branding-form-grid")}>
          <label>
            <span><Building2 size={13} />Nome do Condomínio *</span>
            <UiInput
              value={form.name}
              required
              minLength={2}
              maxLength={120}
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? "branding-name-error" : "branding-name-help"}
              onChange={(event) => {
                setForm((prev) => ({ ...prev, name: event.target.value }))
                setNameError("")
              }}
              disabled={isLoading || isSaving}
            />
            <small id="branding-name-help">O nome é obrigatório para identificar o condomínio.</small>
            {nameError && <small id="branding-name-error" className={uiStyles("branding-field-error")} role="alert">{nameError}</small>}
          </label>

          <label className={uiStyles("branding-visibility-toggle")}>
            <span>Exibir nome no menu lateral</span>
            <Switch
              checked={form.showNameInSidebar}
              onChange={(event) => setForm((prev) => ({ ...prev, showNameInSidebar: event.target.checked }))}
              disabled={isLoading || isSaving}
              aria-describedby="branding-sidebar-help"
            />
            <small id="branding-sidebar-help">Desative para mostrar apenas o logotipo.</small>
          </label>

          <label className={uiStyles("full")}>
            <span><MapPin size={13} />Endereço</span>
            <UiTextarea
              rows={2}
              value={form.address}
              onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
              disabled={isLoading || isSaving}
            />
          </label>

          <label>
            <span><Mail size={13} />E-mail</span>
            <UiInput
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              disabled={isLoading || isSaving}
            />
          </label>

          <label>
            <span><Phone size={13} />Telefone</span>
            <UiInput
              value={form.phone}
              onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
              disabled={isLoading || isSaving}
            />
          </label>

          <label className={uiStyles("full")}>
            <span><Clock3 size={13} />Horário de Funcionamento</span>
            <UiInput
              value={form.businessHours}
              onChange={(event) => setForm((prev) => ({ ...prev, businessHours: event.target.value }))}
              disabled={isLoading || isSaving}
            />
          </label>
        </div>

        <footer>
          <Button
            variant="secondary"
            onClick={() => {
              setForm(loadedForm)
              setNameError("")
              showToast("Alterações descartadas.", "success")
            }}
            disabled={isLoading || isSaving}
          >
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={isLoading || isSaving}>
            {isSaving ? "Salvando..." : "Salvar Identidade"}
          </Button>
        </footer>
      </UiCard>
    </div>
  )
}

export default AdminSettingsBranding
