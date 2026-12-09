import type { Booking, BookingPaymentStatus, BookingStatus, DoormanAccount, Guest, Resource, User } from "../types"
import { formatBookingDateKey } from "../utils/booking-datetime"
import { MAX_GUESTS, normalizeName } from "../utils/guestCsv"
import { isDemoLoggedOut, readDemoRole, setDemoLoggedOut, setDemoRole, type DemoRole } from "./demoMode"

// Dev-only stand-in for the BFF so the real screens can be exercised without a backend.
// It also documents the contract the guest list / doorman endpoints are expected to follow.

interface StoredBooking {
  id: string
  userId: string
  resourceId: string
  startTime: string
  endTime: string
  userApartment: string
  userBlock: string
  needTablesAndChairs: boolean
  bookedOnBehalf?: string
  requiresGuestList: boolean
  bookingFeeCents: number
  paid: boolean
  paymentConfirmAt: number | null
  holdExpiresAt: string | null
  guests: Guest[]
}

interface StoredDoorman extends DoormanAccount {
  password: string
}

interface MockDb {
  resources: Resource[]
  users: User[]
  bookings: StoredBooking[]
  doormen: StoredDoorman[]
}

const STORAGE_KEY = "grillrent:demo-db"
const PAYMENT_CONFIRMATION_DELAY_MS = 4000
const HOLD_MINUTES = 30

const DEMO_USERS: Record<DemoRole, User> = {
  morador: { id: "u-marina", name: "Marina Lopes", email: "marina@exemplo.com", apartment: "204", block: 1, role: "resident" },
  admin: { id: "u-admin", name: "Gabriel Barroso", email: "sindico@exemplo.com", apartment: "101", block: 1, role: "admin" },
  porteiro: { id: "u-jose", name: "José Almeida", email: null, apartment: "", block: 0, role: "doorman" },
}

const saoPauloInstant = (dayOffset: number, hour: number) => {
  const today = new Date()
  return new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset, hour + 3)).toISOString()
}

const minutesFromNow = (minutes: number) => new Date(Date.now() + minutes * 60_000).toISOString()

const guestNames = [
  "Ana Souza", "Bruno Carvalho", "Camila Rocha", "Daniel Martins", "Eduarda Lima", "Felipe Araújo", "Gabriela Nunes",
  "Henrique Dias", "Isabela Moreira", "João Pedro Alves", "Larissa Teixeira", "Marcos Ribeiro", "Natália Freitas", "Otávio Pires",
]

const createId = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 10)}`

const seedDb = (): MockDb => {
  const grill: Resource = {
    id: "r-grill",
    type: "daily",
    name: "Churrasqueira",
    description: "Área gourmet coberta com churrasqueira, pia e geladeira. Capacidade para 40 pessoas.",
    requiresGuestList: true,
    bookingFeeCents: 5000,
  }
  const tennis: Resource = { id: "r-tennis", type: "hourly", name: "Quadra de tênis", description: "Quadra de saibro com iluminação noturna." }

  const baseBooking = (overrides: Partial<StoredBooking> & Pick<StoredBooking, "id" | "resourceId" | "startTime" | "endTime">): StoredBooking => ({
    userId: DEMO_USERS.morador.id,
    userApartment: DEMO_USERS.morador.apartment,
    userBlock: String(DEMO_USERS.morador.block),
    needTablesAndChairs: false,
    requiresGuestList: false,
    bookingFeeCents: 0,
    paid: false,
    paymentConfirmAt: null,
    holdExpiresAt: null,
    guests: [],
    ...overrides,
  })

  return {
    resources: [tennis, grill],
    users: [
      DEMO_USERS.morador,
      DEMO_USERS.admin,
      { id: "u-paulo", name: "Paulo Mendes", email: "paulo@exemplo.com", apartment: "302", block: 2, role: "resident" },
      { id: "u-renata", name: "Renata Campos", email: null, apartment: "108", block: 2, role: "resident" },
    ],
    doormen: [{ id: "d-jose", name: DEMO_USERS.porteiro.name, username: "jose", password: "Portaria@123", createdAt: new Date().toISOString() }],
    bookings: [
      baseBooking({
        id: "b-today-grill",
        resourceId: grill.id,
        startTime: saoPauloInstant(0, 7),
        endTime: saoPauloInstant(0, 22),
        userId: "u-paulo",
        userApartment: "302",
        userBlock: "2",
        requiresGuestList: true,
        bookingFeeCents: 5000,
        paid: true,
        guests: guestNames.map((name, index) => ({
          id: `g-${index}`,
          name,
          document: index % 3 === 0 ? `${12 + index}.345.678-9` : null,
          arrivedAt: index < 5 ? minutesFromNow(-90 + index * 12) : null,
        })),
      }),
      baseBooking({ id: "b-today-tennis", resourceId: tennis.id, startTime: saoPauloInstant(0, 19), endTime: saoPauloInstant(0, 20), userId: "u-admin", userApartment: "101", userBlock: "1" }),
      baseBooking({ id: "b-marina-tennis", resourceId: tennis.id, startTime: saoPauloInstant(2, 9), endTime: saoPauloInstant(2, 10) }),
      baseBooking({
        id: "b-marina-grill",
        resourceId: grill.id,
        startTime: saoPauloInstant(6, 7),
        endTime: saoPauloInstant(6, 22),
        requiresGuestList: true,
        bookingFeeCents: 5000,
        holdExpiresAt: minutesFromNow(25),
      }),
      baseBooking({
        id: "b-renata-grill",
        resourceId: grill.id,
        startTime: saoPauloInstant(10, 7),
        endTime: saoPauloInstant(10, 22),
        userId: "u-renata",
        userApartment: "108",
        userBlock: "2",
        requiresGuestList: true,
        bookingFeeCents: 5000,
        paid: true,
        guests: guestNames.slice(0, 6).map((name, index) => ({ id: `g-r-${index}`, name, arrivedAt: null })),
      }),
    ],
  }
}

const loadDb = (): MockDb => {
  const stored = window.sessionStorage.getItem(STORAGE_KEY)
  if (stored) {
    try {
      return JSON.parse(stored) as MockDb
    } catch {
      // Fall through to a fresh seed when the stored snapshot is unreadable.
    }
  }
  return seedDb()
}

let db = loadDb()
const persist = () => window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(db))

const currentUser = (): User | null => {
  if (isDemoLoggedOut()) return null
  const role = readDemoRole()
  return role ? DEMO_USERS[role] : null
}

const settlePayment = (booking: StoredBooking) => {
  if (!booking.paid && booking.paymentConfirmAt !== null && Date.now() >= booking.paymentConfirmAt) {
    booking.paid = true
    booking.paymentConfirmAt = null
    persist()
  }
}

const statusOf = (booking: StoredBooking): BookingStatus => {
  if (booking.requiresGuestList && booking.guests.length === 0) return "pending_guest_list"
  if (booking.bookingFeeCents > 0 && !booking.paid) return "pending_payment"
  return "confirmed"
}

const paymentStatusOf = (booking: StoredBooking): BookingPaymentStatus => {
  if (booking.bookingFeeCents <= 0) return "not_required"
  if (booking.paid) return "paid"
  return booking.paymentConfirmAt !== null ? "processing" : "pending"
}

const toPublic = (booking: StoredBooking): Booking => {
  settlePayment(booking)
  const resource = db.resources.find((item) => item.id === booking.resourceId)
  const status = statusOf(booking)
  return {
    id: booking.id,
    userId: booking.userId,
    resourceId: booking.resourceId,
    resourceType: resource?.type ?? "daily",
    resourceName: resource?.name ?? "Recurso",
    startTime: booking.startTime,
    endTime: booking.endTime,
    userApartment: booking.userApartment,
    userBlock: booking.userBlock,
    needTablesAndChairs: booking.needTablesAndChairs,
    bookedOnBehalf: booking.bookedOnBehalf,
    status,
    requiresGuestList: booking.requiresGuestList,
    bookingFeeCents: booking.bookingFeeCents,
    paymentStatus: paymentStatusOf(booking),
    holdExpiresAt: status === "confirmed" ? null : booking.holdExpiresAt,
    guestCount: booking.guests.length,
    arrivedCount: booking.guests.filter((guest) => guest.arrivedAt).length,
  }
}

type MockResult = [status: number, body: unknown]

const list = <T,>(data: T[]) => ({ data, total: data.length, page: 1, lastPage: 1 })
const notFound: MockResult = [404, { message: "Não encontrado" }]

const canManageBooking = (user: User, booking: StoredBooking) => user.role === "admin" || booking.userId === user.id
const canReadGuests = (user: User, booking: StoredBooking) => canManageBooking(user, booking) || user.role === "doorman"

const createStoredBooking = (user: User, payload: { resourceId: string; startTime: string; endTime: string; needTablesAndChairs?: boolean; bookedOnBehalf?: string }): StoredBooking | string => {
  const resource = db.resources.find((item) => item.id === payload.resourceId)
  if (!resource) return "Recurso não encontrado"
  const start = new Date(payload.startTime).getTime()
  const end = new Date(payload.endTime).getTime()
  const conflict = db.bookings.some(
    (booking) => booking.resourceId === resource.id && new Date(booking.startTime).getTime() < end && new Date(booking.endTime).getTime() > start,
  )
  if (conflict) return "Este horário já está reservado"
  const requiresGuestList = Boolean(resource.requiresGuestList)
  const bookingFeeCents = resource.bookingFeeCents ?? 0
  const needsCompletion = requiresGuestList || bookingFeeCents > 0
  const booking: StoredBooking = {
    id: createId("b"),
    userId: user.id,
    resourceId: resource.id,
    startTime: payload.startTime,
    endTime: payload.endTime,
    userApartment: user.apartment,
    userBlock: String(user.block),
    needTablesAndChairs: Boolean(payload.needTablesAndChairs),
    bookedOnBehalf: payload.bookedOnBehalf,
    requiresGuestList,
    bookingFeeCents,
    paid: false,
    paymentConfirmAt: null,
    holdExpiresAt: needsCompletion ? minutesFromNow(HOLD_MINUTES) : null,
    guests: [],
  }
  db.bookings.push(booking)
  return booking
}

const route = (method: string, path: string, query: URLSearchParams, body: any): MockResult => {
  const segments = path.split("/").filter(Boolean)
  const user = currentUser()

  if (method === "POST" && path === "/users/login") {
    if (readDemoRole() === "porteiro" || !readDemoRole()) setDemoRole("morador")
    setDemoLoggedOut(false)
    return [200, { access_token: "demo-token" }]
  }
  if (method === "POST" && path === "/doorman/login") {
    const doorman = db.doormen.find((item) => item.username === String(body?.username ?? "").trim().toLowerCase())
    if (!doorman || doorman.password !== body?.password) return [401, { message: "Usuário ou senha inválidos" }]
    setDemoRole("porteiro")
    return [200, { access_token: "demo-token" }]
  }
  if (method === "POST" && path === "/users/logout") {
    setDemoLoggedOut(true)
    return [200, { message: "ok" }]
  }

  if (!user) return [401, { message: "Não autenticado" }]

  if (path === "/users/profile") {
    return [200, {
      message: "ok",
      user,
      onboarding: { mustProvideEmail: false, mustVerifyEmail: false, mustChangePassword: false, onboardingRequired: false },
      tour: { firstAccessTourVersionCompleted: 99 },
    }]
  }

  if (segments[0] === "resources") {
    if (method === "GET") return [200, db.resources]
    if (user.role !== "admin") return [403, { message: "Sem permissão" }]
    if (method === "POST") {
      const resource: Resource = {
        id: createId("r"),
        name: String(body?.name ?? "Recurso"),
        type: body?.type === "daily" ? "daily" : "hourly",
        description: body?.description,
        requiresGuestList: body?.type === "daily" && Boolean(body?.requiresGuestList),
        bookingFeeCents: body?.type === "daily" ? Math.max(0, Math.round(Number(body?.bookingFeeCents) || 0)) : 0,
      }
      db.resources.push(resource)
      persist()
      return [201, { message: "Recurso criado" }]
    }
    if (method === "PATCH" && segments[1]) {
      const resource = db.resources.find((item) => item.id === segments[1])
      if (!resource) return notFound
      if (typeof body?.requiresGuestList === "boolean") resource.requiresGuestList = body.requiresGuestList
      if (body?.bookingFeeCents !== undefined) resource.bookingFeeCents = Math.max(0, Math.round(Number(body.bookingFeeCents) || 0))
      persist()
      return [200, resource]
    }
  }

  if (segments[0] === "bookings") {
    if (method === "GET" && segments.length === 1) {
      const startKey = query.get("startDate")
      const endKey = query.get("endDate")
      const visible = db.bookings
        .filter((booking) => {
          const key = formatBookingDateKey(new Date(booking.startTime))
          return (!startKey || key >= startKey) && (!endKey || key <= endKey)
        })
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
        .map(toPublic)
      return [200, { ...list(visible), page: "1" }]
    }

    if (method === "GET" && segments[1] === "reserved-times") {
      const resourceType = query.get("resourceType")
      const date = query.get("date")
      const matching = db.bookings.filter((booking) => db.resources.find((item) => item.id === booking.resourceId)?.type === resourceType)
      if (resourceType === "hourly") {
        return [200, {
          reservedTimes: matching
            .filter((booking) => !date || formatBookingDateKey(new Date(booking.startTime)) === date)
            .map((booking) => ({ startTime: booking.startTime, endTime: booking.endTime, userId: booking.userId, userApartment: booking.userApartment, userBlock: booking.userBlock, bookedOnBehalf: booking.bookedOnBehalf ?? null })),
        }]
      }
      const reservedDayDetails: Record<string, unknown> = {}
      matching.forEach((booking) => {
        reservedDayDetails[formatBookingDateKey(new Date(booking.startTime))] = { userId: booking.userId, userApartment: booking.userApartment, userBlock: booking.userBlock, bookedOnBehalf: booking.bookedOnBehalf ?? null }
      })
      return [200, { reservedDays: Object.keys(reservedDayDetails), reservedDayDetails }]
    }

    if (method === "POST" && segments[1] === "batch") {
      const created: Booking[] = []
      const skipped: { startTime: string; endTime: string; reason: string }[] = []
      for (const slot of body?.slots ?? []) {
        const result = createStoredBooking(user, { ...body, ...slot })
        if (typeof result === "string") skipped.push({ ...slot, reason: result })
        else created.push(toPublic(result))
      }
      persist()
      return [201, { message: "ok", summary: { requested: created.length + skipped.length, created: created.length, skipped: skipped.length }, created, skipped }]
    }

    if (method === "POST" && segments.length === 1) {
      const result = createStoredBooking(user, body ?? {})
      if (typeof result === "string") return [409, { message: result }]
      persist()
      return [201, { message: "Reserva criada", booking: toPublic(result) }]
    }

    const booking = db.bookings.find((item) => item.id === segments[1])
    if (!booking) return notFound

    if (method === "DELETE" && segments.length === 2) {
      if (!canManageBooking(user, booking)) return [403, { message: "Sem permissão" }]
      db.bookings = db.bookings.filter((item) => item.id !== booking.id)
      persist()
      return [200, { message: "Reserva cancelada" }]
    }

    if (segments[2] === "payment" && method === "POST") {
      if (!canManageBooking(user, booking)) return [403, { message: "Sem permissão" }]
      if (booking.bookingFeeCents <= 0 || booking.paid) return [400, { message: "Esta reserva não tem taxa pendente" }]
      if (booking.requiresGuestList && booking.guests.length === 0) return [409, { message: "Envie a lista de convidados antes de pagar" }]
      booking.paymentConfirmAt = Date.now() + PAYMENT_CONFIRMATION_DELAY_MS
      persist()
      return [202, { status: "processing" }]
    }

    if (segments[2] === "guests") {
      if (!canReadGuests(user, booking)) return [403, { message: "Sem permissão" }]
      const guestId = segments[3]

      if (method === "GET" && !guestId) return [200, { data: booking.guests, booking: toPublic(booking) }]

      if (segments[4] === "check-in") {
        if (user.role !== "doorman" && user.role !== "admin") return [403, { message: "Apenas a portaria marca chegadas" }]
        const guest = booking.guests.find((item) => item.id === guestId)
        if (!guest) return notFound
        guest.arrivedAt = method === "DELETE" ? null : new Date().toISOString()
        persist()
        return [200, guest]
      }

      if (!canManageBooking(user, booking)) return [403, { message: "Sem permissão" }]

      if (method === "POST" && !guestId) {
        const seen = new Set(booking.guests.map((guest) => normalizeName(guest.name)))
        let duplicates = 0
        let added = 0
        for (const input of Array.isArray(body?.guests) ? body.guests : []) {
          const name = String(input?.name ?? "").replace(/\s+/g, " ").trim().slice(0, 120)
          if (!name) continue
          if (seen.has(normalizeName(name))) {
            duplicates++
            continue
          }
          if (booking.guests.length >= MAX_GUESTS) break
          seen.add(normalizeName(name))
          booking.guests.push({ id: createId("g"), name, document: input?.document ? String(input.document).slice(0, 40) : null, arrivedAt: null })
          added++
        }
        persist()
        return [200, { data: booking.guests, added, duplicates, booking: toPublic(booking) }]
      }

      if (method === "DELETE" && guestId) {
        const isLast = booking.guests.length === 1
        if (isLast && statusOf(booking) === "confirmed") return [409, { message: "A reserva confirmada precisa de pelo menos um convidado. Adicione outro antes de remover." }]
        booking.guests = booking.guests.filter((guest) => guest.id !== guestId)
        persist()
        return [200, { data: booking.guests, booking: toPublic(booking) }]
      }
    }
  }

  if (segments[0] === "doorman" && segments[1] === "bookings" && method === "GET") {
    if (user.role !== "doorman" && user.role !== "admin") return [403, { message: "Sem permissão" }]
    const date = query.get("date") ?? formatBookingDateKey(new Date())
    const todays = db.bookings
      .filter((booking) => formatBookingDateKey(new Date(booking.startTime)) === date)
      .map(toPublic)
      .filter((booking) => booking.status === "confirmed")
      .sort((a, b) => a.startTime.localeCompare(b.startTime))
    return [200, { data: todays }]
  }

  if (segments[0] === "doormen") {
    if (user.role !== "admin") return [403, { message: "Sem permissão" }]
    if (method === "GET") return [200, { data: db.doormen.map(({ password: _password, ...account }) => account) }]
    if (method === "POST") {
      const username = String(body?.username ?? "").trim().toLowerCase()
      if (db.doormen.some((item) => item.username === username)) return [409, { message: "Este usuário já existe" }]
      const account: StoredDoorman = { id: createId("d"), name: String(body?.name ?? "").trim(), username, password: String(body?.password ?? ""), createdAt: new Date().toISOString() }
      db.doormen.push(account)
      persist()
      const { password: _password, ...publicAccount } = account
      return [201, publicAccount]
    }
    if (method === "DELETE" && segments[1]) {
      db.doormen = db.doormen.filter((item) => item.id !== segments[1])
      persist()
      return [200, { message: "Acesso removido" }]
    }
  }

  if (segments[0] === "users" && segments.length === 1 && method === "GET") {
    const search = normalizeName(query.get("query") ?? query.get("search") ?? "")
    const residents = db.users.filter((item) => !search || normalizeName(`${item.name} ${item.email ?? ""} ${item.apartment}`).includes(search))
    return [200, list(residents)]
  }

  if (path === "/organizations/current") {
    return [200, { id: "org-demo", name: "Residencial Jardim das Flores", slug: "jardim-das-flores", timezone: "America/Sao_Paulo", showNameInSidebar: true }]
  }

  if (path.endsWith("/unread-count") || path.endsWith("/unread-state")) return [200, { unreadCount: 0, hasUnread: false, lastSeenNoticesAt: null }]
  if (path === "/notices/constraints") return [200, { contentMaxLength: 1000 }]

  return method === "GET" ? [200, list([])] : [200, { message: "ok" }]
}

const readRequestBody = (init?: RequestInit) => {
  if (typeof init?.body !== "string") return undefined
  try {
    return JSON.parse(init.body)
  } catch {
    return undefined
  }
}

export function resetDevMockDb() {
  db = seedDb()
  persist()
}

export function installDevMockApi() {
  const originalFetch = window.fetch.bind(window)

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input.url
    const url = new URL(rawUrl, window.location.origin)
    const match = url.pathname.match(/^\/api(?:-staging)?(\/.*)$/)
    if (url.origin !== window.location.origin || !match) return originalFetch(input, init)

    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase()
    await new Promise((resolve) => window.setTimeout(resolve, 150))
    const [status, payload] = route(method, match[1], url.searchParams, readRequestBody(init))
    return new Response(JSON.stringify(payload), { status, headers: { "Content-Type": "application/json" } })
  }
}
