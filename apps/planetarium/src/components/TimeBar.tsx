import { Button } from '@pixelore/react'
import { useMemo } from 'react'
import { clock, type Place } from '../places'
import { MINUTE, sunAltitude, type Night } from '../sky/astro'

interface Props {
  ms: number
  playing: boolean
  night: Night
  place: Place
  onScrub: (ms: number) => void
  onPlay: () => void
  onNow: () => void
}

const MARGIN = 25 * MINUTE
const tint = (sun: number) =>
  sun > 0
    ? '#93a4bf'
    : sun > -3
      ? '#f3a05c'
      : sun > -7
        ? '#b5587a'
        : sun > -12
          ? '#3b4a8a'
          : '#141a3a'

export function TimeBar({ ms, playing, night, place, onScrub, onPlay, onNow }: Props) {
  const min = night.start - MARGIN
  const max = night.end + MARGIN

  const track = useMemo(() => {
    const steps = 64
    const stops = Array.from({ length: steps }, (_, i) => {
      const color = tint(sunAltitude(min + ((max - min) * (i + 0.5)) / steps, place))
      return `${color} ${(i / steps) * 100}% ${((i + 1) / steps) * 100}%`
    })
    return `linear-gradient(90deg, ${stops.join(', ')})`
  }, [min, max, place])

  const value = Math.min(max, Math.max(min, ms))
  return (
    <div className="bg-po-bg-elevated relative z-10 flex items-center gap-3 border-t-4 border-black px-3 py-2">
      <Button
        size="sm"
        variant="accent"
        className="min-h-11 shrink-0"
        onClick={onPlay}
        aria-label={playing ? 'Pause the night' : 'Play the night'}
      >
        {playing ? 'Pause' : 'Play'}
      </Button>
      <output className="font-display w-[5.2em] shrink-0 text-center text-sm" aria-live="off">
        {clock(ms, place)}
      </output>
      <div className="min-w-0 flex-1">
        <input
          id="night-time"
          type="range"
          className="night-range"
          style={{ ['--night' as string]: track }}
          min={min}
          max={max}
          step={5 * MINUTE}
          value={value}
          onChange={(e) => onScrub(Number(e.target.value))}
          aria-label="Time of night"
          aria-valuetext={clock(value, place)}
        />
      </div>
      <Button size="sm" variant="outline" className="min-h-11 shrink-0" onClick={onNow}>
        Now
      </Button>
    </div>
  )
}
