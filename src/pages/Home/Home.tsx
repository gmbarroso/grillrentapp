"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { ArrowRight, Bell, CalendarDays, Loader2 } from "lucide-react"
import { useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContext"
import {
  DashboardHomeSkeleton,
  NoticeCarousel,
  QuickActionCard,
} from "../../components"
import { useAllBookings } from "../../hooks/booking/useAllBookings"
import { useAllNotices } from "../../hooks/notice/useAllNotices"
import { isNoticeUnread, useNoticeUnreadState } from "../../hooks/notice/useNoticeReadTracking"
import { useToast } from "../../context/ToastContext"
import { extractApiErrorMessage, fetchWithAuthHandling, getApiBaseUrl, handleApiError } from "../../utils/api"
import { compareBookingStartAsc, isBookingForCurrentUser, isUpcomingBooking } from "../../utils/booking-visibility"
import { Button } from "../../components/ui/button"
import { Badge } from "../../components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../../components/ui/dialog"
import DashboardBookings from "./DashboardBookings"
import { TrialNotice } from "./TrialNotice"

const API_BASE_URL = getApiBaseUrl()
const CURRENT_FIRST_ACCESS_TOUR_VERSION = 4
const TOUR_CALLOUT_MAX_WIDTH = 340

type TourAnchor = "quick-reserve" | "next-bookings" | "notices" | "sidebar-toggle" | "theme-panel" | null

interface FirstAccessTourStep {
  title: string
  description: string
  anchor: TourAnchor
  previewRoute?: "/mybookeddates" | "/profile" | "/contact"
}

const FIRST_ACCESS_TOUR_STEPS = [
  {
    title: "Bem-vindo ao painel",
    description: "Aqui você acompanha suas informações principais e acessa as ações rápidas.",
    anchor: null,
  },
  {
    title: "Mostrar e ocultar menu",
    description: "Use este botão para recolher ou expandir a barra lateral e ganhar mais espaço na tela.",
    anchor: "sidebar-toggle",
  },
  {
    title: "Trocar tema",
    description: "No menu lateral, use os botões de tema para alternar entre claro, escuro ou automático.",
    anchor: "theme-panel",
  },
  {
    title: "Nova reserva",
    description: "Em Minhas reservas, recursos por hora reservam faixa de horário e recursos dia inteiro reservam o dia completo.",
    anchor: "quick-reserve",
  },
  {
    title: "Minhas próximas reservas",
    description: "Aqui você vê suas reservas futuras. Na página /mybookeddates você também pode cancelar reservas quando necessário.",
    anchor: "next-bookings",
  },
  {
    title: "Avisos e comunicação",
    description: "Veja avisos recentes no painel e acesse Contato para falar com a administração.",
    anchor: "notices",
  },
  {
    title: "Página Minhas reservas",
    description: "Em /mybookeddates você faz novas reservas e acompanha suas reservas ativas para remover com confirmação.",
    anchor: null,
    previewRoute: "/mybookeddates",
  },
  {
    title: "Página de perfil",
    description: "Em /profile você atualiza nome e email, altera senha e pode repetir o tour de boas-vindas.",
    anchor: null,
    previewRoute: "/profile",
  },
  {
    title: "Página Contato",
    description: "Em /contact você envia reclamações, sugestões e dúvidas para a administração, identificadas com seu email validado.",
    anchor: null,
    previewRoute: "/contact",
  },
  {
    title: "Tour concluído",
    description: "Pronto. Agora você conhece o principal do app e pode começar a usar normalmente.",
    anchor: null,
  },
] as const satisfies readonly FirstAccessTourStep[]

const Home = () => {
  const { user, onboarding, tour, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { showToast } = useToast()
  const [isTourOpen, setIsTourOpen] = useState(false)
  const [tourStepIndex, setTourStepIndex] = useState(0)
  const [isPersistingTour, setIsPersistingTour] = useState(false)
  const [tourAnchorRect, setTourAnchorRect] = useState<DOMRect | null>(null)
  const newReservationCardRef = useRef<HTMLDivElement | null>(null)
  const nextBookingsRef = useRef<HTMLDivElement | null>(null)
  const noticesCardRef = useRef<HTMLDivElement | null>(null)

  const {
    bookings,
    isLoading: isLoadingBookings,
    isError: bookingsError,
  } = useAllBookings({ initialLimit: 200 })
  const { notices, isLoading: isLoadingNotices, isError: noticesError } = useAllNotices()
  const { lastSeenNoticesAt } = useNoticeUnreadState()

  useEffect(() => {
    if (bookingsError) {
      showToast("Erro ao carregar as reservas. Por favor, tente novamente.", "error")
    }
  }, [bookingsError, showToast])

  useEffect(() => {
    if (noticesError) {
      showToast("Erro ao carregar os avisos. Por favor, tente novamente.", "error")
    }
  }, [noticesError, showToast])

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search)
    const isOnboardingDone = !onboarding.onboardingRequired
    if (!isOnboardingDone) return

    const hasCompletedTour = (tour.firstAccessTourVersionCompleted ?? 0) >= CURRENT_FIRST_ACCESS_TOUR_VERSION
    const forceStartTour = searchParams.get("startTour") === "1"
    if (!forceStartTour && isTourOpen) return
    if (!forceStartTour && hasCompletedTour) return

    const forcedStep = Number(searchParams.get("tourStep") ?? "0")
    const normalizedStep = Number.isInteger(forcedStep) && forcedStep >= 0 && forcedStep < FIRST_ACCESS_TOUR_STEPS.length
      ? forcedStep
      : 0

    setTourStepIndex(forceStartTour ? normalizedStep : 0)
    setIsTourOpen(true)

    if (forceStartTour) {
      navigate("/dashboard", { replace: true })
    }
  }, [isTourOpen, location.search, navigate, onboarding.onboardingRequired, tour.firstAccessTourVersionCompleted])

  const upcomingBookings = useMemo(() => {
    const now = new Date()

    return [...bookings]
      .filter((booking) => isBookingForCurrentUser(booking, user))
      .filter((booking) => isUpcomingBooking(booking, now))
      .sort(compareBookingStartAsc)
      .slice(0, 4)
  }, [bookings, user])

  const recentNotices = useMemo(
    () =>
      [...notices]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 3),
    [notices],
  )
  const unreadRecentNoticeIds = useMemo(
    () =>
      new Set(
        recentNotices
          .filter((notice) => isNoticeUnread(notice.createdAt, lastSeenNoticesAt))
          .map((notice) => notice.id),
      ),
    [lastSeenNoticesAt, recentNotices],
  )

  const isLoadingDashboard = isLoadingBookings || isLoadingNotices
  const isLastTourStep = tourStepIndex === FIRST_ACCESS_TOUR_STEPS.length - 1
  const currentTourStep: FirstAccessTourStep = FIRST_ACCESS_TOUR_STEPS[tourStepIndex]
  const isTourCalloutStep = isTourOpen && tourStepIndex > 0
  const hasTourAnchor = currentTourStep.anchor !== null
  const hasResolvedTourAnchor = hasTourAnchor && Boolean(tourAnchorRect)

  useEffect(() => {
    if (!isTourOpen) return
    if (!currentTourStep.previewRoute) return
    navigate(`${currentTourStep.previewRoute}?startTour=1&tourStep=${tourStepIndex}`, { replace: true })
  }, [currentTourStep.previewRoute, isTourOpen, navigate, tourStepIndex])

  useEffect(() => {
    if (!isTourCalloutStep) {
      setTourAnchorRect(null)
      return
    }

    const getTarget = (anchor: TourAnchor) => {
      if (anchor === "quick-reserve") return newReservationCardRef.current
      if (anchor === "next-bookings") return nextBookingsRef.current
      if (anchor === "notices") return noticesCardRef.current
      if (anchor === "sidebar-toggle") return document.querySelector<HTMLElement>('[data-tour-target="sidebar-toggle"]')
      if (anchor === "theme-panel") return document.querySelector<HTMLElement>('[data-tour-target="theme-panel"]')
      return null
    }

    const updateAnchor = () => {
      if (currentTourStep.anchor === "theme-panel") {
        const maybeThemePanel = getTarget("theme-panel")
        if (!maybeThemePanel) {
          const sidebarToggle = getTarget("sidebar-toggle")
          sidebarToggle?.dispatchEvent(new MouseEvent("click", { bubbles: true }))
        } else {
          maybeThemePanel.scrollIntoView({ block: "center", inline: "nearest" })
        }
      }

      const target = getTarget(currentTourStep.anchor)
      setTourAnchorRect(target ? target.getBoundingClientRect() : null)
    }

    updateAnchor()
    if (currentTourStep.anchor === "theme-panel") {
      window.setTimeout(updateAnchor, 140)
    }
    window.addEventListener("resize", updateAnchor)
    window.addEventListener("scroll", updateAnchor, true)

    return () => {
      window.removeEventListener("resize", updateAnchor)
      window.removeEventListener("scroll", updateAnchor, true)
    }
  }, [currentTourStep.anchor, isTourCalloutStep, tourStepIndex])

  const tourCalloutPosition = useMemo(() => {
    const viewportWidth = typeof window === "undefined" ? 1280 : window.innerWidth
    const viewportHeight = typeof window === "undefined" ? 800 : window.innerHeight
    const width = Math.min(TOUR_CALLOUT_MAX_WIDTH, viewportWidth - 24)
    const estimatedHeight = 230

    if (!tourAnchorRect) {
      return {
        style: {
          width,
          left: (viewportWidth - width) / 2,
          top: Math.max(16, viewportHeight * 0.25),
        },
        placement: "below" as const,
      }
    }

    const left = Math.min(
      Math.max(12, tourAnchorRect.left + (tourAnchorRect.width - width) / 2),
      viewportWidth - width - 12,
    )
    const shouldPlaceAbove = (viewportHeight - tourAnchorRect.bottom) < (estimatedHeight + 20)
      && tourAnchorRect.top > (estimatedHeight + 28)
    const top = shouldPlaceAbove
      ? Math.max(16, tourAnchorRect.top - estimatedHeight - 12)
      : Math.min(Math.max(16, tourAnchorRect.bottom + 12), viewportHeight - estimatedHeight)

    return {
      style: { width, left, top },
      placement: shouldPlaceAbove ? ("above" as const) : ("below" as const),
    }
  }, [tourAnchorRect])

  const tourHighlightStyle = useMemo(() => {
    if (!tourAnchorRect) return undefined
    return {
      top: tourAnchorRect.top - 6,
      left: tourAnchorRect.left - 6,
      width: tourAnchorRect.width + 12,
      height: tourAnchorRect.height + 12,
    }
  }, [tourAnchorRect])

  const persistTourCompletion = async () => {
    if (isPersistingTour) return
    try {
      setIsPersistingTour(true)
      const response = await fetchWithAuthHandling(`${API_BASE_URL}/users/tour/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ version: CURRENT_FIRST_ACCESS_TOUR_VERSION }),
      })
      if (!response.ok) {
        const message = await extractApiErrorMessage(response, `Falha ao concluir tour (${response.status})`)
        throw new Error(message)
      }
      await refreshProfile()
    } catch (error) {
      console.error(handleApiError(error, "/users/tour/complete"))
      showToast(error instanceof Error ? error.message : "Não foi possível concluir o tour agora.", "error")
    } finally {
      setIsPersistingTour(false)
      setIsTourOpen(false)
    }
  }

  const handleAdvanceTour = () => {
    if (isLastTourStep) {
      void persistTourCompletion()
      return
    }
    setTourStepIndex((prev) => {
      const nextIndex = prev + 1
      const nextStep: FirstAccessTourStep | undefined = FIRST_ACCESS_TOUR_STEPS[nextIndex]
      if (nextStep?.previewRoute) {
        navigate(`${nextStep.previewRoute}?startTour=1&tourStep=${nextIndex}`)
        return prev
      }
      return nextIndex
    })
  }

  const handleBackTour = () => {
    setTourStepIndex((prev) => {
      const prevIndex = Math.max(prev - 1, 0)
      const prevStep: FirstAccessTourStep | undefined = FIRST_ACCESS_TOUR_STEPS[prevIndex]
      if (prevStep?.previewRoute) {
        navigate(`${prevStep.previewRoute}?startTour=1&tourStep=${prevIndex}`)
        return prev
      }
      return prevIndex
    })
  }

  if (isLoadingDashboard) return <DashboardHomeSkeleton />

  const tourProgress = <Badge variant="secondary">Tour {tourStepIndex + 1}/{FIRST_ACCESS_TOUR_STEPS.length}</Badge>
  const advanceLabel = isLastTourStep ? "Concluir tour" : "Próximo"
  const advanceContent = isPersistingTour ? <><Loader2 className="tw:animate-spin" aria-hidden="true" /> Salvando...</> : advanceLabel

  return (
    <div className="shadcn-pilot tw:flex tw:min-w-0 tw:flex-col tw:gap-6">
      <header className="tw:flex tw:flex-wrap tw:items-start tw:justify-between tw:gap-3">
        <div className="tw:space-y-1">
          <h2 className="tw:text-2xl tw:font-semibold tw:tracking-tight">Bem-vindo, {user?.name}</h2>
          <p className="tw:text-sm tw:text-muted-foreground">Apt {user?.apartment} - Bloco {user?.block}</p>
        </div>
      </header>

      {user?.role === "admin" && <TrialNotice />}

      <div className="tw:grid tw:grid-cols-1 tw:gap-4 tw:min-[901px]:grid-cols-2">
        <div className="tw:relative tw:min-w-0" ref={newReservationCardRef}>
          <QuickActionCard title="Nova Reserva" subtitle="Agendar quadra ou churrasqueira" to="/mybookeddates" icon={CalendarDays} />
        </div>
        <div className="tw:relative tw:min-w-0" ref={noticesCardRef}>
          <QuickActionCard title="Avisos" subtitle={`${recentNotices.length} avisos recentes`} to="/notices" icon={Bell} tone="yellow" />
        </div>
      </div>

      <div className="tw:relative tw:min-w-0" ref={nextBookingsRef}>
        <DashboardBookings bookings={upcomingBookings} onViewBookings={() => navigate("/mybookeddates")} />
      </div>

      <Card className="tw:min-w-0">
        <CardHeader className="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3">
          <CardTitle><h3 className="tw:text-lg tw:font-semibold">Avisos Recentes</h3></CardTitle>
          <Button type="button" variant="ghost" size="sm" className="tw:text-primary" onClick={() => navigate("/notices")}>
            Ver todos <ArrowRight aria-hidden="true" />
          </Button>
        </CardHeader>
        <CardContent>
          {recentNotices.length > 0 ? (
            <NoticeCarousel notices={recentNotices} unreadNoticeIds={unreadRecentNoticeIds} />
          ) : (
            <div className="tw:flex tw:flex-col tw:items-center tw:gap-3 tw:rounded-lg tw:border tw:border-dashed tw:border-border tw:py-8 tw:text-center">
              <Bell className="tw:size-7 tw:text-muted-foreground" aria-hidden="true" />
              <p className="tw:text-sm tw:text-muted-foreground">Não há avisos recentes.</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isTourOpen && tourStepIndex === 0} onOpenChange={(open) => { if (!open) void persistTourCompletion() }}>
        <DialogContent>
          <DialogHeader className="tw:gap-4 tw:text-left">
            {tourProgress}
            <DialogTitle>{currentTourStep.title}</DialogTitle>
            <DialogDescription>{currentTourStep.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={handleBackTour} disabled={tourStepIndex === 0 || isPersistingTour}>Voltar</Button>
            <Button type="button" onClick={handleAdvanceTour} disabled={isPersistingTour}>{advanceContent}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isTourCalloutStep && (
        <div className="tw:fixed tw:inset-0 tw:z-[1100] tw:bg-black/45" role="presentation">
          {hasResolvedTourAnchor && tourHighlightStyle && <div className="tw:pointer-events-none tw:fixed tw:rounded-xl tw:shadow-xl tw:ring-[3px] tw:ring-ring" style={tourHighlightStyle} />}
          <Card
            className="tw:fixed tw:gap-4 tw:p-5 tw:shadow-xl"
            style={tourCalloutPosition.style}
            role="dialog"
            aria-labelledby="tour-callout-title"
            aria-describedby="tour-callout-description"
          >
            {tourProgress}
            <h2 id="tour-callout-title" className="tw:text-lg tw:font-semibold">{currentTourStep.title}</h2>
            <p id="tour-callout-description" className="tw:text-sm tw:text-muted-foreground">{currentTourStep.description}</p>
            <div className="tw:flex tw:flex-col tw:gap-2 tw:sm:flex-row tw:sm:flex-wrap tw:sm:justify-between">
              <Button type="button" variant="secondary" size="sm" onClick={handleBackTour} disabled={isPersistingTour}>Voltar</Button>
              <Button type="button" variant="link" size="sm" onClick={() => void persistTourCompletion()} disabled={isPersistingTour}>Pular tour</Button>
              <Button type="button" size="sm" onClick={handleAdvanceTour} disabled={isPersistingTour}>{advanceContent}</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}

export default Home
