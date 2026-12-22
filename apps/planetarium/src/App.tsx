import { Button } from '@pixelore/react'
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { ObjectInfo, Overview, TourStop } from './components/Panels'
import { PlaceDialog } from './components/PlaceDialog'
import { Search } from './components/Search'
import { SkyView } from './components/SkyView'
import { TimeBar } from './components/TimeBar'
import { findPlace, guessPlace, isoDate, type Place } from './places'
import { frameAt, noonOn, rotate, toAltAz } from './sky/astro'
import { getObject } from './sky/catalog'
import { SkyEngine, type Destination } from './sky/engine'
import type { SkyOptions } from './sky/renderer'
import { buildTour, type Tour } from './tour/plan'
import { SIGHTS } from './tour/sights'

const STORE = 'pixelore-planetarium-place'

function loadPlace(): Place {
  try {
    const p = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Place | null
    if (p && Number.isFinite(p.lat) && Number.isFinite(p.lon) && p.name)
      return findPlace(p.name) ?? p
  } catch {
    // Storage can be blocked. Guess from the clock instead.
  }
  return guessPlace()
}

/** Where the sky rests before the tour starts: the best constellation of the night. */
function opener({ stops, night }: Tour): Destination {
  const appeal = (id: string) => SIGHTS.find((s) => s.id === id)?.appeal ?? 0
  const best = [...stops].sort((a, b) => appeal(b.id) - appeal(a.id))[0]!
  if (!appeal(best.id)) return { ...stops[0]!.go, focus: null }
  return {
    ...best.go,
    ms: Math.max(best.ms, night.dark),
    focus: null,
    highlight: [],
    view: { fov: 74 },
  }
}

const TOGGLES: [keyof SkyOptions, string][] = [
  ['lines', 'Lines'],
  ['names', 'Names'],
  ['milkyWay', 'Milky Way'],
]

export function App() {
  const [opened] = useState(() => Date.now())
  const [place, setPlace] = useState(loadPlace)
  /** A chosen calendar date, or null for tonight. */
  const [date, setDate] = useState<string | null>(null)
  const tour = useMemo(
    () => buildTour(date ? noonOn(date, place) : opened, place),
    [date, opened, place],
  )
  const [options, setOptions] = useState<SkyOptions>({ lines: true, names: true, milkyWay: true })
  const [engine] = useState(() => {
    const e = new SkyEngine(tour.night.dark, place, options)
    e.goTo(opener(tour))
    return e
  })
  const { ms, playing } = useSyncExternalStore(engine.subscribe, engine.getSnapshot)

  const [stop, setStop] = useState<number | null>(null)
  const [selected, setSelected] = useState<string | null>(null)
  const [dialog, setDialog] = useState(false)

  useEffect(() => engine.setOptions(options), [engine, options])

  const goToStop = (i: number) => {
    setSelected(null)
    setStop(i)
    engine.goTo({ radiant: null, ...tour.stops[i]!.go })
  }

  const exitTour = () => {
    setStop(null)
    setSelected(null)
    engine.goTo({ radiant: null, ...opener(tour) })
  }

  const pick = useCallback(
    (id: string | null) => {
      if (!id) return
      setSelected(id)
      engine.select(id)
    },
    [engine],
  )

  const center = (id: string) => {
    const at = getObject(id)?.vecAt(ms, place)
    if (at) engine.goTo({ at })
  }

  const find = (id: string) => {
    pick(id)
    const at = getObject(id)?.vecAt(ms, place)
    if (at && toAltAz(rotate(frameAt(ms, place), at)).alt > 0)
      engine.goTo({ at, view: { fov: id.startsWith('dso:') ? 32 : 55 } })
  }

  const closeInfo = () => {
    setSelected(null)
    if (stop === null) engine.select(null)
    else engine.goTo({ radiant: null, ...tour.stops[stop]!.go })
  }

  const save = (next: Place, nextDate: string) => {
    const chosen = nextDate === isoDate(buildTour(opened, next).night.start, next) ? null : nextDate
    setPlace(next)
    setDate(chosen)
    setStop(null)
    setSelected(null)
    setDialog(false)
    engine.setPlace(next)
    engine.goTo({
      radiant: null,
      ...opener(buildTour(chosen ? noonOn(chosen, next) : opened, next)),
    })
    try {
      localStorage.setItem(STORE, JSON.stringify(next))
    } catch {
      // Not remembered this time.
    }
  }

  const object = selected ? getObject(selected) : undefined

  return (
    <div className="flex h-full flex-col-reverse md:flex-row">
      <aside
        aria-label="Tour guide"
        className="bg-po-bg-elevated flex h-[52%] min-h-0 flex-col border-t-4 border-black text-xl md:h-full md:w-[clamp(300px,34vw,400px)] md:shrink-0 md:border-t-0 md:border-r-4"
      >
        <header className="flex items-center justify-between gap-3 border-b-4 border-black px-5 py-2">
          <h1 className="font-display text-po-fg-muted m-0 text-[11px] leading-relaxed">
            Pixelore Planetarium
          </h1>
          <Button
            size="sm"
            variant="outline"
            className="min-h-11 shrink-0"
            onClick={() => setDialog(true)}
          >
            Change place
          </Button>
        </header>
        {object ? (
          <ObjectInfo
            object={object}
            ms={ms}
            place={place}
            inTour={stop !== null}
            onCenter={() => center(object.id)}
            onClose={closeInfo}
          />
        ) : stop !== null ? (
          <TourStop tour={tour} index={stop} place={place} onGo={goToStop} onExit={exitTour} />
        ) : (
          <Overview tour={tour} place={place} onGo={goToStop} isTonight={!date} />
        )}
      </aside>

      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="relative min-h-0 flex-1">
          <SkyView engine={engine} onPick={pick} />
          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-3 *:pointer-events-auto">
            <Search onPick={find} />
            <div className="flex shrink-0 gap-2">
              {(
                [
                  ['+', 'Zoom in', 0.75],
                  ['−', 'Zoom out', 1 / 0.75],
                ] as const
              ).map(([sign, label, factor]) => (
                <Button
                  key={label}
                  size="sm"
                  variant="outline"
                  className="font-body h-11 w-11 text-2xl"
                  aria-label={label}
                  onClick={() => engine.zoom(factor)}
                >
                  {sign}
                </Button>
              ))}
            </div>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 flex gap-2 *:pointer-events-auto">
            {TOGGLES.map(([key, label]) => (
              <button
                key={key}
                type="button"
                aria-pressed={options[key]}
                onClick={() => setOptions({ ...options, [key]: !options[key] })}
                className="bg-po-bg text-po-fg-muted aria-pressed:bg-po-surface aria-pressed:text-po-secondary aria-pressed:border-po-secondary border-po-border min-h-11 cursor-pointer border-2 px-3 text-lg"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <TimeBar
          ms={ms}
          playing={playing}
          night={tour.night}
          place={place}
          onScrub={(t) => engine.setTime(t)}
          onPlay={() => {
            if (playing) return engine.play(false)
            if (ms >= tour.night.end - 60_000 || ms < tour.night.start - 3_600_000)
              engine.setTime(tour.night.start)
            engine.play(true, tour.night.end)
          }}
          onNow={() => engine.setTime(Date.now())}
        />
      </main>

      <PlaceDialog
        open={dialog}
        onOpenChange={setDialog}
        place={place}
        ms={tour.night.start}
        onSave={save}
      />
    </div>
  )
}
