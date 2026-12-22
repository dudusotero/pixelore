import {
  clamp,
  DAY,
  frameAt,
  fromSphere,
  RAD,
  rotate,
  toAltAz,
  wrap180,
  wrap360,
  type Vec,
} from './astro'
import { SkyRenderer, type Meteor, type SkyOptions, type View } from './renderer'
import type { Place } from '../places'

export interface Snapshot {
  ms: number
  playing: boolean
  view: View
}

export interface Destination {
  ms?: number
  /** Sky position to centre on, J2000. */
  at?: Vec
  view?: Partial<View>
  focus?: string | null
  highlight?: readonly string[]
  /** Radiant of an active meteor shower. */
  radiant?: Vec | null
}

interface Flight {
  t0: number
  seconds: number
  from: View
  to: View
  ms0: number
  ms1: number
}

/** Simulated seconds per real second while the night is playing. */
const PLAY_RATE = 900
const FLIGHT = 2.4

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/** Owns simulated time, the camera and the draw loop. React only reads snapshots. */
export class SkyEngine {
  private renderer: SkyRenderer | null = null
  private listeners = new Set<() => void>()
  private snapshot: Snapshot
  private view: View = { az: 180, alt: 24, fov: 78 }
  private playing = false
  private stopAt = Infinity
  private flight: Flight | null = null
  private focus: string | null = null
  private highlight: readonly string[] = []
  private radiant: Vec | null = null
  private meteors: Meteor[] = []
  private nextMeteor = 0
  private raf = 0
  private last = 0
  private drawn = 0
  private published = 0
  private dirty = true
  private still = false

  constructor(
    private ms: number,
    private place: Place,
    private options: SkyOptions,
  ) {
    this.snapshot = { ms, playing: false, view: this.view }
  }

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  getSnapshot = () => this.snapshot

  private publish() {
    this.snapshot = { ms: this.ms, playing: this.playing, view: { ...this.view } }
    this.listeners.forEach((fn) => fn())
  }

  attach(host: HTMLElement, sky: HTMLCanvasElement, labels: HTMLCanvasElement) {
    const renderer = new SkyRenderer(sky, labels)
    this.renderer = renderer
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    this.still = motion.matches
    const onMotion = () => {
      this.still = motion.matches
      this.dirty = true
    }
    motion.addEventListener('change', onMotion)
    const observer = new ResizeObserver(() => {
      renderer.resize(host.clientWidth, host.clientHeight)
      this.dirty = true
    })
    observer.observe(host)
    void document.fonts?.ready.then(() => (this.dirty = true))
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.loop)
    return () => {
      cancelAnimationFrame(this.raf)
      observer.disconnect()
      motion.removeEventListener('change', onMotion)
      this.renderer = null
    }
  }

  setPlace(place: Place) {
    this.place = place
    this.dirty = true
  }

  setOptions(options: SkyOptions) {
    this.options = options
    this.dirty = true
  }

  setTime(ms: number) {
    this.flight = null
    this.playing = false
    this.ms = ms
    this.dirty = true
    this.publish()
  }

  /** Runs the night forward, stopping at `until`. */
  play(on: boolean, until = Infinity) {
    this.flight = null
    this.playing = on
    this.stopAt = until
    this.publish()
  }

  select(id: string | null) {
    this.focus = id
    this.highlight = []
    this.radiant = null
    this.dirty = true
  }

  goTo(d: Destination) {
    const ms = d.ms ?? this.ms
    const target = d.at ? toAltAz(rotate(frameAt(ms, this.place), d.at)) : {}
    const to: View = { ...this.view, ...target, ...d.view }
    // Keep some ground in the frame when the target is low.
    to.alt = clamp(Math.max(to.alt, d.at ? to.fov * 0.2 : -90), -8, 86)
    to.az = wrap360(to.az)
    this.playing = false
    if (d.focus !== undefined) this.focus = d.focus
    if (d.highlight) this.highlight = d.highlight
    if (d.radiant !== undefined) this.radiant = d.radiant
    if (this.still || !this.renderer) {
      this.view = to
      this.ms = ms
      this.flight = null
    } else {
      this.flight = {
        t0: performance.now(),
        seconds: FLIGHT,
        from: { ...this.view },
        to,
        ms0: this.ms,
        ms1: ms,
      }
      // Jumps between dates should not spin the sky for days.
      if (Math.abs(ms - this.ms) > DAY) this.flight.ms0 = ms
    }
    this.dirty = true
    this.publish()
  }

  pan(dx: number, dy: number) {
    if (!this.renderer) return
    this.flight = null
    const s = this.renderer.pixelsPerRadian(this.view.fov) * RAD
    this.view = {
      ...this.view,
      az: wrap360(this.view.az - dx / (s * Math.max(0.25, Math.cos(this.view.alt * RAD)))),
      alt: clamp(this.view.alt + dy / s, -8, 88),
    }
    this.dirty = true
  }

  zoom(factor: number) {
    this.flight = null
    this.view = { ...this.view, fov: clamp(this.view.fov * factor, 12, 130) }
    this.dirty = true
  }

  pick(x: number, y: number) {
    return this.renderer?.pick(x, y) ?? null
  }

  private loop = (now: number) => {
    this.raf = requestAnimationFrame(this.loop)
    const dt = Math.min(0.1, (now - this.last) / 1000)
    this.last = now

    if (this.flight) {
      const { t0, seconds, from, to, ms0, ms1 } = this.flight
      const t = clamp((now - t0) / 1000 / seconds, 0, 1)
      const k = ease(t)
      this.view = {
        az: wrap360(from.az + wrap180(to.az - from.az) * k),
        alt: from.alt + (to.alt - from.alt) * k,
        fov: from.fov + (to.fov - from.fov) * k,
      }
      this.ms = ms0 + (ms1 - ms0) * k
      if (t >= 1) this.flight = null
      this.dirty = true
    } else if (this.playing) {
      this.ms += dt * 1000 * PLAY_RATE
      if (this.ms >= this.stopAt) {
        this.ms = this.stopAt
        this.playing = false
      }
      this.dirty = true
    }

    if (!this.still) this.spawnMeteors(now)
    const idle = this.still ? 1000 : this.meteors.length ? 30 : 130
    if (this.dirty || now - this.drawn > idle) {
      this.dirty = false
      this.drawn = now
      this.renderer?.draw({
        ms: this.ms,
        place: this.place,
        view: this.view,
        options: this.options,
        focus: this.focus,
        highlight: this.highlight,
        meteors: this.meteors,
        tick: this.still ? 0 : now,
      })
    }
    const moved =
      Math.abs(this.ms - this.snapshot.ms) > 20_000 ||
      this.view.az !== this.snapshot.view.az ||
      this.view.alt !== this.snapshot.view.alt ||
      this.view.fov !== this.snapshot.view.fov ||
      this.playing !== this.snapshot.playing
    if (moved && now - this.published > 120) {
      this.published = now
      this.publish()
    }
  }

  private spawnMeteors(now: number) {
    this.meteors = this.meteors.filter((m) => now - m.born < m.life * 1.4)
    if (!this.radiant || this.flight || now < this.nextMeteor) return
    this.nextMeteor = now + 500 + Math.random() * 1700
    const r = this.radiant
    // Any direction at right angles to the radiant.
    const p = fromSphere(Math.random() * 360, Math.random() * 120 - 60)
    const d = p[0] * r[0] + p[1] * r[1] + p[2] * r[2]
    const q: Vec = [p[0] - d * r[0], p[1] - d * r[1], p[2] - d * r[2]]
    const n = Math.hypot(...q)
    if (n < 0.1) return
    this.meteors.push({
      from: r,
      toward: [q[0] / n, q[1] / n, q[2] / n],
      start: 0.12 + Math.random() * 0.4,
      length: 0.12 + Math.random() * 0.22,
      born: now,
      life: 350 + Math.random() * 350,
    })
  }
}
