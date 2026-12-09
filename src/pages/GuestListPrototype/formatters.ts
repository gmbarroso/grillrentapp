const pad = (value: number) => String(value).padStart(2, "0")

export const toLocalISODate = (date = new Date()): string => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

const fromISODate = (isoDate: string) => new Date(`${isoDate}T12:00:00`)

export const formatEventDate = (isoDate: string): string =>
  fromISODate(isoDate).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })

export const formatShortDate = (isoDate: string): string =>
  fromISODate(isoDate).toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" })

export const formatTime = (iso: string): string => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })

export const formatCurrency = (cents: number): string => (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

export const formatHourRange = (startHour: number, endHour: number): string => `${startHour}h às ${endHour}h`

export const formatRemaining = (milliseconds: number): string => {
  const totalMinutes = Math.max(0, Math.floor(milliseconds / 60000))
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return hours > 0 ? `${hours}h ${pad(minutes)}min` : `${minutes}min`
}
