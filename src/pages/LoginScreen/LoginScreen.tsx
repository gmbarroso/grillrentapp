"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { Eye, EyeOff, Loader2 } from "lucide-react"
import { useAuth } from "../../context/AuthContext"
import { useLoading } from "../../context/LoadingContext"
import { useToast } from "../../context/ToastContext"
import { authBackground } from "../../components/auth/auth.styles"
import { cn } from "../../lib/utils"
import { BrandMark } from "../../components"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { normalizeOrganizationSlug } from "../../utils/organizationSlug"
import { persistOrganizationSlug } from "../../utils/organization-session"

export default function LoginScreen() {
  const [organizationSlug, setOrganizationSlug] = useState("")
  const [apartment, setApartment] = useState("")
  const [block, setBlock] = useState("1")
  const [password, setPassword] = useState("")
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const sessionReason = new URLSearchParams(location.search).get('reason')
  const { login } = useAuth()
  const { t } = useTranslation()
  const { setIsLoading } = useLoading()
  const { showToast } = useToast()
  const ONBOARDING_WELCOME_PREFIX = "onboarding_welcome_seen:"

  useEffect(() => {
    const stateMessage = (location.state as { message?: string } | null)?.message
    if (stateMessage) {
      showToast(stateMessage, "error")
      navigate(location.pathname, { replace: true })
    }
  }, [location.pathname, location.state, navigate, showToast])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (isSubmitting) return
    setIsSubmitting(true)
    setIsLoading(true)

    const formData = new FormData(e.currentTarget)
    const submittedOrganizationSlug = String(formData.get("organizationSlug") ?? organizationSlug)
    const submittedApartment = String(formData.get("apartment") ?? apartment)
    const submittedBlockRaw = String(formData.get("block") ?? block)
    const submittedPassword = String(formData.get("password") ?? password)

    const blockNumber = Number.parseInt(submittedBlockRaw, 10) || 1
    const validBlock = blockNumber > 2 ? 2 : blockNumber < 1 ? 1 : blockNumber

    try {
      const normalizedOrganizationSlug = normalizeOrganizationSlug(submittedOrganizationSlug)

      if (!normalizedOrganizationSlug) {
        showToast(t("Login.InvalidCondominiumCode"), "error")
        return
      }

      const result = await login(normalizedOrganizationSlug, submittedApartment, validBlock, submittedPassword)
      if (result.success) {
        if (typeof window !== "undefined") {
          const keysToRemove: string[] = []
          for (let index = 0; index < window.sessionStorage.length; index += 1) {
            const key = window.sessionStorage.key(index)
            if (key?.startsWith(ONBOARDING_WELCOME_PREFIX)) {
              keysToRemove.push(key)
            }
          }
          keysToRemove.forEach((key) => window.sessionStorage.removeItem(key))
        }
        persistOrganizationSlug(normalizedOrganizationSlug)
        navigate("/dashboard")
      } else {
        const isInvalidSlug = result.errorCode === "INVALID_CONDOMINIUM_CODE"
        const message = result.errorCode === "SESSION_CONFIRMATION_FAILED" && result.errorMessage
          ? result.errorMessage
          : isInvalidSlug ? t("Login.InvalidCondominiumCode") : t("Login.Error")
        showToast(message, "error")
      }
    } catch (err) {
      console.error("Login error:", err)
      showToast(t("Login.Error"), "error")
    } finally {
      setIsLoading(false)
      setIsSubmitting(false)
    }
  }

  return (
    <section className={cn("shadcn-pilot tw:relative tw:flex tw:min-h-dvh tw:items-center tw:justify-center tw:overflow-hidden tw:p-5", authBackground)} aria-labelledby="login-title">
      <div className="tw:relative tw:z-10 tw:flex tw:w-full tw:flex-col tw:items-center tw:gap-5">
        <BrandMark />
        <Card className="tw:w-full tw:max-w-[420px] tw:gap-6 tw:shadow-lg tw:shadow-primary/5">
          <CardHeader className="tw:gap-2 tw:text-center">
            <CardTitle>
              <h1 id="login-title" className="tw:text-2xl tw:font-semibold tw:tracking-tight">Bem-vindo</h1>
            </CardTitle>
            <CardDescription>Entre com os dados do seu condomínio</CardDescription>
          </CardHeader>
          <CardContent>
            {(sessionReason === 'inactivity' || sessionReason === 'expired') && (
              <p role="status" className="tw:mb-4 tw:rounded-lg tw:bg-secondary tw:p-3 tw:text-sm">
                {sessionReason === 'inactivity'
                  ? 'Sua sessão foi encerrada após 15 minutos sem atividade. Entre novamente para continuar.'
                  : 'Sua sessão expirou ou não é mais válida. Entre novamente para continuar.'}
              </p>
            )}
            <form className="tw:flex tw:flex-col tw:gap-4" onSubmit={handleSubmit} autoComplete="on" aria-busy={isSubmitting}>
              <div className="tw:space-y-2">
                <label htmlFor="organizationSlug" className="tw:block tw:text-sm tw:font-semibold">Código do condomínio</label>
                <Input
                  id="organizationSlug"
                  name="organizationSlug"
                  className="tw:h-11 tw:uppercase"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="# Código do condomínio"
                  value={organizationSlug}
                  onChange={(e) => setOrganizationSlug(e.target.value)}
                  required
                />
              </div>
              <div className="tw:grid tw:grid-cols-1 tw:gap-4 tw:min-[521px]:grid-cols-[minmax(0,1fr)_94px]">
                <div className="tw:space-y-2">
                  <label htmlFor="apartment" className="tw:block tw:text-sm tw:font-semibold">Apartamento</label>
                  <Input
                    id="apartment"
                    name="apartment"
                    className="tw:h-11"
                    type="text"
                    autoComplete="username"
                    placeholder={t("Login.Apartment")}
                    value={apartment}
                    onChange={(e) => setApartment(e.target.value)}
                    required
                  />
                </div>
                <div className="tw:space-y-2">
                  <label htmlFor="block" className="tw:block tw:text-sm tw:font-semibold">Bloco</label>
                  <Input
                    id="block"
                    name="block"
                    className="tw:h-11"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder={t("Login.Block")}
                    value={block}
                    onChange={(e) => setBlock(e.target.value.replace(/\D/g, ""))}
                    onBlur={() => {
                      const num = Number.parseInt(block) || 1
                      setBlock(num > 2 ? "2" : num < 1 ? "1" : num.toString())
                    }}
                    required
                  />
                </div>
              </div>
              <div className="tw:space-y-2">
                <div className="tw:flex tw:items-center tw:justify-between tw:gap-2">
                  <label htmlFor="password" className="tw:text-sm tw:font-semibold">Senha</label>
                  <Button type="button" variant="link" size="sm" className="tw:h-auto tw:px-0 tw:py-0 tw:text-xs" onClick={() => navigate("/forgot-password")}>
                    Esqueceu a senha?
                  </Button>
                </div>
                <div className="tw:relative">
                  <Input
                    id="password"
                    name="password"
                    className="tw:h-11 tw:pr-12"
                    type={isPasswordVisible ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder={t("Login.Password")}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="tw:absolute tw:right-1 tw:top-1/2 tw:-translate-y-1/2 tw:text-muted-foreground"
                    onClick={() => setIsPasswordVisible((value) => !value)}
                    aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
                    aria-pressed={isPasswordVisible}
                    aria-controls="password"
                  >
                    {isPasswordVisible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </Button>
                </div>
              </div>
              <Button className="tw:h-11 tw:w-full" type="submit" disabled={isSubmitting} aria-busy={isSubmitting}>
                {isSubmitting && <Loader2 className="tw:animate-spin" aria-hidden="true" />}
                {isSubmitting ? "Entrando" : "Entrar"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <div className="tw:flex tw:w-full tw:max-w-[420px] tw:flex-col tw:items-center tw:gap-2 tw:text-center">
          <p className="tw:m-0 tw:text-sm tw:text-muted-foreground">É síndico ou administrador e ainda não tem acesso?</p>
          <Button type="button" className="tw:h-11 tw:w-full tw:bg-[#16824B] tw:text-white tw:hover:bg-[#11683C]" onClick={() => navigate("/signup")}>
            Cadastrar meu condomínio
          </Button>
          <p className="tw:m-0 tw:text-sm tw:text-muted-foreground">Comece com 15 dias grátis.</p>
        </div>
        <p className="tw:m-0 tw:text-center tw:text-sm tw:text-muted-foreground">Sistema de Gestão Condominial</p>
      </div>
    </section>
  )
}
