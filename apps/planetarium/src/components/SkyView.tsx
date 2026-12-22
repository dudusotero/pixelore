import { useEffect, useRef } from 'react'
import type { SkyEngine } from '../sky/engine'

interface Props {
  engine: SkyEngine
  onPick: (id: string | null) => void
}

const KEYS: Record<string, [number, number]> = {
  ArrowLeft: [60, 0],
  ArrowRight: [-60, 0],
  ArrowUp: [0, 60],
  ArrowDown: [0, -60],
}

/** The dome itself: drag to look around, pinch or scroll to zoom, tap to identify. */
export function SkyView({ engine, onPick }: Props) {
  const host = useRef<HTMLDivElement>(null)
  const sky = useRef<HTMLCanvasElement>(null)
  const labels = useRef<HTMLCanvasElement>(null)

  useEffect(() => engine.attach(host.current!, sky.current!, labels.current!), [engine])

  useEffect(() => {
    const el = host.current!
    const pointers = new Map<number, { x: number; y: number }>()
    let travelled = 0

    const spread = () => {
      const [a, b] = [...pointers.values()]
      return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
    }
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      if (pointers.size === 0) travelled = 0
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      const p = pointers.get(e.pointerId)
      if (!p) return
      const before = spread()
      const [dx, dy] = [e.clientX - p.x, e.clientY - p.y]
      travelled += Math.abs(dx) + Math.abs(dy)
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (travelled < 6) return
      const share = pointers.size
      engine.pan(dx / share, dy / share)
      const after = spread()
      if (before && after) engine.zoom(before / after)
    }
    const up = (e: PointerEvent) => {
      const tapped = pointers.size === 1 && travelled < 6
      if (!pointers.delete(e.pointerId) || !tapped || e.type === 'pointercancel') return
      const box = el.getBoundingClientRect()
      onPick(engine.pick(e.clientX - box.left, e.clientY - box.top))
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      engine.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.003))
    }
    const key = (e: KeyboardEvent) => {
      const step = KEYS[e.key]
      if (step) engine.pan(...step)
      else if (e.key === '+' || e.key === '=') engine.zoom(0.85)
      else if (e.key === '-') engine.zoom(1 / 0.85)
      else return
      e.preventDefault()
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('keydown', key)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('keydown', key)
    }
  }, [engine, onPick])

  return (
    <div
      ref={host}
      role="application"
      aria-label="Sky map. Arrow keys look around, plus and minus zoom. Use search to find objects by name."
      // A pannable map has to take focus for its arrow keys to work.
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className="absolute inset-0 cursor-grab touch-none overflow-hidden outline-offset-[-4px] select-none active:cursor-grabbing"
    >
      <canvas ref={sky} className="sky-canvas" />
      <canvas ref={labels} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
