import ContractCopies from './ContractCopies'
import { MyPlanCard } from "./MyPlanCard"
import { useOrganizationSettings } from "../../hooks/organization/useOrganizationSettings"
import { Card as UiCard } from "../../components/ui/card"
import { Bell, Building2, ChevronRight, Mail, MessageSquareText, Palette, Shield } from "lucide-react"
import { Link } from "react-router-dom"
import { useEffect, useState } from "react"
import { fetchWithAuthHandling, getApiBaseUrl } from "../../utils/api"
import { getWhatsappHealth, whatsappHealthLabels, type WhatsappHealth } from "../../utils/whatsapp-health"
import { styles as uiStyles } from "./AdminSettings.styles"

const AdminSettings = () => {
  const { organization } = useOrganizationSettings()
  const [whatsappHealth, setWhatsappHealth] = useState<WhatsappHealth>("loading")
  const [contactEmailStatus, setContactEmailStatus] = useState<"in_app_only" | "active" | "invalid">("in_app_only")
  const API_BASE_URL = getApiBaseUrl()

  useEffect(() => {
    let cancelled = false
    const loadWhatsappStatus = async () => {
      try {
        const response = await fetchWithAuthHandling(`${API_BASE_URL}/whatsapp/settings`)
        if (!response.ok) throw new Error("Não foi possível consultar o WhatsApp")
        const settings = (await response.json()) as { status?: string; noticeGroupJid?: string | null }
        let groups: { groupJid: string }[] | null = null
        if (settings.status === "connected") {
          try {
            const groupsResponse = await fetchWithAuthHandling(`${API_BASE_URL}/whatsapp/settings/groups`)
            if (!groupsResponse.ok) throw new Error("Não foi possível sincronizar os grupos")
            const payload = await groupsResponse.json()
            if (!Array.isArray(payload)) throw new Error("Lista de grupos inválida")
            groups = payload
          } catch {
            // A conexão salva não garante que a integração esteja funcionando agora.
          }
        }
        if (!cancelled) setWhatsappHealth(getWhatsappHealth(settings, groups))
      } catch {
        if (!cancelled) setWhatsappHealth("unavailable")
      }
    }
    const loadContactStatus = async () => {
      try {
        const response = await fetchWithAuthHandling(`${API_BASE_URL}/messages/settings/contact-email`)
        if (!response.ok) return
        const data = await response.json() as { deliveryMode?: string; canSendEmail?: boolean }
        if (!cancelled) setContactEmailStatus(data.deliveryMode === "in_app_only" ? "in_app_only" : data.canSendEmail ? "active" : "invalid")
      } catch {
        if (!cancelled) setContactEmailStatus("in_app_only")
      }
    }
    void loadWhatsappStatus()
    void loadContactStatus()
    return () => { cancelled = true }
  }, [API_BASE_URL])

  return (
    <div className={uiStyles("admin-settings-page")}>
      <header className={uiStyles("admin-page-heading")}>
        <h2>Configurações</h2>
        <p>Gerencie os dados do condomínio, as integrações e seu plano</p>
      </header>

      <section className={uiStyles("admin-settings-grid")}>
        <UiCard as="article" className={uiStyles("settings-card")}>
          <h3>Recebimentos de reservas</h3>
          <p>Conecte a conta do condomínio e configure preço, prazo e cancelamento dos recursos.</p>
          <Link to="/admin/reservation-payments">Configurar recebimentos →</Link>
        </UiCard>

        <UiCard as="article" className={uiStyles("settings-card active")}>
          <div className={uiStyles("settings-card-head")}>
            <span className={uiStyles("settings-icon blue")}>
              <Building2 size={15} />
            </span>
          </div>
          <h3>Identidade</h3>
          <p>Nome, logotipo, endereço e dados de contato</p>
          <Link to="/admin/settings/identity" className={uiStyles("settings-link")}>
            Configurar <ChevronRight size={14} />
          </Link>
        </UiCard>

        <MyPlanCard organization={organization} />

        <UiCard as="article" className={uiStyles("settings-card active")}>
          <div className={uiStyles("settings-card-head")}>
            <span className={uiStyles("settings-icon green")}>
              <MessageSquareText size={15} />
            </span>
            <small className={uiStyles(`status-chip ${whatsappHealth}`)}>
              {whatsappHealthLabels[whatsappHealth]}
            </small>
          </div>
          <h3>Integração WhatsApp</h3>
          <p>Conecte a Evolution API e mapeie os grupos da sua organização</p>
          <Link to="/admin/settings/whatsapp" className={uiStyles("settings-link")}>
            Configurar <ChevronRight size={14} />
          </Link>
        </UiCard>

        <UiCard as="article" className={uiStyles("settings-card active")}>
          <div className={uiStyles("settings-card-head")}>
            <span className={uiStyles("settings-icon cyan")}>
              <Mail size={15} />
            </span>
            <small
              className={uiStyles(`status-chip ${
                contactEmailStatus === "active" ? "connected" : contactEmailStatus === "invalid" ? "disconnected" : "soon"
              }`)}
            >
              {contactEmailStatus === "active" ? "E-mail ativo" : contactEmailStatus === "invalid" ? "Requer ajustes" : "Apenas no app"}
            </small>
          </div>
          <h3>Entrega de E-mail de Contato</h3>
          <p>Regras por organização para apenas no app ou app + e-mail</p>
          <Link to="/admin/settings/contact-email" className={uiStyles("settings-link")}>
            Configurar <ChevronRight size={14} />
          </Link>
        </UiCard>

        <UiCard as="article" className={uiStyles("settings-card disabled")}>
          <div className={uiStyles("settings-card-head")}>
            <span className={uiStyles("settings-icon yellow")}>
              <Bell size={15} />
            </span>
            <small className={uiStyles("status-chip soon")}>Em breve</small>
          </div>
          <h3>Notificações</h3>
          <p>Preferências de envio de avisos e alertas automáticos</p>
        </UiCard>

        <UiCard as="article" className={uiStyles("settings-card disabled")}>
          <div className={uiStyles("settings-card-head")}>
            <span className={uiStyles("settings-icon cyan")}>
              <Palette size={15} />
            </span>
            <small className={uiStyles("status-chip soon")}>Em breve</small>
          </div>
          <h3>Aparência</h3>
          <p>Cores, temas e personalização visual do sistema</p>
        </UiCard>

        <UiCard as="article" className={uiStyles("settings-card disabled")}>
          <div className={uiStyles("settings-card-head")}>
            <span className={uiStyles("settings-icon red")}>
              <Shield size={15} />
            </span>
            <small className={uiStyles("status-chip soon")}>Em breve</small>
          </div>
          <h3>Segurança</h3>
          <p>Políticas de senha, sessões ativas e permissões</p>
        </UiCard>
      </section>
      <ContractCopies />
    </div>
  )
}

export default AdminSettings
