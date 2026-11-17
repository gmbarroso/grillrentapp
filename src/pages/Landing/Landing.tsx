import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  ChevronDown,
  ClipboardCheck,
  Database,
  Mail,
  Menu,
  MessageCircle,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react'
import { HeroStack } from './components/hero-stack'
import { LandingPricing } from './components/landing-pricing'
import { ScrollStory } from './components/scroll-story'

const features = [
  { icon: MessageCircle, title: 'Comunicação pelo WhatsApp', text: 'Leve avisos e conversas para perto de quem precisa saber, sem perder o histórico.' },
  { icon: ClipboardCheck, title: 'Reservas sem limite', text: 'Cadastre todos os recursos do condomínio e organize cada reserva com clareza.' },
  { icon: ShieldCheck, title: 'Mais transparência', text: 'Históricos, auditoria e dados organizados para decisões mais seguras.' },
  { icon: BarChart3, title: 'Gestão baseada em dados', text: 'Acompanhe o que acontece no condomínio e transforme informação em ação.' },
  { icon: Bell, title: 'Central de avisos', text: 'Comunicados importantes em um só lugar, acessíveis para todos.' },
  { icon: Database, title: 'Controle de estoque', text: 'Saiba o que entra, o que sai e o que precisa ser reposto.' },
]

const views = [
  { id: 'moradores', label: 'Moradores', title: 'Tudo o que o morador precisa, na palma da mão.', copy: 'Reservas, avisos, pagamentos e comunicação em uma experiência simples.', items: ['Reservar áreas comuns', 'Receber avisos importantes', 'Acompanhar pagamentos'] },
  { id: 'administracao', label: 'Administração', title: 'Uma visão completa para administrar melhor.', copy: 'Mais controle sobre recursos, pessoas, reservas e informações do condomínio.', items: ['Gerenciar moradores e recursos', 'Auditar reservas e pagamentos', 'Controlar avisos e estoque'] },
]

import './landing.css'

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeView, setActiveView] = useState('moradores')
  const [submitted, setSubmitted] = useState(false)
  const active = views.find((view) => view.id === activeView) ?? views[0]

  useEffect(() => {
    const previousScrollBehavior = document.documentElement.style.scrollBehavior
    document.documentElement.style.scrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    document.documentElement.classList.add('reveal-ready')
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]')
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.16, rootMargin: '0px 0px -32px 0px' })

    targets.forEach((target) => observer.observe(target))
    return () => {
      observer.disconnect()
      document.documentElement.classList.remove('reveal-ready')
      document.documentElement.style.scrollBehavior = previousScrollBehavior
    }
  }, [])

  return (
    <main className="seuze-landing lp:min-h-screen lp:overflow-x-clip lp:bg-background lp:text-foreground">
      <nav className="lp:mx-auto lp:flex lp:max-w-7xl lp:items-center lp:justify-between lp:px-6 lp:py-5 lp:lg:px-10">
        <a href="#inicio" className="lp:flex lp:items-center lp:gap-3" aria-label="Seu.Zé início">
          <img src="/images/seu-ze-mascot.png" alt="" aria-hidden="true" className="lp:size-14 lp:object-contain" />
          <span className="lp:text-2xl lp:font-bold lp:tracking-tight lp:text-primary">Seu<span className="lp:text-primary">.</span><span className="lp:text-secondary">Zé</span></span>
        </a>
        <div className="lp:hidden lp:items-center lp:gap-8 lp:text-sm lp:font-medium lp:text-muted-foreground lp:lg:flex">
          <a href="#plataforma" className="lp:transition-colors lp:hover:text-foreground">Plataforma</a>
          <a href="#diferenciais" className="lp:transition-colors lp:hover:text-foreground">Diferenciais</a>
          <a href="#publicos" className="lp:transition-colors lp:hover:text-foreground">Para quem é</a>
          <a href="#planos" className="lp:transition-colors lp:hover:text-foreground">Planos</a>
        </div>
        <div className="lp:hidden lp:items-center lp:gap-4 lp:lg:flex">
          <a href="/login" className="lp:text-sm lp:font-semibold lp:text-primary lp:transition-colors lp:hover:text-secondary">Entrar</a>
          <a href="/signup" className="signup-cta lp:flex lp:items-center lp:gap-2 lp:rounded-full lp:px-5 lp:py-3 lp:text-sm lp:font-semibold lp:transition-transform lp:hover:-translate-y-0.5">Teste grátis por 15 dias <ArrowRight size={16} /></a>
        </div>
        <button className="lp:rounded-full lp:p-2 lp:lg:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'}>{menuOpen ? <X /> : <Menu />}</button>
      </nav>
      {menuOpen && <div className="lp:mx-6 lp:flex lp:flex-col lp:gap-4 lp:rounded-2xl lp:border lp:border-border lp:bg-card lp:p-5 lp:text-sm lp:font-medium lp:shadow-lg lp:lg:hidden"><a href="#plataforma" onClick={() => setMenuOpen(false)}>Plataforma</a><a href="#diferenciais" onClick={() => setMenuOpen(false)}>Diferenciais</a><a href="#planos" onClick={() => setMenuOpen(false)}>Planos</a><a href="/login" onClick={() => setMenuOpen(false)} className="lp:text-primary">Entrar</a><a href="/signup" onClick={() => setMenuOpen(false)} className="signup-cta lp:rounded-full lp:px-5 lp:py-3 lp:text-center lp:font-semibold">Teste grátis por 15 dias</a></div>}

      <HeroStack>
          <p className="lp:mb-6 lp:flex lp:items-center lp:gap-2 lp:text-sm lp:font-semibold lp:uppercase lp:tracking-[0.18em] lp:text-secondary"><span className="lp:size-2 lp:rounded-full lp:bg-secondary" /> O zelador digital</p>
          <h1 className="lp:max-w-3xl lp:text-balance lp:text-5xl lp:font-bold lp:leading-[1.04] lp:tracking-[-0.055em] lp:sm:text-6xl lp:lg:text-7xl"><span className="line-mask"><span style={{ animationDelay: '80ms' }}>Mais transparência.</span></span> <span className="line-mask"><span className="lp:text-primary" style={{ animationDelay: '220ms' }}>Mais cuidado.</span></span> <span className="line-mask"><span style={{ animationDelay: '360ms' }}>Um condomínio conectado.</span></span></h1>
          <p data-reveal="up" data-reveal-delay="3" className="lp:mt-7 lp:max-w-xl lp:text-pretty lp:text-lg lp:leading-8 lp:text-muted-foreground">O Seu.Zé aproxima moradores e administração em uma única plataforma para comunicar, reservar, organizar e cuidar melhor do espaço de todos.</p>
          <div data-reveal="up" data-reveal-delay="4" className="lp:mt-9 lp:flex lp:flex-col lp:gap-3 lp:sm:flex-row"><a href="/signup" className="signup-cta lp:inline-flex lp:items-center lp:justify-center lp:gap-2 lp:rounded-full lp:px-6 lp:py-3.5 lp:font-semibold lp:shadow-lg lp:transition-transform lp:hover:-translate-y-0.5">Cadastrar meu condomínio <ArrowRight size={18} /></a><a href="#plataforma" className="lp:inline-flex lp:items-center lp:justify-center lp:gap-2 lp:rounded-full lp:border lp:border-border lp:bg-card lp:px-6 lp:py-3.5 lp:font-semibold lp:transition-colors lp:hover:bg-muted">Conhecer a plataforma <ChevronDown size={17} /></a></div>
          <p className="lp:mt-3 lp:text-sm lp:text-muted-foreground">15 dias grátis para conhecer o Seu.Zé.</p>
          <div className="lp:mt-12 lp:flex lp:flex-wrap lp:gap-x-7 lp:gap-y-3 lp:text-sm lp:text-muted-foreground"><span className="lp:flex lp:items-center lp:gap-2"><Check size={16} className="lp:text-secondary" /> Uma plataforma para todos</span><span className="lp:flex lp:items-center lp:gap-2"><Check size={16} className="lp:text-secondary" /> Dados organizados e protegidos</span></div>
      </HeroStack>

      <section className="lp:border-y lp:border-border lp:bg-muted/40"><div className="lp:mx-auto lp:flex lp:max-w-7xl lp:flex-wrap lp:items-center lp:justify-center lp:gap-x-12 lp:gap-y-4 lp:px-6 lp:py-7 lp:text-center lp:text-sm lp:font-medium lp:text-muted-foreground lp:lg:justify-between lp:lg:px-10"><span>Para síndicos</span><span>Para administradoras</span><span>Para moradores</span><span className="lp:text-primary">Uma plataforma para todos</span></div></section>

      <section id="plataforma" className="lp:mx-auto lp:max-w-7xl lp:px-6 lp:py-24 lp:lg:px-10 lp:lg:py-32"><div className="lp:max-w-2xl" data-reveal="left"><p className="lp:mb-4 lp:text-sm lp:font-semibold lp:uppercase lp:tracking-[0.18em] lp:text-secondary">A mesma experiência para todos</p><h2 className="lp:text-balance lp:text-4xl lp:font-bold lp:tracking-[-0.04em] lp:sm:text-5xl">Moradores e administração no mesmo lugar.</h2><p className="lp:mt-5 lp:text-lg lp:leading-8 lp:text-muted-foreground">Quando a informação circula em uma plataforma organizada, o condomínio ganha clareza, cuidado e confiança.</p></div><div className="lp:mt-12 lp:grid lp:gap-5 lp:lg:grid-cols-[.85fr_1.15fr]"><div className="lp:flex lp:flex-col lp:gap-3">{views.map((view) => <button key={view.id} onClick={() => setActiveView(view.id)} className={`lp:rounded-2xl lp:border lp:p-5 lp:text-left lp:transition-all ${activeView === view.id ? 'lp:border-primary lp:bg-primary lp:text-primary-foreground lp:shadow-xl lp:shadow-primary/10' : 'lp:border-border lp:bg-card lp:hover:border-primary/40'}`}><div className="lp:flex lp:items-center lp:justify-between"><span className="lp:font-semibold">{view.label}</span><ArrowRight size={17} /></div><p className={`lp:mt-2 lp:text-sm lp:leading-6 ${activeView === view.id ? 'lp:text-primary-foreground/70' : 'lp:text-muted-foreground'}`}>{view.copy}</p></button>)}</div><div className="lp:rounded-3xl lp:border lp:border-border lp:bg-primary lp:p-8 lp:text-primary-foreground lp:sm:p-10"><div className="lp:flex lp:items-center lp:justify-between"><span className="lp:rounded-full lp:bg-primary-foreground/10 lp:px-3 lp:py-1.5 lp:text-xs lp:font-semibold">{active.label}</span><Users size={22} className="lp:text-secondary" /></div><h3 className="lp:mt-14 lp:max-w-lg lp:text-3xl lp:font-bold lp:tracking-[-0.035em] lp:sm:text-4xl">{active.title}</h3><div className="lp:mt-8 lp:grid lp:gap-3 lp:sm:grid-cols-3">{active.items.map((item) => <div key={item} className="lp:rounded-2xl lp:border lp:border-primary-foreground/15 lp:bg-primary-foreground/5 lp:p-4 lp:text-sm lp:leading-5"><Check size={17} className="lp:mb-6 lp:text-secondary" />{item}</div>)}</div></div></div></section>

      <ScrollStory />

      <section id="diferenciais" className="lp:bg-primary lp:py-24 lp:text-primary-foreground lp:lg:py-32"><div className="lp:mx-auto lp:max-w-7xl lp:px-6 lp:lg:px-10"><div className="lp:flex lp:flex-col lp:justify-between lp:gap-8 lp:lg:flex-row lp:lg:items-end"><div><p className="lp:mb-4 lp:text-sm lp:font-semibold lp:uppercase lp:tracking-[0.18em] lp:text-secondary">Tudo conectado</p><h2 className="lp:max-w-2xl lp:text-balance lp:text-4xl lp:font-bold lp:tracking-[-0.04em] lp:sm:text-5xl">A rotina do condomínio, com mais clareza.</h2></div><p className="lp:max-w-md lp:text-lg lp:leading-8 lp:text-primary-foreground/70">Ferramentas pensadas para reduzir ruído, proteger informações e deixar o espaço de todos mais bem cuidado.</p></div><div className="lp:mt-14 lp:grid lp:gap-px lp:overflow-hidden lp:rounded-3xl lp:border lp:border-primary-foreground/15 lp:bg-primary-foreground/15 lp:sm:grid-cols-2 lp:lg:grid-cols-3">{features.map(({ icon: Icon, title, text }, index) => <article key={title} data-reveal="card" style={{ '--card-index': index } as React.CSSProperties} className="lp:bg-primary lp:p-7 lp:transition-colors lp:hover:bg-primary-foreground/5"><Icon size={23} className="lp:text-secondary" /><h3 className="lp:mt-10 lp:text-lg lp:font-semibold">{title}</h3><p className="lp:mt-3 lp:text-sm lp:leading-6 lp:text-primary-foreground/65">{text}</p></article>)}</div></div></section>

      <section id="publicos" className="lp:mx-auto lp:max-w-7xl lp:px-6 lp:py-24 lp:lg:px-10 lp:lg:py-32"><div className="lp:grid lp:gap-14 lp:lg:grid-cols-2 lp:lg:items-center"><div data-reveal="left"><p className="lp:mb-4 lp:text-sm lp:font-semibold lp:uppercase lp:tracking-[0.18em] lp:text-secondary">Mais que um aplicativo</p><h2 className="lp:text-balance lp:text-4xl lp:font-bold lp:tracking-[-0.04em] lp:sm:text-5xl">Quando todos participam, o condomínio evolui.</h2><p className="lp:mt-6 lp:max-w-xl lp:text-lg lp:leading-8 lp:text-muted-foreground">O Seu.Zé cria uma fonte confiável de informação para cada pessoa que faz o condomínio acontecer.</p><div className="lp:mt-9 lp:space-y-5"><div className="lp:flex lp:gap-4"><span className="lp:flex lp:size-9 lp:shrink-0 lp:items-center lp:justify-center lp:rounded-xl lp:bg-secondary/15 lp:text-secondary"><ShieldCheck size={18} /></span><div><h3 className="lp:font-semibold">Informação protegida</h3><p className="lp:mt-1 lp:text-sm lp:leading-6 lp:text-muted-foreground">Dados centralizados, histórico de ações e mais segurança operacional.</p></div></div><div className="lp:flex lp:gap-4"><span className="lp:flex lp:size-9 lp:shrink-0 lp:items-center lp:justify-center lp:rounded-xl lp:bg-secondary/15 lp:text-secondary"><BarChart3 size={18} /></span><div><h3 className="lp:font-semibold">Decisões mais inteligentes</h3><p className="lp:mt-1 lp:text-sm lp:leading-6 lp:text-muted-foreground">A administração entende melhor a rotina e consegue agir com contexto.</p></div></div></div></div><div className="lp:relative lp:rounded-3xl lp:bg-muted lp:p-7 lp:sm:p-10" data-reveal="right"><div className="lp:absolute lp:right-7 lp:top-7 lp:size-16 lp:rounded-full lp:border-8 lp:border-secondary/20" /><div className="lp:relative lp:grid lp:gap-4"><div className="lp:rounded-2xl lp:border lp:border-border lp:bg-card lp:p-5 lp:shadow-sm"><div className="lp:flex lp:items-center lp:justify-between"><span className="lp:text-sm lp:font-semibold">Comunicação registrada</span><span className="lp:rounded-full lp:bg-secondary/15 lp:px-2 lp:py-1 lp:text-[10px] lp:font-semibold lp:text-secondary-foreground">Enviado</span></div><p className="lp:mt-4 lp:text-sm lp:text-muted-foreground">Aviso sobre manutenção da área comum</p><div className="lp:mt-4 lp:flex lp:items-center lp:gap-2 lp:text-xs lp:text-muted-foreground"><Mail size={14} /> Todos os moradores · 10:42</div></div><div className="lp:ml-8 lp:rounded-2xl lp:border lp:border-border lp:bg-card lp:p-5 lp:shadow-sm lp:sm:ml-16"><div className="lp:flex lp:items-center lp:gap-2"><span className="lp:size-2 lp:rounded-full lp:bg-secondary" /><span className="lp:text-sm lp:font-semibold">Histórico atualizado</span></div><p className="lp:mt-3 lp:text-sm lp:leading-6 lp:text-muted-foreground">Tudo o que acontece fica organizado para consulta.</p></div></div></div></div></section>

      <LandingPricing />

      <section id="demonstracao" className="lp:mx-6 lp:mb-20 lp:overflow-hidden lp:rounded-[2rem] lp:bg-secondary lp:px-6 lp:py-16 lp:text-secondary-foreground lp:sm:px-12 lp:lg:mx-auto lp:lg:max-w-7xl lp:lg:px-20 lp:lg:py-20">
        <div className="lp:grid lp:gap-12 lp:lg:grid-cols-[1fr_.8fr] lp:lg:items-center">
          <div data-reveal="left">
            <p className="lp:mb-4 lp:text-sm lp:font-semibold lp:uppercase lp:tracking-[0.18em] lp:text-secondary-foreground/60">Experimente por 15 dias grátis</p>
            <h2 className="lp:max-w-xl lp:text-balance lp:text-4xl lp:font-bold lp:tracking-[-0.045em] lp:sm:text-5xl">Seu condomínio mais organizado começa aqui.</h2>
            <p className="lp:mt-5 lp:max-w-lg lp:text-lg lp:leading-8 lp:text-secondary-foreground/75">Experimente o Seu.Zé grátis por 15 dias e conheça a plataforma na prática.</p>
          </div>
          <div data-reveal="right" data-reveal-delay="1" className="lp:rounded-3xl lp:bg-card lp:p-6 lp:text-foreground lp:shadow-xl lp:sm:p-8">
            <h3 className="lp:text-xl lp:font-bold">Comece pelo seu condomínio</h3>
            <p className="lp:mt-3 lp:text-sm lp:leading-6 lp:text-muted-foreground">Cadastre seu condomínio para começar a conhecer o Seu.Zé.</p>
            <a href="/signup" className="signup-cta lp:mt-6 lp:inline-flex lp:w-full lp:items-center lp:justify-center lp:gap-2 lp:rounded-xl lp:px-4 lp:py-3.5 lp:text-sm lp:font-semibold">Cadastrar meu condomínio <ArrowRight size={16} /></a>
            <p className="lp:mt-3 lp:text-center lp:text-sm lp:text-muted-foreground">15 dias grátis para conhecer a plataforma.</p>
            <details className="lp:mt-6 lp:border-t lp:border-border lp:pt-5">
              <summary className="lp:cursor-pointer lp:text-sm lp:font-semibold lp:text-primary">Prefere conversar? Solicitar demonstração</summary>
              <form className="lp:mt-5 lp:text-foreground" onSubmit={(event) => { event.preventDefault(); setSubmitted(true) }}>{submitted ? <div className="lp:py-8 lp:text-center"><span className="lp:mx-auto lp:flex lp:size-12 lp:items-center lp:justify-center lp:rounded-full lp:bg-secondary/15 lp:text-secondary"><Check /></span><h3 className="lp:mt-5 lp:text-xl lp:font-bold">Solicitação recebida.</h3><p className="lp:mt-2 lp:text-sm lp:leading-6 lp:text-muted-foreground">Nossa equipe entrará em contato em breve.</p></div> : <><h3 className="lp:text-xl lp:font-bold">Solicite uma demonstração</h3><div className="lp:mt-5 lp:grid lp:gap-3"><input required aria-label="Seu nome" placeholder="Seu nome" className="lp:rounded-xl lp:border lp:border-border lp:bg-background lp:px-4 lp:py-3 lp:text-sm lp:outline-none lp:ring-primary/20 lp:placeholder:text-muted-foreground lp:focus:ring-4" /><input required type="email" aria-label="Seu melhor e-mail" placeholder="Seu melhor e-mail" className="lp:rounded-xl lp:border lp:border-border lp:bg-background lp:px-4 lp:py-3 lp:text-sm lp:outline-none lp:ring-primary/20 lp:placeholder:text-muted-foreground lp:focus:ring-4" /><input aria-label="Condomínio ou administradora" placeholder="Condomínio ou administradora" className="lp:rounded-xl lp:border lp:border-border lp:bg-background lp:px-4 lp:py-3 lp:text-sm lp:outline-none lp:ring-primary/20 lp:placeholder:text-muted-foreground lp:focus:ring-4" /><button className="lp:mt-2 lp:inline-flex lp:items-center lp:justify-center lp:gap-2 lp:rounded-xl lp:bg-primary lp:px-4 lp:py-3.5 lp:text-sm lp:font-semibold lp:text-primary-foreground lp:transition-opacity lp:hover:opacity-90">Quero conhecer o Seu.Zé <ArrowRight size={16} /></button></div></>}</form>
            </details>
          </div>
        </div>
      </section>

      <footer className="lp:mx-auto lp:flex lp:max-w-7xl lp:flex-col lp:gap-5 lp:px-6 lp:pb-10 lp:text-sm lp:text-muted-foreground lp:sm:flex-row lp:sm:items-center lp:sm:justify-between lp:lg:px-10"><div className="lp:flex lp:items-center lp:gap-2.5 lp:self-start"><img src="/images/seu-ze-mascot.png" alt="" aria-hidden="true" className="lp:size-9 lp:object-contain" /><span className="lp:text-lg lp:font-bold lp:tracking-tight lp:text-primary">Seu<span className="lp:text-primary">.</span><span className="lp:text-secondary">Zé</span></span></div><p>O zelador digital do seu condomínio.</p><p>© 2026 Seu.Zé</p></footer>
    </main>
  )
}
