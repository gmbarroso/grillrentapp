export type Pose = {
  x: number
  y: number
  z: number
  scale: number
  rotateX: number
  rotateZ: number
  opacity: number
}

export type ShadowPose = Pose & { blur: number }

export type LayerId = 'agenda' | 'reserva' | 'aviso' | 'proximas'

export type Window = readonly [number, number]

export const STAGE = { width: 720, height: 560, perspective: 1400 } as const

const DECK = { rotateX: 54, rotateZ: -34 } as const
const LAYER_GAP = 34
const DROP_HEIGHT = 360
const SHADOW_LIFT = 1.5

export const layers: ReadonlyArray<{
  id: LayerId
  src?: string
  alt: string
  width: number
  height: number
  rest: { x: number; y: number }
}> = [
  { id: 'agenda', src: '/landing/story/agenda.webp', alt: 'Agenda do Seu.Zé com horários disponíveis e calendário de novembro', width: 520, height: 207, rest: { x: 10, y: 70 } },
  { id: 'reserva', src: '/landing/story/reserva.webp', alt: 'Cartão de reserva da quadra de tênis com status confirmado', width: 300, height: 133, rest: { x: -150, y: 0 } },
  { id: 'aviso', src: '/landing/story/aviso.webp', alt: 'Comunicado oficial marcado como enviado pelo WhatsApp', width: 560, height: 78, rest: { x: 50, y: -60 } },
  { id: 'proximas', alt: 'Minhas próximas reservas: churrasqueira, quadra de tênis e salão de festas', width: 540, height: 262, rest: { x: 0, y: -120 } },
]

export const timeline = {
  agenda: [0.04, 0.2],
  reserva: [0.24, 0.4],
  aviso: [0.46, 0.62],
  proximas: [0.66, 0.8],
  proximasLift: [0.82, 0.97],
} as const satisfies Record<string, Window>

export const stepWindows: ReadonlyArray<Window> = [
  [0, 0.22],
  [0.22, 0.44],
  [0.44, 0.64],
  [0.64, 0.97],
]

const FRONT_POSE: Pose = { x: 0, y: -10, z: 240, scale: 1, rotateX: 0, rotateZ: 0, opacity: 1 }

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const easeOut = (t: number) => 1 - (1 - t) ** 3
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
export const linear = (p: number, [start, end]: Window) => clamp((p - start) / (end - start), 0, 1)
export const seg = (p: number, window: Window) => easeOut(linear(p, window))

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  z: lerp(a.z, b.z, t),
  scale: lerp(a.scale, b.scale, t),
  rotateX: lerp(a.rotateX, b.rotateX, t),
  rotateZ: lerp(a.rotateZ, b.rotateZ, t),
  opacity: lerp(a.opacity, b.opacity, t),
})

export function restPose(index: number): Pose {
  const { rest } = layers[index]
  return { x: rest.x, y: rest.y, z: index * LAYER_GAP, scale: 1, rotateX: DECK.rotateX, rotateZ: DECK.rotateZ, opacity: 1 }
}

export type Scene = {
  layers: Record<LayerId, { card: Pose; shadow: ShadowPose }>
  step: number
  stepProgress: number[]
}

export function sceneAt(rawP: number): Scene {
  const p = clamp(rawP, 0, 1)
  const lift = seg(p, timeline.proximasLift)
  const result = {} as Scene['layers']

  layers.forEach((layer, index) => {
    const window = timeline[layer.id]
    const t = seg(p, window)
    const rest = restPose(index)
    const start: Pose = { ...rest, z: rest.z + DROP_HEIGHT, rotateX: rest.rotateX - 18, rotateZ: rest.rotateZ - 14, opacity: 0 }
    let card: Pose = { ...lerpPose(start, rest, t), opacity: clamp(linear(p, window) / 0.2, 0, 1) }

    if (layer.id === 'proximas') {
      card = lerpPose(card, FRONT_POSE, lift)
    } else {
      card = { ...card, y: card.y + 70 * lift, opacity: card.opacity * (1 - 0.4 * lift) }
    }

    const shadowFade = layer.id === 'proximas' ? 1 - lift : 1
    result[layer.id] = {
      card,
      shadow: {
        ...rest,
        z: rest.z - LAYER_GAP + SHADOW_LIFT,
        y: rest.y + (layer.id === 'proximas' ? 0 : 70 * lift),
        blur: lerp(28, 6, t),
        opacity: lerp(0, 0.3, t) * shadowFade * (layer.id === 'proximas' ? 1 : 1 - 0.4 * lift),
      },
    }
  })

  const stepProgress = stepWindows.map((window) => linear(p, window))
  const step = Math.max(0, stepWindows.reduce((last, [start], index) => p >= start ? index : last, -1))

  return { layers: result, step, stepProgress }
}

export function toTransform(pose: Pose) {
  return `translate(-50%, -50%) translate3d(${pose.x.toFixed(2)}px, ${pose.y.toFixed(2)}px, 0) rotateX(${pose.rotateX.toFixed(2)}deg) rotateZ(${pose.rotateZ.toFixed(2)}deg) translateZ(${pose.z.toFixed(2)}px) scale(${pose.scale.toFixed(4)})`
}
