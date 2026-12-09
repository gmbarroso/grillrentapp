export interface Resource {
  id: string
  type: "daily" | "hourly"
  name: string
  description?: string
  requiresGuestList?: boolean
  bookingFeeCents?: number | null
}

export const RESOURCES: Resource[] = [
  {
    id: "daily-1",
    type: "daily",
    name: "Daily Resource",
  },
  {
    id: "hourly-1",
    type: "hourly",
    name: "Hourly Resource",
  },
]
