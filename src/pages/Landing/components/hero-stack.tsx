import { useEffect, useRef, useState, type ReactNode } from 'react'
import { STAGE, clamp, easeInOut, lerp, layers, sceneAt, seg, timeline, toTransform, type LayerId } from '../story-scene'
import { UpcomingBookingsCard } from './upcoming-bookings-card'

const INTRO_END = timeline.agenda[1]
const INTRO_MS = 1400
const AUTOPLAY_MS = 5000
const EXPAND_END = 0.16
const STACK_START = 0.14

const steps = [
  { label: 'Agenda', text: 'Cada espaço do condomínio com a disponibilidade em tempo real.' },
  { label: 'Reserva', text: 'O pedido do morador vira uma reserva confirmada, sem planilha.' },
  { label: 'Comunicado', text: 'Avisos oficiais chegam a todos, inclusive pelo WhatsApp.' },
  { label: 'Minhas reservas', text: 'Cada morador acompanha o que reservou, tudo em um só lugar.' },
]

const initialScene = sceneAt(0)

export function HeroStack({ children }: { children: ReactNode }) {
  const sectionRef = useRef<HTMLElement>(null)
  const stickyRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const slotRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const deckRef = useRef<HTMLDivElement>(null)
  const figRef = useRef<HTMLParagraphElement>(null)
  const stepTextRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLOListElement>(null)
  const cardRefs = useRef<Partial<Record<LayerId, HTMLDivElement | null>>>({})
  const shadowRefs = useRef<Partial<Record<LayerId, HTMLDivElement | null>>>({})
  const [step, setStep] = useState(0)

  useEffect(() => {
    const section = sectionRef.current
    const sticky = stickyRef.current
    const slot = slotRef.current
    const panel = panelRef.current
    const box = boxRef.current
    const stage = stageRef.current
    if (!section || !sticky || !slot || !panel || !box || !stage) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const desktop = window.matchMedia('(min-width: 1024px)')

    let geom = { W: 0, H: 0, top: 0, left: 0, right: 0, bottom: 0, slotW: 0, slotH: 0 }
    let lastStep = -1
    let intro = 0
    let target = 0
    let shown = 0
    let raf = 0
    let followFrame = 0
    let autoplayStarted = false

    const renderStack = (p: number) => {
      const scene = sceneAt(p)
      for (const { id } of layers) {
        const card = cardRefs.current[id]
        const shadow = shadowRefs.current[id]
        const { card: cardPose, shadow: shadowPose } = scene.layers[id]
        if (card) {
          card.style.transform = toTransform(cardPose)
          card.style.opacity = cardPose.opacity.toFixed(3)
        }
        if (shadow) {
          shadow.style.transform = toTransform(shadowPose)
          shadow.style.opacity = shadowPose.opacity.toFixed(3)
          shadow.style.filter = `blur(${shadowPose.blur.toFixed(1)}px)`
        }
      }
      const deck = deckRef.current
      if (deck) {
        const settle = 1 - seg(p, timeline.proximasLift)
        const rotateX = (10 - 6 * p) * settle
        const rotateY = (-18 + 30 * p) * settle
        const rotateZ = (6 - 8 * p) * settle
        const y = Math.sin(p * Math.PI) * -18
        deck.style.transform = `translateY(${y.toFixed(2)}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) rotateZ(${rotateZ.toFixed(2)}deg)`
      }
      if (scene.step !== lastStep) {
        lastStep = scene.step
        setStep(scene.step)
      }
    }

    const placeStage = (cx: number, cy: number, scale: number) => {
      stage.style.left = `${cx.toFixed(1)}px`
      stage.style.top = `${cy.toFixed(1)}px`
      stage.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(4)})`
    }

    const renderFrame = (r: number) => {
      if (!desktop.matches) {
        panel.style.clipPath = ''
        for (const node of [textRef.current, figRef.current, stepTextRef.current, barRef.current]) {
          node?.style.removeProperty('opacity')
          node?.style.removeProperty('transform')
          node?.style.removeProperty('visibility')
          node?.style.removeProperty('left')
          node?.style.removeProperty('top')
        }
        placeStage(box.clientWidth / 2, box.clientHeight / 2, box.clientWidth / STAGE.width)
        return
      }
      const k = easeInOut(clamp(r / EXPAND_END, 0, 1))
      const { W, H, top, left, right, bottom, slotW, slotH } = geom
      panel.style.clipPath = `inset(${lerp(top, 0, k).toFixed(1)}px ${lerp(right, 0, k).toFixed(1)}px ${lerp(bottom, 0, k).toFixed(1)}px ${lerp(left, 0, k).toFixed(1)}px round ${lerp(28, 0, k).toFixed(1)}px)`

      const startScale = Math.min(slotW / STAGE.width, slotH / STAGE.height) * 0.98
      const endScale = Math.min(1.25, (H * 0.7) / STAGE.height, (W * 0.44) / STAGE.width)
      placeStage(lerp(left + slotW / 2, W * 0.62, k), lerp(top + slotH * 0.42, H * 0.46, k), lerp(startScale, endScale, k))

      const text = textRef.current
      if (text) {
        text.style.opacity = (1 - clamp(k * 1.6, 0, 1)).toFixed(3)
        text.style.transform = `translateX(${(-60 * k).toFixed(1)}px)`
        text.style.visibility = k > 0.98 ? 'hidden' : ''
      }
      const fig = figRef.current
      if (fig) {
        fig.style.left = `${lerp(left + 28, 40, k).toFixed(1)}px`
        fig.style.top = `${lerp(top + 24, 32, k).toFixed(1)}px`
      }
      const reveal = clamp((k - 0.55) / 0.45, 0, 1)
      if (stepTextRef.current) {
        stepTextRef.current.style.opacity = reveal.toFixed(3)
        stepTextRef.current.style.transform = `translateY(${(16 * (1 - reveal)).toFixed(1)}px)`
      }
      if (barRef.current) barRef.current.style.opacity = reveal.toFixed(3)
    }

    const sectionProgress = () => {
      const end = section.offsetTop + section.offsetHeight - window.innerHeight
      return clamp(window.scrollY / Math.max(end, 1), 0, 1)
    }

    const renderDesktop = (r: number) => {
      renderFrame(r)
      const stackR = clamp((r - STACK_START) / (1 - STACK_START), 0, 1)
      renderStack(Math.max(intro, INTRO_END + (1 - INTRO_END) * stackR))
    }

    const follow = () => {
      followFrame = 0
      shown += (target - shown) * 0.12
      if (Math.abs(target - shown) < 0.0004) shown = target
      renderDesktop(shown)
      if (shown !== target) followFrame = requestAnimationFrame(follow)
    }
    const kick = () => {
      target = sectionProgress()
      if (!followFrame) followFrame = requestAnimationFrame(follow)
    }

    const measure = () => {
      const s = sticky.getBoundingClientRect()
      const r = slot.getBoundingClientRect()
      geom = { W: s.width, H: s.height, top: r.top - s.top, left: r.left - s.left, right: s.right - r.right, bottom: s.bottom - r.bottom, slotW: r.width, slotH: r.height }
    }

    const animate = (from: number, to: number, duration: number, onFrame: (p: number) => void) => {
      cancelAnimationFrame(raf)
      const startedAt = performance.now()
      const tick = (now: number) => {
        const t = clamp((now - startedAt) / duration, 0, 1)
        onFrame(from + (to - from) * easeInOut(t))
        if (t < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || autoplayStarted) return
      autoplayStarted = true
      animate(0, 1, AUTOPLAY_MS, renderStack)
    }, { threshold: 0.4 })

    const setup = () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(followFrame)
      followFrame = 0
      observer.disconnect()
      autoplayStarted = false
      measure()
      if (reducedMotion.matches) {
        renderFrame(0)
        renderStack(1)
      } else if (desktop.matches) {
        intro = 0
        shown = target = sectionProgress()
        renderDesktop(shown)
        animate(0, INTRO_END, INTRO_MS, (p) => {
          intro = p
          renderDesktop(shown)
        })
      } else {
        renderFrame(0)
        renderStack(0)
        observer.observe(box)
      }
    }

    let resizeFrame = 0
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame)
      resizeFrame = requestAnimationFrame(() => {
        measure()
        if (desktop.matches && !reducedMotion.matches) renderDesktop(shown)
        else renderFrame(0)
      })
    })
    resize.observe(sticky)
    resize.observe(box)

    const onScroll = () => {
      if (desktop.matches && !reducedMotion.matches) kick()
    }

    setup()
    window.addEventListener('scroll', onScroll, { passive: true })
    reducedMotion.addEventListener('change', setup)
    desktop.addEventListener('change', setup)
    return () => {
      cancelAnimationFrame(raf)
      cancelAnimationFrame(followFrame)
      cancelAnimationFrame(resizeFrame)
      observer.disconnect()
      resize.disconnect()
      window.removeEventListener('scroll', onScroll)
      reducedMotion.removeEventListener('change', setup)
      desktop.removeEventListener('change', setup)
    }
  }, [])

  const current = steps[step]

  return (
    <section ref={sectionRef} id="inicio" aria-label="Seu.Zé, o zelador digital" className="lp:relative lp:motion-safe:lg:h-[420vh]">
      <div ref={stickyRef} className="lp:relative lp:lg:sticky lp:lg:top-0 lp:lg:h-svh lp:lg:overflow-hidden">
        <div className="lp:mx-auto lp:grid lp:h-full lp:max-w-7xl lp:gap-14 lp:px-6 lp:pb-12 lp:pt-16 lp:lg:grid-cols-2 lp:lg:items-center lp:lg:px-10 lp:lg:py-0">
          <div ref={textRef} className="lp:relative lp:z-10 lp:will-change-transform">{children}</div>
          <div ref={slotRef} aria-hidden="true" className="lp:hidden lp:h-[74svh] lp:lg:block" />
        </div>

        <div ref={panelRef} className="hero-panel lp:relative lp:mx-6 lp:mb-20 lp:overflow-hidden lp:rounded-3xl lp:lg:absolute lp:lg:inset-0 lp:lg:z-20 lp:lg:m-0 lp:lg:rounded-none">
          <p ref={figRef} className="lp:absolute lp:left-5 lp:top-4 lp:z-10 lp:text-[11px] lp:font-semibold lp:uppercase lp:tracking-[0.18em] lp:text-primary">Um dia no condomínio</p>

          <div ref={boxRef} className="lp:relative lp:mt-8 lp:aspect-[720/560] lp:lg:absolute lp:lg:mt-0 lp:lg:inset-0 lp:lg:aspect-auto">
            <div ref={stageRef} className="lp:absolute lp:left-1/2 lp:top-1/2" style={{ width: STAGE.width, height: STAGE.height, perspective: STAGE.perspective, transform: 'translate(-50%, -50%) scale(0.5)' }}>
              <div ref={deckRef} className="lp:absolute lp:inset-0 lp:will-change-transform lp:[transform-style:preserve-3d]">
                {layers.map((layer, index) => {
                  const pose = initialScene.layers[layer.id]
                  return [
                    <div
                      key={`${layer.id}-shadow`}
                      ref={(node) => { shadowRefs.current[layer.id] = node }}
                      aria-hidden="true"
                      className="lp:absolute lp:left-1/2 lp:top-1/2 lp:rounded-xl lp:bg-foreground lp:will-change-transform"
                      style={{ width: layer.width, height: layer.height, zIndex: index * 2, transform: toTransform(pose.shadow), opacity: 0 }}
                    />,
                    <div
                      key={layer.id}
                      ref={(node) => { cardRefs.current[layer.id] = node }}
                      className="lp:absolute lp:left-1/2 lp:top-1/2 lp:overflow-hidden lp:rounded-xl lp:border lp:border-border lp:bg-card lp:shadow-sm lp:will-change-transform lp:[backface-visibility:hidden]"
                      style={{ width: layer.width, height: layer.height, zIndex: index * 2 + 1, transform: toTransform(pose.card), opacity: 0 }}
                    >
                      {layer.src ? (
                        <img src={layer.src} alt={layer.alt} width={layer.width} height={layer.height} decoding="async" className="lp:block lp:size-full lp:object-cover lp:object-top" />
                      ) : (
                        <UpcomingBookingsCard />
                      )}
                    </div>,
                  ]
                })}
              </div>
            </div>
          </div>

          <div className="lp:pointer-events-none lp:absolute lp:inset-0 lp:mx-auto lp:hidden lp:max-w-7xl lp:items-center lp:px-10 lp:lg:flex">
            <div ref={stepTextRef} className="lp:flex lp:max-w-sm lp:flex-col lp:gap-4 lp:opacity-0" aria-live="polite">
              <div className="lp:flex lp:items-baseline lp:gap-4">
                <span key={`n-${step}`} className="story-swap lp:text-7xl lp:font-bold lp:tracking-[-0.06em] lp:text-primary">0{step + 1}</span>
                <h2 key={`l-${step}`} className="story-swap lp:text-3xl lp:font-bold lp:tracking-[-0.04em]">{current.label}</h2>
              </div>
              <p key={`t-${step}`} className="story-swap lp:text-pretty lp:text-lg lp:leading-8 lp:text-muted-foreground">{current.text}</p>
            </div>
          </div>

          <ol ref={barRef} aria-label="O que o Seu.Zé organiza" className="lp:grid lp:grid-cols-4 lp:gap-2 lp:px-5 lp:pb-5 lp:pt-2 lp:lg:absolute lp:lg:inset-x-0 lp:lg:bottom-0 lp:lg:mx-auto lp:lg:max-w-7xl lp:lg:gap-0 lp:lg:px-10 lp:lg:pb-8 lp:lg:opacity-0">
            {steps.map((item, index) => (
              <li key={item.label} className="lp:flex lp:flex-col lp:gap-2 lp:lg:pr-6" aria-current={index === step ? 'step' : undefined}>
                <span className={`lp:block lp:h-1 lp:rounded-full lp:transition-colors lp:duration-300 ${index <= step ? 'lp:bg-primary' : 'lp:bg-border'}`} />
                <span className={`lp:text-[11px] lp:font-semibold lp:uppercase lp:tracking-wider lp:transition-colors lp:duration-300 ${index === step ? 'lp:text-primary' : 'lp:text-muted-foreground'}`}><span className="lp:hidden lp:lg:inline">0{index + 1} · </span>{item.label}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
