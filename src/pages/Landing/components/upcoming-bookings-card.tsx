import { CalendarCheck } from 'lucide-react'

const bookings = [
  { day: 'Sáb', date: '22', place: 'Churrasqueira', time: '14h às 18h', status: 'Confirmada', confirmed: true },
  { day: 'Ter', date: '25', place: 'Quadra de tênis', time: '19h às 20h', status: 'Confirmada', confirmed: true },
  { day: 'Sex', date: '05', place: 'Salão de festas', time: '19h às 23h', status: 'Em aprovação', confirmed: false },
]

export function UpcomingBookingsCard() {
  return (
    <div className="lp:flex lp:size-full lp:flex-col">
      <div className="lp:flex lp:items-center lp:justify-between lp:border-b lp:border-border lp:px-5 lp:py-3.5">
        <span className="lp:flex lp:items-center lp:gap-2 lp:text-sm lp:font-semibold"><CalendarCheck size={17} className="lp:text-primary" aria-hidden="true" /> Minhas próximas reservas</span>
        <span className="lp:rounded-full lp:bg-muted lp:px-2.5 lp:py-1 lp:text-[11px] lp:font-semibold lp:text-muted-foreground">Apt. 204</span>
      </div>
      <ul className="lp:flex lp:flex-1 lp:flex-col">
        {bookings.map((booking) => (
          <li key={booking.place} className="lp:flex lp:flex-1 lp:items-center lp:gap-4 lp:border-b lp:border-border lp:px-5 lp:last:border-b-0">
            <span className="lp:flex lp:w-11 lp:flex-col lp:items-center lp:rounded-lg lp:bg-primary/10 lp:py-1 lp:text-primary">
              <span className="lp:text-[10px] lp:font-semibold lp:uppercase lp:leading-4">{booking.day}</span>
              <span className="lp:text-base lp:font-bold lp:leading-5">{booking.date}</span>
            </span>
            <span className="lp:flex lp:flex-col">
              <span className="lp:text-sm lp:font-semibold lp:leading-5">{booking.place}</span>
              <span className="lp:text-xs lp:leading-5 lp:text-muted-foreground">{booking.time}</span>
            </span>
            <span className={`lp:ml-auto lp:rounded-full lp:px-2.5 lp:py-1 lp:text-[11px] lp:font-semibold ${booking.confirmed ? 'lp:bg-secondary/15 lp:text-secondary' : 'lp:border lp:border-border lp:text-muted-foreground'}`}>{booking.status}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
