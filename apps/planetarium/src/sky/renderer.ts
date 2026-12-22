import {
  clamp,
  dot,
  fromAltAz,
  frameAt,
  bodyAt,
  lightAt,
  PLANETS,
  RAD,
  rotate,
  toAltAz,
  wrap360,
  type AltAz,
  type Frame,
  type PlanetName,
  type Vec,
} from './astro'
import { CONSTELLATIONS, DEEP_SKY, MILKY_WAY, STARS, getObject } from './catalog'
import { FAR, horizonAt, NEAR, WINDOW } from './landscape'
import { BAYER, hex, MILKY, mix, skyRamp, starColor, type Packed } from './palette'
import { drawDisc, moonColor } from './sprites'
import type { Place } from '../places'

export interface View extends AltAz {
  /** Field of view across the shorter side, degrees. */
  fov: number
}

export interface SkyOptions {
  lines: boolean
  names: boolean
  milkyWay: boolean
}

export interface Meteor {
  /** Radiant and the direction of travel, unit vectors at right angles. */
  from: Vec
  toward: Vec
  start: number
  length: number
  born: number
  life: number
}

export interface Scene {
  ms: number
  place: Place
  view: View
  options: SkyOptions
  focus: string | null
  highlight: readonly string[]
  meteors: readonly Meteor[]
  /** Wall-clock time for twinkling, or 0 to hold still. */
  tick: number
}

interface Hit {
  id: string
  x: number
  y: number
  reach: number
  rank: number
}

const WHITE = hex('#ffffff')
const LINE = hex('#4f69a8')
const LINE_ON = hex('#00e5ff')
const PLANET_COLOR: Record<PlanetName, Packed> = {
  Mercury: hex('#d8c7b4'),
  Venus: hex('#fffbe6'),
  Mars: hex('#ff7d4d'),
  Jupiter: hex('#ffe6bd'),
  Saturn: hex('#f2d58e'),
  Uranus: hex('#9fe3e6'),
}
const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']

export class SkyRenderer {
  private low: CanvasRenderingContext2D
  private text: CanvasRenderingContext2D
  /** CSS size, and the size of one sky pixel in CSS pixels. */
  private w = 0
  private h = 0
  private px = 3
  private cols = 0
  private rows = 0
  private image: ImageData | null = null
  private out = new Uint32Array(0)
  private base = new Uint32Array(0)
  private solid = new Uint8Array(0)
  private baseKey = ''
  private hits: Hit[] = []
  private scale = 1
  private axes: [Vec, Vec, Vec] = [
    [0, 1, 0],
    [1, 0, 0],
    [0, 0, 1],
  ]

  constructor(sky: HTMLCanvasElement, labels: HTMLCanvasElement) {
    this.low = sky.getContext('2d', { alpha: false })!
    this.text = labels.getContext('2d')!
  }

  resize(w: number, h: number) {
    const dpr = window.devicePixelRatio || 1
    this.w = w
    this.h = h
    this.px = w * h > 420_000 ? 3 : 2
    this.cols = Math.max(1, Math.ceil(w / this.px))
    this.rows = Math.max(1, Math.ceil(h / this.px))
    const { canvas } = this.low
    canvas.width = this.cols
    canvas.height = this.rows
    canvas.style.width = `${this.cols * this.px}px`
    canvas.style.height = `${this.rows * this.px}px`
    this.text.canvas.width = Math.round(w * dpr)
    this.text.canvas.height = Math.round(h * dpr)
    this.text.setTransform(dpr, 0, 0, dpr, 0, 0)
    this.image = this.low.createImageData(this.cols, this.rows)
    this.out = new Uint32Array(this.image.data.buffer)
    this.base = new Uint32Array(this.out.length)
    this.solid = new Uint8Array(this.out.length)
    this.baseKey = ''
  }

  /** CSS pixels per radian at the centre of the view. */
  pixelsPerRadian(fov: number) {
    return Math.min(this.w, this.h) / 2 / (2 * Math.tan((fov * RAD) / 4))
  }

  pick(x: number, y: number): string | null {
    let best: Hit | null = null
    let score = Infinity
    for (const hit of this.hits) {
      const d = Math.hypot(hit.x - x, hit.y - y)
      if (d > hit.reach) continue
      if (d + hit.rank * 5 < score) {
        score = d + hit.rank * 5
        best = hit
      }
    }
    return best?.id ?? null
  }

  /** Stereographic projection of a horizontal vector, in CSS pixels. */
  private project(v: Vec): [number, number] | null {
    const [f, r, u] = this.axes
    const depth = dot(v, f)
    if (depth < -0.4) return null
    const k = (2 / (1 + depth)) * this.scale
    return [this.w / 2 + dot(v, r) * k, this.h / 2 - dot(v, u) * k]
  }

  private plot = (x: number, y: number, color: Packed, alpha = 1) => {
    x |= 0
    y |= 0
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return
    const i = y * this.cols + x
    if (this.solid[i]) return
    this.out[i] = alpha >= 1 ? color : mix(this.out[i]!, color, alpha)
  }

  draw(scene: Scene) {
    if (!this.image || !this.w) return
    const { ms, place, view, options } = scene
    const forward = fromAltAz(view)
    const right: Vec = [Math.cos(view.az * RAD), -Math.sin(view.az * RAD), 0]
    const up: Vec = [
      right[1] * forward[2],
      -right[0] * forward[2],
      right[0] * forward[1] - right[1] * forward[0],
    ]
    this.axes = [forward, right, up]
    this.scale = this.pixelsPerRadian(view.fov)
    this.hits = []

    const frame = frameAt(ms, place)
    const sun = rotate(frame, bodyAt('Sun', ms, place).vec)
    const sunAlt = toAltAz(sun).alt
    const moonBody = bodyAt('Moon', ms, place).vec
    const moon = rotate(frame, moonBody)
    const moonLight = lightAt('Moon', ms)
    const glare = moon[2] > 0 ? moonLight.fraction * Math.min(1, moon[2] * 3) : 0

    const key = [
      Math.round(ms / 15_000),
      view.az.toFixed(3),
      view.alt.toFixed(3),
      view.fov.toFixed(3),
      place.lat,
      place.lon,
      options.milkyWay,
    ].join()
    if (key !== this.baseKey) {
      this.paintBase(frame, sun, sunAlt, glare, options.milkyWay)
      this.baseKey = key
    }
    this.out.set(this.base)

    const ctx = this.text
    ctx.clearRect(0, 0, this.w, this.h)
    const labels = new Labels(ctx, this.w, this.h)

    // Faintest star shown: fewer in twilight and wide views, more when zoomed in.
    const dark = clamp((-sunAlt - 3) / 12, 0, 1)
    const limit = Math.min(6, 4.9 + (70 - view.fov) / 30) * dark - (1 - dark) * 3
    const zoomed = view.fov < 40

    if (dark > 0.25) this.drawLines(scene, frame, labels, dark)
    this.drawCardinals(labels)

    if (sunAlt > -1) {
      const p = this.project(sun)
      if (p) {
        const r = 8
        const [x, y] = [p[0] / this.px, p[1] / this.px]
        for (let dy = -r - 4; dy <= r + 4; dy++)
          for (let dx = -r - 4; dx <= r + 4; dx++) {
            const d = Math.hypot(dx, dy)
            if (d <= r) this.plot(x + dx, y + dy, hex('#fff7c2'))
            else if (d <= r + 4 && (dx + dy) & 1) this.plot(x + dx, y + dy, hex('#ffe58a'), 0.6)
          }
        this.hits.push({ id: 'body:Sun', x: p[0], y: p[1], reach: 30, rank: 0 })
      }
    }

    // Moon and planets come before stars in the label queue.
    const visible = (v: Vec) => toAltAz(v).alt > horizonAt(toAltAz(v).az) - 0.3
    const mp = this.project(moon)
    if (mp && visible(moon)) {
      const r = clamp(0.0182 * (this.scale / this.px), 6, 24)
      const toward = this.screenAngle(moon, sun)
      const north = this.screenAngle(moon, rotate(frame, [0, 0, 1]))
      const cx = Math.round(mp[0] / this.px)
      const cy = Math.round(mp[1] / this.px)
      if (sunAlt < 0)
        for (let y = -r * 2; y <= r * 2; y++)
          for (let x = -r * 2; x <= r * 2; x++) {
            const d = Math.hypot(x, y) / r
            const strength = (2 - d) * 0.35 * moonLight.fraction
            if (d < 2 && BAYER[(((cy + y) & 3) << 2) | ((cx + x) & 3)]! + 0.5 < strength * 2)
              this.plot(cx + x, cy + y, hex('#8fa0d8'), strength)
          }
      drawDisc(this.plot, cx, cy, r, moonLight.angle, toward, moonColor(north + Math.PI / 2))
      labels.add(
        'Moon',
        mp[0],
        mp[1] + r * this.px + (scene.focus === 'body:Moon' ? 14 : 6),
        'body',
      )
      this.hits.push({ id: 'body:Moon', x: mp[0], y: mp[1], reach: r * this.px + 12, rank: 0 })
    }

    for (const name of PLANETS) {
      const mag = lightAt(name, ms).mag
      const faint = name === 'Uranus'
      if (sunAlt > (mag < -3 ? -1 : -4) || (faint && !zoomed && scene.focus !== `body:${name}`))
        continue
      const v = rotate(frame, bodyAt(name, ms, place).vec)
      const p = this.project(v)
      if (!p || !visible(v)) continue
      this.drawPlanet(name, p, mag)
      labels.add(name, p[0], p[1] + (scene.focus === `body:${name}` ? 24 : 12), 'body')
      this.hits.push({ id: `body:${name}`, x: p[0], y: p[1], reach: 26, rank: 0 })
    }

    for (const d of DEEP_SKY) {
      const focused = scene.focus === d.id
      if (!focused && (dark < 0.8 || d.mag > (zoomed ? 7.5 : 4.6))) continue
      const p = this.onScreen(rotate(frame, d.vec))
      if (!p) continue
      this.drawFuzzy(p, d.kind, focused || zoomed)
      if (options.names && (focused || zoomed))
        labels.add(d.name || d.code, p[0], p[1] + (focused ? 24 : 14), 'dim')
      this.hits.push({ id: d.id, x: p[0], y: p[1], reach: 20, rank: 2 })
    }

    for (const s of STARS) {
      const focused = scene.focus === s.id
      if (s.mag > limit && !focused) {
        if (scene.focus?.startsWith('star:')) continue
        break
      }
      const p = this.onScreen(rotate(frame, s.vec))
      if (!p) continue
      this.drawStar(p, s.mag, starColor(s.bv), s.hip, scene.tick)
      if (s.mag < 4.5) {
        this.hits.push({ id: s.id, x: p[0], y: p[1], reach: 18, rank: 1 + s.mag / 2 })
        const nameLimit = 1.7 + (70 - view.fov) / 22
        if (options.names && s.name && (s.mag < nameLimit || focused))
          labels.add(s.name, p[0], p[1] + (focused ? 24 : s.mag < 1 ? 11 : 8), 'star')
      }
    }

    for (const m of scene.meteors) this.drawMeteor(m, frame, scene.tick)

    this.low.putImageData(this.image, 0, 0)
    labels.flush()
    this.drawFocus(scene, frame)
  }

  private onScreen(v: Vec): [number, number] | null {
    if (v[2] < 0) return null
    const p = this.project(v)
    if (!p || p[0] < 0 || p[1] < 0 || p[0] >= this.w || p[1] >= this.h) return null
    const i = Math.floor(p[1] / this.px) * this.cols + Math.floor(p[0] / this.px)
    return this.solid[i] ? null : p
  }

  /** Direction on screen from one sky position toward another. */
  private screenAngle(at: Vec, target: Vec) {
    const mid: Vec = [at[0] + target[0] * 0.02, at[1] + target[1] * 0.02, at[2] + target[2] * 0.02]
    const n = Math.hypot(...mid)
    const a = this.project(at)
    const b = this.project([mid[0] / n, mid[1] / n, mid[2] / n])
    return a && b ? Math.atan2(b[1] - a[1], b[0] - a[0]) : 0
  }

  private paintBase(frame: Frame, sun: Vec, sunAlt: number, glare: number, milky: boolean) {
    const { cols, rows, px, base, solid } = this
    const [f, r, u] = this.axes
    const ramp = skyRamp(sunAlt)
    const sunFlat = Math.hypot(sun[0], sun[1]) || 1
    // How one-sided the glow is: strongest just after sunset, absent at night.
    const side = clamp(1 - Math.abs(sunAlt + 6) / 11, 0, 1)
    const showMilky = milky && sunAlt < -9
    const milkyGain = clamp((-sunAlt - 9) / 6, 0, 1) * (1 - glare * 0.72)
    const day = clamp((sunAlt + 9) / 12, 0, 1)
    const near = mix(hex('#04060c'), hex('#1f3d2c'), day)
    const nearLit = mix(hex('#0a0e1a'), hex('#2c5237'), day)
    const far = mix(hex('#0c1126'), hex('#4b6f78'), day)
    const window_ = hex('#ffd93d')

    for (let y = 0; y < rows; y++) {
      const Y = (this.h / 2 - (y + 0.5) * px) / this.scale
      for (let x = 0; x < cols; x++) {
        const X = ((x + 0.5) * px - this.w / 2) / this.scale
        const q = X * X + Y * Y
        const a = (4 - q) / (4 + q)
        const b = 4 / (4 + q)
        const e = a * f[0] + b * (X * r[0] + Y * u[0])
        const n = a * f[1] + b * (X * r[1] + Y * u[1])
        const z = a * f[2] + b * (X * r[2] + Y * u[2])
        const i = y * cols + x
        const dither = BAYER[((y & 3) << 2) | (x & 3)]!
        solid[i] = 0

        if (z < 0.13) {
          const alt = Math.asin(z) / RAD
          const k = Math.floor(wrap360(Math.atan2(e, n) / RAD) * 10) % 3600
          if (alt < NEAR[k]!) {
            solid[i] = 1
            const lit =
              k >= WINDOW.from &&
              k <= WINDOW.to &&
              alt > WINDOW.low &&
              alt < WINDOW.high &&
              day < 0.8
            base[i] = lit ? window_ : alt < -1.5 && dither > 0.3 ? nearLit : near
            continue
          }
          if (alt < FAR[k]!) {
            solid[i] = 1
            base[i] = far
            continue
          }
        }

        const zc = Math.max(0, z)
        let t = Math.pow(1 - zc, 2.6)
        if (side > 0) {
          const flat = Math.hypot(e, n) || 1
          const toward = (e * sun[0] + n * sun[1]) / (flat * sunFlat)
          t *= 1 - side * 0.42 * (1 - toward)
        }
        t = Math.min(1, t + glare * 0.1)
        base[i] = ramp[clamp(Math.round(t * 7 + dither * 0.9), 0, 7)]!

        if (showMilky) {
          const vx = frame[0]! * e + frame[3]! * n + frame[6]! * z
          const vy = frame[1]! * e + frame[4]! * n + frame[7]! * z
          const vz = frame[2]! * e + frame[5]! * n + frame[8]! * z
          const row = clamp(Math.floor(Math.asin(clamp(vz, -1, 1)) / RAD + 90), 0, 179)
          const col = Math.floor(wrap360(Math.atan2(vy, vx) / RAD)) % 360
          const level = Math.floor(
            MILKY_WAY[row * 360 + col]! * milkyGain * Math.min(1, zc * 5) + dither * 1.1,
          )
          if (level > 0) base[i] = MILKY[Math.min(level, 5) - 1]!
        }
      }
    }
  }

  private drawLines(scene: Scene, frame: Frame, labels: Labels, dark: number) {
    for (const c of CONSTELLATIONS) {
      const on = scene.highlight.includes(c.id) || scene.focus === `con:${c.id}`
      if (!on && !scene.options.lines) continue
      for (const line of c.lines) {
        let prev: [number, number] | null = null
        for (const v of line) {
          const h = rotate(frame, v)
          const p = h[2] > -0.35 ? this.project(h) : null
          if (p && prev) this.segment(prev, p, on ? LINE_ON : LINE, on ? 0.85 : 0.6 * dark, on)
          prev = p
        }
      }
      if (!scene.options.names && !on) continue
      const p = this.onScreen(rotate(frame, c.vec))
      if (!p) continue
      labels.add(c.name, p[0], p[1], on ? 'figure-on' : 'figure')
      this.hits.push({ id: `con:${c.id}`, x: p[0], y: p[1] + 5, reach: 22, rank: 3 })
    }
  }

  private segment(a: number[], b: number[], color: Packed, alpha: number, unbroken: boolean) {
    const [x0, y0] = [a[0]! / this.px, a[1]! / this.px]
    const [x1, y1] = [b[0]! / this.px, b[1]! / this.px]
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))
    if (n > this.cols * 3) return
    // Leave a gap around each star so the line never touches it.
    for (let i = 4; i < n - 3; i++)
      if (unbroken || i % 3 === 0)
        this.plot(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, color, alpha)
  }

  private drawStar(p: number[], mag: number, color: Packed, seed: number, tick: number) {
    const x = p[0]! / this.px
    const y = p[1]! / this.px
    const flicker = tick ? Math.sin(tick / 260 + seed) * Math.sin(tick / 410 + seed * 1.7) : 0
    if (mag > 3.6) {
      this.plot(x, y, color, clamp(1.15 - (mag - 2.4) * 0.24, 0.24, 0.8))
      return
    }
    this.plot(x, y, mag < 1 ? WHITE : color)
    if (mag > 2.6) return
    if (mag > 1.6) {
      this.plot(x + 1, y, color, 0.75 + flicker * 0.25)
      this.plot(x, y + 1, color, 0.75 + flicker * 0.25)
      this.plot(x + 1, y + 1, color, 0.55)
      return
    }
    const arms = mag < 0.2 ? 3 : 2
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const)
      for (let k = 1; k <= arms; k++)
        this.plot(x + dx * k, y + dy * k, color, clamp(1.15 - k * (0.32 - flicker * 0.14), 0.12, 1))
    for (const [dx, dy] of [
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as const)
      this.plot(x + dx, y + dy, color, 0.35 + flicker * 0.15)
  }

  private drawPlanet(name: PlanetName, p: number[], mag: number) {
    const x = Math.round(p[0]! / this.px)
    const y = Math.round(p[1]! / this.px)
    const color = PLANET_COLOR[name]
    const r = mag < -3 ? 3 : mag < -1 ? 3 : 2
    if (mag < -1)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ] as const)
        for (let k = r + 1; k <= r + 3; k++)
          this.plot(x + dx * k, y + dy * k, color, 0.7 - (k - r) * 0.18)
    drawDisc(this.plot, x, y, r, 0, 0, () => color)
    if (name === 'Jupiter')
      for (let dx = -2; dx <= 2; dx++) {
        this.plot(x + dx, y - 1, hex('#c98f63'))
        this.plot(x + dx, y + 1, hex('#c98f63'))
      }
    if (name === 'Saturn')
      for (const dx of [-5, -4, -3, 3, 4, 5])
        this.plot(x + dx, y - Math.sign(dx) * (Math.abs(dx) > 3 ? 1 : 0), color, 0.9)
  }

  private drawFuzzy(p: number[], kind: string, large: boolean) {
    const x = Math.round(p[0]! / this.px)
    const y = Math.round(p[1]! / this.px)
    if (kind === 'open cluster') {
      for (const [dx, dy] of [
        [0, 0],
        [2, 1],
        [-2, 1],
        [1, -2],
        [-1, 3],
        [3, -1],
      ] as const)
        this.plot(x + dx, y + dy, hex('#cfe0ff'), large ? 0.8 : 0.45)
      return
    }
    const color = hex(kind === 'nebula' ? '#ff8fb1' : kind === 'galaxy' ? '#cdbcf0' : '#ffe9b8')
    const [rx, ry] = kind === 'galaxy' ? [large ? 6 : 4, 2] : [large ? 3 : 2, large ? 3 : 2]
    for (let dy = -ry; dy <= ry; dy++)
      for (let dx = -rx; dx <= rx; dx++) {
        const d = Math.hypot(dx / rx, dy / ry)
        if (d <= 1.05)
          this.plot(
            x + dx,
            y + dy - Math.round(kind === 'galaxy' ? dx / 3 : 0),
            color,
            0.75 - d * 0.55,
          )
      }
  }

  private drawMeteor(m: Meteor, frame: Frame, tick: number) {
    const age = (tick - m.born) / m.life
    if (age < 0 || age > 1.4) return
    const at = (theta: number) =>
      this.project(
        rotate(frame, [
          m.from[0] * Math.cos(theta) + m.toward[0] * Math.sin(theta),
          m.from[1] * Math.cos(theta) + m.toward[1] * Math.sin(theta),
          m.from[2] * Math.cos(theta) + m.toward[2] * Math.sin(theta),
        ]),
      )
    const a = at(m.start + m.length * clamp(age - 0.4, 0, 1))
    const b = at(m.start + m.length * Math.min(1, age))
    if (!a || !b) return
    const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) / this.px)
    for (let i = 0; i <= n; i++) {
      const x = (a[0] + ((b[0] - a[0]) * i) / (n || 1)) / this.px
      const y = (a[1] + ((b[1] - a[1]) * i) / (n || 1)) / this.px
      this.plot(x, y, hex('#e8f6ff'), (i / (n || 1)) ** 1.5)
    }
  }

  private drawCardinals(labels: Labels) {
    CARDINALS.forEach((name, i) => {
      const p = this.project(fromAltAz({ az: i * 45, alt: -3.2 }))
      if (p)
        labels.add(name, p[0], Math.min(p[1], this.h - 18), name.length > 1 ? 'dim' : 'cardinal')
    })
  }

  private drawFocus({ focus, ms, place, tick }: Scene, frame: Frame) {
    const o = focus ? getObject(focus) : undefined
    if (!o || o.kind === 'constellation') return
    const v = rotate(frame, o.vecAt(ms, place))
    if (toAltAz(v).alt < 0) return
    const p = this.project(v)
    if (!p) return
    const moon = o.kind === 'moon' ? clamp(0.0182 * (this.scale / this.px), 6, 24) * this.px : 0
    const r = Math.max(18, moon + 8) + (tick ? Math.round(Math.sin(tick / 300)) * 2 : 0)
    const ctx = this.text
    ctx.fillStyle = '#ffd93d'
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        const x = Math.round(p[0] + sx * r)
        const y = Math.round(p[1] + sy * r)
        ctx.fillRect(sx < 0 ? x : x - 8, y - 1, 8, 3)
        ctx.fillRect(x - (sx < 0 ? 0 : 3), sy < 0 ? y - 1 : y - 6, 3, 8)
      }
  }
}

type LabelStyle = 'body' | 'star' | 'dim' | 'figure' | 'figure-on' | 'cardinal'

const STYLE: Record<LabelStyle, { font: string; color: string; size: number; rank: number }> = {
  body: { font: '20px VT323, monospace', color: '#ffffff', size: 18, rank: 0 },
  cardinal: { font: '14px "Press Start 2P", monospace', color: '#ffd93d', size: 14, rank: 1 },
  'figure-on': { font: '11px "Press Start 2P", monospace', color: '#00e5ff', size: 12, rank: 2 },
  star: { font: '18px VT323, monospace', color: '#dfe6ff', size: 16, rank: 3 },
  dim: { font: '17px VT323, monospace', color: '#b4bce0', size: 15, rank: 4 },
  figure: { font: '9px "Press Start 2P", monospace', color: '#8197d2', size: 10, rank: 5 },
}

/** Collects labels, then draws the important ones first and drops any overlap. */
class Labels {
  private queue: { text: string; x: number; y: number; style: LabelStyle }[] = []

  constructor(
    private ctx: CanvasRenderingContext2D,
    private w: number,
    private h: number,
  ) {}

  add(text: string, x: number, y: number, style: LabelStyle) {
    this.queue.push({ text, x, y, style })
  }

  flush() {
    const { ctx } = this
    const taken: number[][] = []
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    this.queue.sort((a, b) => STYLE[a.style].rank - STYLE[b.style].rank)
    for (const { text, x, y, style } of this.queue) {
      const { font, color, size } = STYLE[style]
      ctx.font = font
      const half = ctx.measureText(text).width / 2
      const box = [x - half - 3, y - 1, x + half + 3, y + size + 1]
      if (box[0]! < 2 || box[2]! > this.w - 2 || box[1]! < 0 || box[3]! > this.h) continue
      if (
        taken.some((t) => box[0]! < t[2]! && box[2]! > t[0]! && box[1]! < t[3]! && box[3]! > t[1]!)
      )
        continue
      taken.push(box)
      const rx = Math.round(x)
      const ry = Math.round(y)
      ctx.fillStyle = '#05060f'
      for (const [dx, dy] of [
        [1, 1],
        [-1, 0],
        [1, 0],
        [0, -1],
      ] as const)
        ctx.fillText(text, rx + dx, ry + dy)
      ctx.fillStyle = color
      ctx.fillText(text, rx, ry)
    }
  }
}
