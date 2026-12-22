import { JupiterMoons } from 'astronomy-engine'
import {
  bodyAt,
  dot,
  frameAt,
  fromAltAz,
  lightAt,
  RAD,
  rotate,
  toAltAz,
  type BodyName,
  type Vec,
} from './astro'
import type { Place } from '../places'
import { hex, mix, type Packed } from './palette'

export type Plot = (x: number, y: number, color: Packed) => void

/** Dark lava plains on the Moon's near side, in units of its radius. */
const MARIA = [
  [-0.3, -0.45, 0.32],
  [0.22, -0.38, 0.2],
  [0.42, -0.12, 0.24],
  [-0.62, -0.05, 0.3],
  [-0.35, 0.32, 0.24],
  [0.72, -0.35, 0.12],
  [0.62, 0.18, 0.16],
]

const LIT = hex('#f1efe2')
const MARE = hex('#b9b8b4')
const SHADE = hex('#252a45')

/**
 * A disc lit from one side.
 * @param phase phase angle in degrees: 0 fully lit, 180 fully dark
 * @param limb direction of the light on screen, radians, y down
 */
export function drawDisc(
  plot: Plot,
  cx: number,
  cy: number,
  r: number,
  phase: number,
  limb: number,
  color: (x: number, y: number) => Packed,
  shade: Packed = SHADE,
) {
  const c = Math.cos(limb)
  const s = Math.sin(limb)
  const k = -Math.cos(phase * RAD)
  const n = Math.ceil(r)
  for (let y = -n; y <= n; y++)
    for (let x = -n; x <= n; x++) {
      const u = x / (r + 0.35)
      const v = y / (r + 0.35)
      if (u * u + v * v > 1) continue
      const along = u * c + v * s
      const across = v * c - u * s
      const lit = along >= k * Math.sqrt(1 - across * across)
      plot(cx + x, cy + y, lit ? color(u, v) : shade)
    }
}

/** `tilt` turns the face as it rises, crosses and sets. */
export const moonColor =
  (tilt = 0) =>
  (x: number, y: number) => {
    const u = x * Math.cos(tilt) + y * Math.sin(tilt)
    const v = y * Math.cos(tilt) - x * Math.sin(tilt)
    return MARIA.some(([mx, my, mr]) => Math.hypot(u - mx!, v - my!) < mr!) ? MARE : LIT
  }

/** Screen angles (y down, zenith up) from a body toward the Sun and celestial north. */
export function skyAngles(ms: number, place: Place, body: Vec) {
  const m = frameAt(ms, place)
  const at = rotate(m, body)
  const { alt, az } = toAltAz(at)
  const up = fromAltAz({ alt: alt + 90, az })
  const right: Vec = [Math.cos(az * RAD), -Math.sin(az * RAD), 0]
  const angle = (v: Vec) => Math.atan2(-dot(v, up), dot(v, right))
  return {
    sun: angle(rotate(m, bodyAt('Sun', ms, place).vec)),
    north: angle(rotate(m, [0, 0, 1])),
  }
}

const PLAIN: Partial<Record<BodyName, [string, string]>> = {
  Mercury: ['#c9b8a6', '#a3917f'],
  Venus: ['#fff6d6', '#f3e2ac'],
  Uranus: ['#a9e4e6', '#8fd0d6'],
}
const NIGHT_SIDE = hex('#14172c')
const BANDS = [
  '#c9a583',
  '#f0dcbc',
  '#b9805a',
  '#f5e8cf',
  '#e6cda8',
  '#a9694a',
  '#ecd6b2',
  '#c4a184',
].map(hex)
const SATURN = ['#d8bf8c', '#ecd8a6', '#dcc48f', '#f3e3b8', '#cfb27c'].map(hex)

export const PORTRAIT = { w: 104, h: 56 }

/** The view through a telescope, as a sprite. North is up except for the Moon. */
export function drawPortrait(plot: Plot, body: BodyName, ms: number, place: Place) {
  const cx = PORTRAIT.w / 2
  const cy = PORTRAIT.h / 2
  const { vec, dist } = bodyAt(body, ms, place)
  const light = lightAt(body, ms)
  const angles = skyAngles(ms, place, vec)
  // Rotate so celestial north is up.
  const limb = angles.sun - angles.north - Math.PI / 2

  if (body === 'Moon') {
    drawDisc(plot, cx, cy, 24, light.angle, angles.sun, moonColor(angles.north + Math.PI / 2))
    return
  }
  if (body === 'Jupiter') {
    const r = 9
    drawDisc(plot, cx, cy, r, 0, 0, (_, v) => BANDS[Math.floor(((v + 1) / 2) * 7.99)]!)
    plot(cx + 4, cy + 3, hex('#d4553a'))
    plot(cx + 5, cy + 3, hex('#d4553a'))
    const moons = JupiterMoons(new Date(ms - dist * 499_005))
    const ra = Math.atan2(vec[1], vec[0])
    const east: Vec = [-Math.sin(ra), Math.cos(ra), 0]
    const north: Vec = [-vec[2] * Math.cos(ra), -vec[2] * Math.sin(ra), Math.hypot(vec[0], vec[1])]
    const RJ = 71_492 / 149_597_870.7
    for (const m of [moons.io, moons.europa, moons.ganymede, moons.callisto]) {
      const p: Vec = [m.x / RJ, m.y / RJ, m.z / RJ]
      const x = -dot(p, east)
      const y = -dot(p, north)
      // Behind the planet's disc.
      if (dot(p, vec) > 0 && Math.hypot(x, y) < 1) continue
      const px = Math.round(cx + Math.sign(x) * (Math.abs(x) * 1.55 + r - 1))
      plot(px, Math.round(cy + y * 1.55), hex('#ffffff'))
      plot(px + 1, Math.round(cy + y * 1.55), hex('#cfd6ee'))
    }
    return
  }
  if (body === 'Saturn') {
    const r = 12
    const b = Math.sin((light.ringTilt ?? 0) * RAD)
    const ring = (front: boolean) => {
      for (let y = -r * 2; y <= r * 2; y++) {
        if (y !== 0 && y > 0 !== front) continue
        for (let x = -30; x <= 30; x++) {
          const d = Math.hypot(x, y / Math.max(Math.abs(b), 0.035)) / r
          if (d > 2.27 || d < 1.3 || (d > 1.95 && d < 2.03)) continue
          plot(cx + x, cy + y, hex(d < 1.55 ? '#8f7c5c' : d < 1.95 ? '#e9d5a4' : '#b9a57b'))
        }
      }
    }
    ring(false)
    drawDisc(plot, cx, cy, r, 0, 0, (_, v) => SATURN[Math.floor(((v + 1) / 2) * 4.99)]!)
    ring(true)
    return
  }
  if (body === 'Mars') {
    const red = hex('#d9683f')
    const dark = hex('#a3472e')
    drawDisc(
      plot,
      cx,
      cy,
      15,
      light.angle,
      limb,
      (u, v) =>
        v < -0.86
          ? hex('#f7efe8')
          : Math.abs(v - 0.15 - Math.sin(u * 5) * 0.12) < 0.14 && u > -0.6 && u < 0.7
            ? dark
            : red,
      NIGHT_SIDE,
    )
    return
  }
  const [a, b] = (PLAIN[body] ?? ['#ffffff', '#dddddd']).map(hex) as [Packed, Packed]
  drawDisc(
    plot,
    cx,
    cy,
    body === 'Venus' ? 18 : 11,
    light.angle,
    limb,
    (u, v) => (Math.sin(v * 9 + u * 2) > 0.55 ? b : mix(a, b, 0.15)),
    NIGHT_SIDE,
  )
}
