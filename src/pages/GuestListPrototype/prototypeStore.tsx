import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { toLocalISODate } from "./formatters"
import { MAX_GUESTS, type GuestInput } from "./guestCsv"

export type ViewAs = "resident" | "admin" | "doorman"
export type ResourceType = "daily" | "hourly"
export type PaymentStatus = "unpaid" | "processing" | "paid"
export type BookingStatus = "pending" | "confirmed" | "expired"

export interface Resource {
  id: string
  name: string
  type: ResourceType
  requiresGuestList: boolean
  feeCents: number
}

export interface Guest extends GuestInput {
  id: string
  arrivedAt: string | null
}

export interface Booking {
  id: string
  resourceId: string
  unit: string
  hostName: string
  date: string
  startHour?: number
  endHour?: number
  status: BookingStatus
  payment: PaymentStatus
  expiresAt: string | null
  guests: Guest[]
  isMine: boolean
}

export interface Staff {
  id: string
  name: string
  login: string
  pin: string
  active: boolean
}

export interface NewBookingInput {
  resourceId: string
  date: string
  startHour?: number
  endHour?: number
}

interface PrototypeData {
  resources: Resource[]
  bookings: Booking[]
  staff: Staff[]
  doormanSessionId: string | null
}

export const PENDING_WINDOW_MS = 24 * 60 * 60 * 1000
export const RESIDENT = { name: "Maria Souza", unit: "Apto 302 · Bloco 1" }

let idCounter = 0
export const createId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(idCounter++).toString(36)}`

export const generatePin = () => String(Math.floor(100000 + Math.random() * 900000))

export const requiresGuestList = (resource: Resource | undefined) => Boolean(resource && resource.type === "daily" && resource.requiresGuestList)
export const requiresPayment = (resource: Resource | undefined) => Boolean(resource && resource.feeCents > 0)

export const getEffectiveStatus = (booking: Booking, now = Date.now()): BookingStatus =>
  booking.status === "pending" && booking.expiresAt && new Date(booking.expiresAt).getTime() <= now ? "expired" : booking.status

const evaluateBooking = (booking: Booking, resource: Resource | undefined): Booking => {
  if (booking.status !== "pending") return booking
  const paymentDone = !requiresPayment(resource) || booking.payment === "paid"
  const guestsDone = !requiresGuestList(resource) || booking.guests.length > 0
  return paymentDone && guestsDone ? { ...booking, status: "confirmed", expiresAt: null } : booking
}

const makeGuests = (names: string[], arrivedCount = 0): Guest[] =>
  names.map((name, index) => ({
    id: createId("g"),
    name,
    arrivedAt: index < arrivedCount ? new Date(Date.now() - (arrivedCount - index) * 7 * 60 * 1000).toISOString() : null,
  }))

const createInitialData = (): PrototypeData => {
  const today = toLocalISODate()
  return {
    resources: [
      { id: "res-salao", name: "Salão de festas", type: "daily", requiresGuestList: true, feeCents: 15000 },
      { id: "res-churrasqueira", name: "Churrasqueira", type: "daily", requiresGuestList: true, feeCents: 8000 },
      { id: "res-quadra", name: "Quadra poliesportiva", type: "hourly", requiresGuestList: false, feeCents: 0 },
      { id: "res-jogos", name: "Sala de jogos", type: "hourly", requiresGuestList: false, feeCents: 0 },
    ],
    bookings: [
      {
        id: "bk-churrasqueira",
        resourceId: "res-churrasqueira",
        unit: "Apto 105 · Bloco 2",
        hostName: "Carlos Mendes",
        date: today,
        status: "confirmed",
        payment: "paid",
        expiresAt: null,
        isMine: false,
        guests: makeGuests(["Ana Paula Ribeiro", "Bruno Carvalho", "Fernanda Lopes", "Gustavo Henrique", "Juliana Alves", "Rafael Teixeira", "Patrícia Gomes", "Thiago Martins"], 3),
      },
      { id: "bk-quadra-1", resourceId: "res-quadra", unit: "Apto 201 · Bloco 1", hostName: "Renata Dias", date: today, startHour: 9, endHour: 11, status: "confirmed", payment: "unpaid", expiresAt: null, isMine: false, guests: [] },
      { id: "bk-quadra-2", resourceId: "res-quadra", unit: "Apto 404 · Bloco 3", hostName: "Paulo Nunes", date: today, startHour: 19, endHour: 21, status: "confirmed", payment: "unpaid", expiresAt: null, isMine: false, guests: [] },
      { id: "bk-jogos", resourceId: "res-jogos", unit: "Apto 12 · Bloco 2", hostName: "Lívia Rocha", date: today, startHour: 15, endHour: 17, status: "confirmed", payment: "unpaid", expiresAt: null, isMine: false, guests: [] },
    ],
    staff: [
      { id: "st-jose", name: "José Ferreira", login: "jose.ferreira", pin: "123456", active: true },
      { id: "st-antonio", name: "Antônio Lima", login: "antonio.lima", pin: "654321", active: false },
    ],
    doormanSessionId: null,
  }
}

export const hasConflict = (bookings: Booking[], resource: Resource, input: NewBookingInput, now = Date.now()) =>
  bookings.some((booking) => {
    if (booking.resourceId !== resource.id || booking.date !== input.date || getEffectiveStatus(booking, now) === "expired") return false
    if (resource.type === "daily") return true
    return (booking.startHour ?? 0) < (input.endHour ?? 0) && (input.startHour ?? 0) < (booking.endHour ?? 0)
  })

interface PrototypeState extends PrototypeData {
  now: number
  viewAs: ViewAs
  setViewAs: (viewAs: ViewAs) => void
  getResource: (resourceId: string) => Resource | undefined
  createBooking: (input: NewBookingInput) => { booking?: Booking; error?: string }
  startPayment: (bookingId: string) => void
  confirmPaymentNow: (bookingId: string) => void
  addGuests: (bookingId: string, guests: GuestInput[]) => number
  removeGuest: (bookingId: string, guestId: string) => boolean
  toggleArrival: (bookingId: string, guestId: string) => void
  updateResource: (resourceId: string, changes: Partial<Pick<Resource, "requiresGuestList" | "feeCents">>) => void
  addStaff: (name: string, login: string) => { staff?: Staff; error?: string }
  updateStaff: (staffId: string, changes: Partial<Pick<Staff, "active" | "pin">>) => void
  removeStaff: (staffId: string) => void
  doormanLogin: (login: string, pin: string) => string | null
  doormanLogout: () => void
  currentDoorman: Staff | null
  reset: () => void
}

const PrototypeContext = createContext<PrototypeState | null>(null)

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PrototypeData>(createInitialData)
  const [now, setNow] = useState(() => Date.now())
  const [viewAs, setViewAs] = useState<ViewAs>(() => {
    const { pathname } = window.location
    return pathname.includes("/porteiro") ? "doorman" : pathname.includes("/admin") ? "admin" : "resident"
  })
  const paymentTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 30000)
    const timers = paymentTimers.current
    return () => {
      clearInterval(interval)
      timers.forEach(clearTimeout)
    }
  }, [])

  const updateBooking = useCallback((bookingId: string, update: (booking: Booking) => Booking) => {
    setData((current) => ({
      ...current,
      bookings: current.bookings.map((booking) =>
        booking.id === bookingId ? evaluateBooking(update(booking), current.resources.find((resource) => resource.id === booking.resourceId)) : booking,
      ),
    }))
  }, [])

  const confirmPaymentNow = useCallback(
    (bookingId: string) => {
      clearTimeout(paymentTimers.current.get(bookingId))
      paymentTimers.current.delete(bookingId)
      updateBooking(bookingId, (booking) => (booking.payment === "processing" ? { ...booking, payment: "paid" } : booking))
    },
    [updateBooking],
  )

  const startPayment = useCallback(
    (bookingId: string) => {
      updateBooking(bookingId, (booking) => (booking.payment === "unpaid" ? { ...booking, payment: "processing" } : booking))
      // Simulates the Stripe webhook arriving some time after checkout.
      const delay = 15000 + Math.random() * 10000
      paymentTimers.current.set(bookingId, setTimeout(() => confirmPaymentNow(bookingId), delay))
    },
    [confirmPaymentNow, updateBooking],
  )

  const value = useMemo<PrototypeState>(() => {
    const getResource = (resourceId: string) => data.resources.find((resource) => resource.id === resourceId)
    const currentDoorman = data.staff.find((member) => member.id === data.doormanSessionId && member.active) ?? null

    return {
      ...data,
      now,
      viewAs,
      setViewAs,
      getResource,
      currentDoorman,
      createBooking: (input) => {
        const resource = getResource(input.resourceId)
        if (!resource) return { error: "Recurso não encontrado." }
        if (input.date < toLocalISODate()) return { error: "Escolha uma data a partir de hoje." }
        if (resource.type === "hourly" && (input.startHour === undefined || input.endHour === undefined || input.endHour <= input.startHour)) {
          return { error: "O horário de término precisa ser depois do início." }
        }
        if (hasConflict(data.bookings, resource, input)) return { error: "Esse horário já está reservado. Escolha outra data ou horário." }

        const needsSteps = requiresPayment(resource) || requiresGuestList(resource)
        const booking: Booking = {
          id: createId("bk"),
          resourceId: resource.id,
          unit: RESIDENT.unit,
          hostName: RESIDENT.name,
          date: input.date,
          startHour: resource.type === "hourly" ? input.startHour : undefined,
          endHour: resource.type === "hourly" ? input.endHour : undefined,
          status: needsSteps ? "pending" : "confirmed",
          payment: "unpaid",
          expiresAt: needsSteps ? new Date(Date.now() + PENDING_WINDOW_MS).toISOString() : null,
          guests: [],
          isMine: true,
        }
        setData((current) => ({ ...current, bookings: [...current.bookings, booking] }))
        return { booking }
      },
      startPayment,
      confirmPaymentNow,
      addGuests: (bookingId, inputs) => {
        const booking = data.bookings.find((item) => item.id === bookingId)
        if (!booking || getEffectiveStatus(booking, Date.now()) === "expired") return 0
        const accepted = inputs.slice(0, Math.max(0, MAX_GUESTS - booking.guests.length))
        if (accepted.length > 0) {
          updateBooking(bookingId, (item) => ({ ...item, guests: [...item.guests, ...accepted.map((input) => ({ ...input, id: createId("g"), arrivedAt: null }))] }))
        }
        return accepted.length
      },
      removeGuest: (bookingId, guestId) => {
        const booking = data.bookings.find((item) => item.id === bookingId)
        if (!booking) return false
        if (booking.status === "confirmed" && requiresGuestList(getResource(booking.resourceId)) && booking.guests.length <= 1) return false
        updateBooking(bookingId, (item) => ({ ...item, guests: item.guests.filter((guest) => guest.id !== guestId) }))
        return true
      },
      toggleArrival: (bookingId, guestId) => {
        if (!currentDoorman) return
        updateBooking(bookingId, (booking) =>
          booking.status !== "confirmed" || booking.date !== toLocalISODate()
            ? booking
            : { ...booking, guests: booking.guests.map((guest) => (guest.id === guestId ? { ...guest, arrivedAt: guest.arrivedAt ? null : new Date().toISOString() } : guest)) },
        )
      },
      updateResource: (resourceId, changes) =>
        setData((current) => ({ ...current, resources: current.resources.map((resource) => (resource.id === resourceId ? { ...resource, ...changes } : resource)) })),
      addStaff: (name, login) => {
        const cleanName = name.replace(/\s+/g, " ").trim()
        const cleanLogin = login.trim().toLowerCase()
        if (cleanName.length < 3) return { error: "Digite o nome completo do porteiro." }
        if (!/^[a-z0-9._-]{3,40}$/.test(cleanLogin)) return { error: "O usuário deve ter de 3 a 40 caracteres: letras, números, ponto, hífen ou _." }
        if (data.staff.some((member) => member.login === cleanLogin)) return { error: "Esse usuário já está em uso." }
        const staff: Staff = { id: createId("st"), name: cleanName, login: cleanLogin, pin: generatePin(), active: true }
        setData((current) => ({ ...current, staff: [...current.staff, staff] }))
        return { staff }
      },
      updateStaff: (staffId, changes) =>
        setData((current) => ({ ...current, staff: current.staff.map((member) => (member.id === staffId ? { ...member, ...changes } : member)) })),
      removeStaff: (staffId) =>
        setData((current) => ({
          ...current,
          staff: current.staff.filter((member) => member.id !== staffId),
          doormanSessionId: current.doormanSessionId === staffId ? null : current.doormanSessionId,
        })),
      doormanLogin: (login, pin) => {
        const member = data.staff.find((item) => item.login === login.trim().toLowerCase())
        if (!member || member.pin !== pin.trim()) return "Usuário ou PIN incorretos."
        if (!member.active) return "Seu acesso está desativado. Fale com a administração."
        setData((current) => ({ ...current, doormanSessionId: member.id }))
        return null
      },
      doormanLogout: () => setData((current) => ({ ...current, doormanSessionId: null })),
      reset: () => {
        paymentTimers.current.forEach(clearTimeout)
        paymentTimers.current.clear()
        setData(createInitialData())
        setViewAs("resident")
      },
    }
  }, [data, now, viewAs, startPayment, confirmPaymentNow, updateBooking])

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>
}

export function usePrototype() {
  const context = useContext(PrototypeContext)
  if (!context) throw new Error("usePrototype must be used within PrototypeProvider")
  return context
}
