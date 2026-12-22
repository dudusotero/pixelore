import { Button, Progress } from '@pixelore/react'
import type { ReactNode } from 'react'
import { clock, longDate, type Place } from '../places'
import {
  bodyAt,
  frameAt,
  HOUR,
  MINUTE,
  riseSet,
  rotate,
  toAltAz,
  toSphere,
  whereToLook,
  type Vec,
} from '../sky/astro'
import { magnitudeOf, type SkyObject } from '../sky/catalog'
import type { Stop, Tour } from '../tour/plan'
import { Portrait } from './Portrait'

function Panel({ children, footer }: { children: ReactNode; footer: ReactNode }) {
  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
      <div className="flex flex-wrap items-center gap-3 border-t-4 border-black px-5 py-3">
        {footer}
      </div>
    </>
  )
}

const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="font-display m-0 text-lg leading-snug text-balance">{children}</h2>
)

const Facts = ({ rows }: { rows: [string, string][] }) =>
  rows.length > 0 && (
    <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 leading-snug">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="text-po-fg-muted">{k}</dt>
          <dd className="m-0">{v}</dd>
        </div>
      ))}
    </dl>
  )

function StopList({
  tour,
  place,
  current,
  onGo,
}: {
  tour: Tour
  place: Place
  current?: number
  onGo: (i: number) => void
}) {
  return (
    <ol className="m-0 -mx-2 list-none p-0">
      {tour.stops.map((s, i) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => onGo(i)}
            aria-current={i === current ? 'step' : undefined}
            className="hover:bg-po-surface aria-[current]:bg-po-surface flex min-h-11 w-full cursor-pointer items-baseline gap-4 px-2 py-2 text-left leading-tight"
          >
            <span className="text-po-secondary w-12 shrink-0 tabular-nums">
              {clock(s.ms, place)}
            </span>
            <span className="min-w-0">{s.short}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}

export function Overview({
  tour,
  place,
  onGo,
  isTonight,
}: {
  tour: Tour
  place: Place
  onGo: (i: number) => void
  isTonight: boolean
}) {
  const { night, stops } = tour
  const sights = stops.length - 2
  return (
    <Panel
      footer={
        <Button block size="lg" onClick={() => onGo(0)}>
          {sights > 0 ? 'Start the tour' : 'Why?'}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <Title>
          {isTonight ? 'Tonight' : longDate(night.start, place)} over {place.name}
        </Title>
        <p className="m-0 leading-snug">
          {sights > 0
            ? `${isTonight ? `${longDate(night.start, place)}. ` : ''}${sights} things worth going outside for, in the order they are best seen.`
            : 'The Sun stays up all night here, so there are no stars to tour.'}
        </p>
        <StopList tour={tour} place={place} onGo={onGo} />
      </div>
    </Panel>
  )
}

export function TourStop({
  tour,
  index,
  place,
  onGo,
  onExit,
}: {
  tour: Tour
  index: number
  place: Place
  onGo: (i: number) => void
  onExit: () => void
}) {
  const stop: Stop = tour.stops[index]!
  const last = index === tour.stops.length - 1
  return (
    <Panel
      key={stop.id}
      footer={
        <>
          <Button variant="outline" onClick={() => (index ? onGo(index - 1) : onExit())}>
            Back
          </Button>
          <Button className="flex-1" onClick={() => (last ? onExit() : onGo(index + 1))}>
            {last ? 'Finish' : 'Next stop'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3" aria-live="polite">
        <div className="flex items-center gap-3">
          <Progress
            className="min-w-0 flex-1"
            value={((index + 1) / tour.stops.length) * 100}
            aria-label="Tour progress"
          />
          <span className="text-po-fg-muted shrink-0">
            {index + 1} of {tour.stops.length}
          </span>
        </div>
        <Title>{stop.title}</Title>
        <p className="text-po-accent m-0 leading-snug">
          At {clock(stop.ms, place)}. {stop.where}.
        </p>
        {stop.portrait && <Portrait body={stop.portrait} ms={stop.ms} place={place} />}
        {stop.text.map((t) => (
          <p key={t} className="m-0 leading-snug">
            {t}
          </p>
        ))}
        <Facts rows={stop.facts} />
        {stop.tip && (
          <p className="bg-po-surface m-0 px-3 py-2 leading-snug">
            <strong className="text-po-secondary font-normal">Try this: </strong>
            {stop.tip}
          </p>
        )}
        <details>
          <summary className="text-po-fg-muted hover:text-po-fg min-h-11 cursor-pointer py-2">
            All stops
          </summary>
          <StopList tour={tour} place={place} current={index} onGo={onGo} />
        </details>
      </div>
    </Panel>
  )
}

/** Next rise and set within a day, for anything in the sky. */
function riseAndSet(o: SkyObject, vec: Vec, ms: number, place: Place): [string, string][] {
  if (o.body) {
    const rise = riseSet(o.body, place, 1, ms)
    const set = riseSet(o.body, place, -1, ms)
    return [
      ...(rise ? [['Next rises', clock(rise, place)] as [string, string]] : []),
      ...(set ? [['Next sets', clock(set, place)] as [string, string]] : []),
    ]
  }
  // Within a degree of the pole-hugging circle, call it always up or always down.
  const { dec } = toSphere(vec)
  const toward = place.lat < 0 ? -dec : dec
  if (toward > 90 - Math.abs(place.lat) + 0.5) return [['Rises and sets', 'Never. It is always up']]
  if (toward < Math.abs(place.lat) - 90 - 0.5)
    return [['Rises and sets', 'Never visible from here']]
  const rows: [string, string][] = []
  let before = toAltAz(rotate(frameAt(ms, place), vec)).alt
  for (let t = ms + 10 * MINUTE; t < ms + 24 * HOUR; t += 10 * MINUTE) {
    const now = toAltAz(rotate(frameAt(t, place), vec)).alt
    if (before < 0 !== now < 0) {
      const cross = t - (10 * MINUTE * now) / (now - before)
      rows.push([now > 0 ? 'Next rises' : 'Next sets', clock(cross, place)])
    }
    before = now
  }
  return rows.slice(0, 2)
}

export function ObjectInfo({
  object,
  ms,
  place,
  inTour,
  onCenter,
  onClose,
}: {
  object: SkyObject
  ms: number
  place: Place
  inTour: boolean
  onCenter: () => void
  onClose: () => void
}) {
  const vec = object.vecAt(ms, place)
  const spot = toAltAz(rotate(frameAt(ms, place), vec))
  const mag = magnitudeOf(object, ms)
  const dist = object.body ? bodyAt(object.body, ms, place).dist : null
  const facts: [string, string][] = []
  if (mag !== undefined && object.kind !== 'sun')
    facts.push(['Magnitude', `${mag.toFixed(1)}${mag > 6 ? ' (needs binoculars)' : ''}`])
  if (object.lightYears)
    facts.push(['Distance', `${object.lightYears.toLocaleString('en-GB')} light-years`])
  if (dist)
    facts.push([
      'Distance',
      object.kind === 'moon'
        ? `${(Math.round(dist * 149_597.8707) * 1000).toLocaleString('en-GB')} km`
        : `${Math.round(dist * 149.6)} million km`,
    ])
  facts.push(...riseAndSet(object, vec, ms, place))

  return (
    <Panel
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            {inTour ? 'Back to tour' : 'Close'}
          </Button>
          <Button className="flex-1" variant="secondary" onClick={onCenter} disabled={spot.alt < 0}>
            Centre
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Title>{object.name}</Title>
        <p className="text-po-fg-muted m-0 leading-snug">{object.what}</p>
        <p className="text-po-accent m-0 leading-snug">
          At {clock(ms, place)}. {whereToLook(spot)}.
        </p>
        {object.body && object.body !== 'Sun' && (
          <Portrait body={object.body} ms={ms} place={place} />
        )}
        {object.note && <p className="m-0 leading-snug">{object.note}</p>}
        <Facts rows={facts} />
      </div>
    </Panel>
  )
}
