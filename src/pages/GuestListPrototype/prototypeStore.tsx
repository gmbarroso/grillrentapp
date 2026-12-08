import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { MAX_GUESTS, type GuestInput } from "./guestCsv"

export interface Guest extends GuestInput {
  id: string
  arrivedAt: string | null
}

export interface GuestEvent {
  id: string
  resourceName: string
  hostName: string
  unit: string
  date: string
  isPaid: boolean
  isConfirmed: boolean
  guests: Guest[]
}

interface PrototypeState {
  events: GuestEvent[]
  residentEventId: string
  addGuests: (eventId: string, guests: GuestInput[]) => number
  removeGuest: (eventId: string, guestId: string) => void
  markPaid: (eventId: string) => void
  confirmEvent: (eventId: string) => void
  toggleArrival: (eventId: string, guestId: string) => void
  reset: () => void
}

const today = new Date().toISOString().slice(0, 10)
let idCounter = 0
const createId = () => `g-${Date.now().toString(36)}-${(idCounter++).toString(36)}`

const makeGuests = (names: string[], arrivedCount = 0): Guest[] =>
  names.map((name, index) => ({
    id: createId(),
    name,
    arrivedAt: index < arrivedCount ? new Date(Date.now() - (arrivedCount - index) * 6 * 60 * 1000).toISOString() : null,
  }))

const RESIDENT_EVENT_ID = "evt-resident"

const createInitialEvents = (): GuestEvent[] => [
  {
    id: RESIDENT_EVENT_ID,
    resourceName: "Salão de festas",
    hostName: "Você (Maria Souza)",
    unit: "Apto 302 · Bloco 1",
    date: today,
    isPaid: false,
    isConfirmed: false,
    guests: [],
  },
  {
    id: "evt-churrasqueira",
    resourceName: "Churrasqueira",
    hostName: "Carlos Mendes",
    unit: "Apto 105 · Bloco 2",
    date: today,
    isPaid: true,
    isConfirmed: true,
    guests: makeGuests(["Ana Paula Ribeiro", "Bruno Carvalho", "Fernanda Lopes", "Gustavo Henrique", "Juliana Alves", "Rafael Teixeira", "Patrícia Gomes", "Thiago Martins"], 3),
  },
]

const PrototypeContext = createContext<PrototypeState | null>(null)

export function PrototypeProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<GuestEvent[]>(createInitialEvents)

  const updateEvent = useCallback((eventId: string, update: (event: GuestEvent) => GuestEvent) => {
    setEvents((current) => current.map((event) => (event.id === eventId ? update(event) : event)))
  }, [])

  const addGuests = useCallback(
    (eventId: string, inputs: GuestInput[]) => {
      const target = events.find((event) => event.id === eventId)
      const room = target ? Math.max(0, MAX_GUESTS - target.guests.length) : 0
      const accepted = inputs.slice(0, room)
      if (accepted.length > 0) {
        updateEvent(eventId, (event) => ({ ...event, guests: [...event.guests, ...accepted.map((input) => ({ ...input, id: createId(), arrivedAt: null }))] }))
      }
      return accepted.length
    },
    [events, updateEvent],
  )

  const value = useMemo<PrototypeState>(
    () => ({
      events,
      residentEventId: RESIDENT_EVENT_ID,
      addGuests,
      removeGuest: (eventId, guestId) => updateEvent(eventId, (event) => ({ ...event, guests: event.guests.filter((guest) => guest.id !== guestId) })),
      markPaid: (eventId) => updateEvent(eventId, (event) => ({ ...event, isPaid: true })),
      confirmEvent: (eventId) =>
        updateEvent(eventId, (event) => (event.isPaid && event.guests.length > 0 ? { ...event, isConfirmed: true } : event)),
      toggleArrival: (eventId, guestId) =>
        updateEvent(eventId, (event) => ({
          ...event,
          guests: event.guests.map((guest) => (guest.id === guestId ? { ...guest, arrivedAt: guest.arrivedAt ? null : new Date().toISOString() } : guest)),
        })),
      reset: () => setEvents(createInitialEvents()),
    }),
    [events, addGuests, updateEvent],
  )

  return <PrototypeContext.Provider value={value}>{children}</PrototypeContext.Provider>
}

export function usePrototype() {
  const context = useContext(PrototypeContext)
  if (!context) throw new Error("usePrototype must be used within PrototypeProvider")
  return context
}
