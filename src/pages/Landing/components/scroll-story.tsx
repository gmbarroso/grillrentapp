import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Check, CreditCard, History, MessageCircle } from 'lucide-react'

const steps = [
  { label: 'O pedido', text: 'Marina pede a churrasqueira para sábado direto pelo WhatsApp.' },
  { label: 'A reserva', text: 'O horário entra na agenda e todo o condomínio vê a disponibilidade.' },
  { label: 'A aprovação', text: 'A administração aprova e o pagamento é confirmado no mesmo fluxo.' },
  { label: 'O registro', text: 'Tudo fica no histórico. Morador e síndico veem o mesmo registro.' },
]

const timeline = [
  { time: '10:02', event: 'Pedido recebido pelo WhatsApp' },
  { time: '10:05', event: 'Horário reservado na agenda' },
  { time: '10:31', event: 'Aprovado pela administração' },
  { time: '10:32', event: 'Pagamento confirmado' },
]

export function ScrollStory() {
  const sectionRef = useRef<HTMLElement>(null)
  const [activeStep, setActiveStep] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    let frame = 0

    const update = () => {
      frame = 0
      const rect = section.getBoundingClientRect()
      const scrollable = rect.height - window.innerHeight
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(scrollable, 1)))
      section.style.setProperty('--story-progress', progress.toFixed(4))
      setActiveStep(Math.min(steps.length - 1, Math.floor(progress * steps.length * 0.999)))
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const step = steps[activeStep]

  return (
    <section ref={sectionRef} aria-label="Como uma reserva acontece no Seu.Zé" className="story-section lp:relative lp:h-[340vh] lp:bg-muted/60">
      <div className="lp:sticky lp:top-0 lp:flex lp:h-screen lp:items-center lp:overflow-hidden">
        <div className="lp:mx-auto lp:grid lp:w-full lp:max-w-7xl lp:gap-10 lp:px-6 lp:lg:grid-cols-[.8fr_1.2fr] lp:lg:items-center lp:lg:px-10">
          <div className="lp:flex lp:flex-col lp:gap-6">
            <p className="lp:text-sm lp:font-semibold lp:uppercase lp:tracking-[0.18em] lp:text-secondary">Uma reserva, do início ao fim</p>
            <div className="lp:flex lp:items-baseline lp:gap-4" aria-live="polite">
              <span key={`n-${activeStep}`} className="story-swap lp:font-heading lp:text-6xl lp:font-bold lp:tracking-[-0.06em] lp:text-primary lp:sm:text-7xl">0{activeStep + 1}</span>
              <h2 key={`l-${activeStep}`} className="story-swap lp:text-3xl lp:font-bold lp:tracking-[-0.04em] lp:sm:text-4xl">{step.label}</h2>
            </div>
            <p key={`t-${activeStep}`} className="story-swap lp:max-w-md lp:text-pretty lp:text-lg lp:leading-8 lp:text-muted-foreground">{step.text}</p>
            <ol className="lp:mt-2 lp:grid lp:grid-cols-4 lp:gap-2" aria-label="Etapas">
              {steps.map((item, index) => (
                <li key={item.label} className="lp:flex lp:flex-col lp:gap-2">
                  <span className="lp:relative lp:block lp:h-1 lp:overflow-hidden lp:rounded-full lp:bg-border">
                    <span className="story-bar lp:absolute lp:inset-0 lp:origin-left lp:rounded-full lp:bg-primary" style={{ '--i': index } as React.CSSProperties} />
                  </span>
                  <span className={`lp:text-[11px] lp:font-semibold lp:uppercase lp:tracking-wider lp:transition-colors ${index <= activeStep ? 'lp:text-primary' : 'lp:text-muted-foreground'}`}>0{index + 1}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="story-stage lp:flex lp:flex-col lp:gap-3 lp:sm:gap-4" aria-hidden="true">
            <div className="story-card lp:flex lp:max-w-sm lp:items-start lp:gap-3 lp:self-start lp:rounded-2xl lp:border lp:border-border lp:bg-card lp:p-4 lp:shadow-xl lp:shadow-primary/5" style={{ '--i': 0 } as React.CSSProperties}>
              <span className="lp:flex lp:size-9 lp:shrink-0 lp:items-center lp:justify-center lp:rounded-full lp:bg-secondary/15 lp:text-secondary"><MessageCircle size={18} /></span>
              <div className="lp:flex lp:flex-col lp:gap-1">
                <div className="lp:flex lp:items-center lp:justify-between lp:gap-6"><span className="lp:text-sm lp:font-semibold">Marina · Apt. 204</span><span className="lp:text-[11px] lp:text-muted-foreground">10:02</span></div>
                <p className="lp:text-sm lp:leading-6">Oi, Seu.Zé! A churrasqueira está livre no sábado à tarde?</p>
              </div>
            </div>

            <div className="story-card lp:flex lp:w-full lp:max-w-md lp:flex-col lp:gap-3 lp:self-end lp:rounded-2xl lp:border lp:border-border lp:bg-card lp:p-4 lp:shadow-xl lp:shadow-primary/5" style={{ '--i': 1 } as React.CSSProperties}>
              <div className="lp:flex lp:items-center lp:gap-2 lp:text-sm lp:font-semibold"><CalendarDays size={17} className="lp:text-primary" /> Churrasqueira · Sábado</div>
              <div className="lp:grid lp:grid-cols-4 lp:gap-2 lp:text-center lp:text-xs">
                {['10h', '12h', '14h', '16h'].map((slot) => (
                  <span key={slot} className={`lp:rounded-lg lp:border lp:py-2 ${slot === '14h' ? 'lp:border-primary lp:bg-primary lp:font-semibold lp:text-primary-foreground' : 'lp:border-border lp:text-muted-foreground'}`}>{slot}</span>
                ))}
              </div>
            </div>

            <div className="story-card lp:flex lp:max-w-sm lp:items-center lp:gap-3 lp:self-start lp:rounded-2xl lp:border lp:border-border lp:bg-card lp:p-4 lp:shadow-xl lp:shadow-primary/5 lp:sm:ml-12" style={{ '--i': 2 } as React.CSSProperties}>
              <span className="lp:flex lp:size-9 lp:shrink-0 lp:items-center lp:justify-center lp:rounded-full lp:bg-primary/10 lp:text-primary"><CreditCard size={18} /></span>
              <div className="lp:flex lp:flex-col"><span className="lp:text-sm lp:font-semibold">Reserva aprovada</span><span className="lp:text-xs lp:text-muted-foreground">Pagamento confirmado · R$ 80,00</span></div>
              <span className="lp:ml-auto lp:flex lp:size-6 lp:items-center lp:justify-center lp:rounded-full lp:bg-secondary lp:text-secondary-foreground"><Check size={14} /></span>
            </div>

            <div className="story-card lp:flex lp:flex-col lp:rounded-2xl lp:border lp:border-border lp:bg-card lp:shadow-2xl lp:shadow-primary/10" style={{ '--i': 3 } as React.CSSProperties}>
              <div className="lp:flex lp:items-center lp:justify-between lp:border-b lp:border-border lp:px-4 lp:py-3"><span className="lp:flex lp:items-center lp:gap-2 lp:text-sm lp:font-semibold"><History size={16} className="lp:text-primary" /> Histórico da reserva</span><span className="lp:text-[10px] lp:font-semibold lp:uppercase lp:tracking-wider lp:text-muted-foreground">Exemplo</span></div>
              <ul className="lp:flex lp:flex-col">
                {timeline.map((row, index) => (
                  <li key={row.event} className="story-row lp:flex lp:items-center lp:gap-4 lp:border-b lp:border-border lp:px-4 lp:py-2.5 lp:text-sm lp:last:border-b-0" style={{ '--r': index } as React.CSSProperties}>
                    <span className="lp:w-10 lp:text-xs lp:text-muted-foreground">{row.time}</span>
                    <span className={`lp:size-2 lp:rounded-full ${index === timeline.length - 1 ? 'lp:bg-secondary' : 'lp:bg-primary'}`} />
                    <span>{row.event}</span>
                  </li>
                ))}
              </ul>
              <p className="lp:rounded-b-2xl lp:bg-muted lp:px-4 lp:py-2.5 lp:text-xs lp:text-muted-foreground">Marina vê este mesmo registro no app.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
