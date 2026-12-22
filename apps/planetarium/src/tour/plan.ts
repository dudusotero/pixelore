import { Constellation, SearchMoonPhase } from 'astronomy-engine'
import { clock, type Place } from '../places'
import {
  bodyAt,
  compass,
  DAY,
  frameAt,
  fromSphere,
  HOUR,
  lightAt,
  MINUTE,
  nightAt,
  PLANETS,
  riseSet,
  rotate,
  separation,
  sunAltitude,
  toAltAz,
  toSphere,
  whereToLook,
  type AltAz,
  type BodyName,
  type Night,
  type PlanetName,
  type Vec,
} from '../sky/astro'
import { STARS } from '../sky/catalog'
import type { Destination } from '../sky/engine'
import { SHOWERS, SIGHTS, type Shower } from './sights'

export interface Stop {
  id: string
  /** When to look. */
  ms: number
  title: string
  /** Shorter name for the running order. */
  short: string
  where: string
  text: string[]
  facts: [string, string][]
  tip?: string
  portrait?: BodyName
  go: Destination
}

export interface Tour {
  night: Night
  stops: Stop[]
}

const altAz = (v: Vec, ms: number, place: Place): AltAz => toAltAz(rotate(frameAt(ms, place), v))

/** Earliest moment in a window when something is well placed, else its highest. */
export function bestTime(
  vecAt: (ms: number) => Vec,
  from: number,
  to: number,
  place: Place,
  good: number,
  min: number,
): { ms: number; alt: number } | null {
  let best = { ms: from, alt: -90 }
  for (let ms = from; ms <= to; ms += 10 * MINUTE) {
    const { alt } = altAz(vecAt(ms), ms, place)
    if (alt >= good) return { ms, alt }
    if (alt > best.alt) best = { ms, alt }
  }
  return best.alt >= min ? best : null
}

const phaseName = (ms: number) => {
  // Waxing if the Moon is getting brighter.
  const { fraction } = lightAt('Moon', ms)
  const waxing = lightAt('Moon', ms + 2 * HOUR).fraction > fraction
  if (fraction > 0.985) return 'Full Moon'
  if (fraction < 0.015) return 'New Moon'
  if (fraction > 0.45 && fraction < 0.55) return waxing ? 'First quarter' : 'Last quarter'
  return `${waxing ? 'Waxing' : 'Waning'} ${fraction > 0.5 ? 'gibbous' : 'crescent'}`
}

const nextPhase = (angle: number, ms: number) =>
  SearchMoonPhase(angle, new Date(ms), 35)?.date.getTime() ?? null

const constellationOf = (v: Vec) => {
  const { ra, dec } = toSphere(v)
  return Constellation(ra / 15, dec)
}

const dayMonth = (ms: number, place: Place) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: typeof place.tz === 'number' ? 'UTC' : place.tz,
  }).format(typeof place.tz === 'number' ? ms + place.tz * HOUR : ms)

const list = (items: string[]) =>
  items.length < 2 ? (items[0] ?? '') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

const spell = (mag: number) =>
  mag < -3
    ? 'Brighter than any star'
    : mag < -1.5
      ? 'Outshines every star'
      : mag < 0.5
        ? 'As bright as the brightest stars'
        : mag < 1.5
          ? 'As bright as a bright star'
          : 'Fairly faint'

/** Bright things close enough to share a glance. */
function neighbours(self: BodyName, v: Vec, ms: number, place: Place) {
  const others = [
    ...(['Moon', ...PLANETS.slice(0, 5)] as BodyName[])
      .filter((b) => b !== self)
      .map((b) => ({ name: b === 'Moon' ? 'the Moon' : b, vec: bodyAt(b, ms, place).vec })),
    ...STARS.filter((s) => s.mag < 1.6 && s.name),
  ]
  return others
    .map((o) => ({ name: o.name, gap: separation(v, o.vec) }))
    .filter((o) => o.gap < 9)
    .sort((a, b) => a.gap - b.gap)
    .slice(0, 2)
}

const PLANET_TEXT: Record<Exclude<PlanetName, 'Uranus'>, { lead: string; tip: string }> = {
  Mercury: {
    lead: 'The smallest planet, and the hardest of the bright ones to catch. It hugs the Sun so closely that you only ever see it low in twilight.',
    tip: 'Find a flat horizon with no buildings, and don’t use binoculars until the Sun is fully down.',
  },
  Venus: {
    lead: 'If you see something so bright that you suspect an aircraft, and it doesn’t move, it is Venus. Thick white cloud reflects most of the sunlight that reaches it.',
    tip: 'Venus has phases like the Moon. Steady binoculars can show the crescent when it is thin.',
  },
  Mars: {
    lead: 'Look for a steady, orange point of light. The colour is real: Martian dust is full of iron oxide, the same stuff as rust.',
    tip: 'Compare it with a reddish star. The star will twinkle and Mars will hardly flicker.',
  },
  Jupiter: {
    lead: 'The largest planet, more than twice as heavy as all the others put together. Its light is creamy white and very steady.',
    tip: 'Rest binoculars on a wall. The tiny dots in a line beside it are moons that Galileo first saw in 1610.',
  },
  Saturn: {
    lead: 'A calm, slightly golden point. It looks like a plain star until you put a telescope on it, and then almost everyone gasps.',
    tip: 'Any telescope that magnifies 30 times or more will show the rings.',
  },
}

function planetStop(name: keyof typeof PLANET_TEXT, night: Night, place: Place): Stop | null {
  const best = bestTime((ms) => bodyAt(name, ms, place).vec, night.dusk, night.dawn, place, 20, 7)
  if (!best || sunAltitude(best.ms, place) > -5.5) return null
  const { ms } = best
  const { vec, dist } = bodyAt(name, ms, place)
  const light = lightAt(name, ms)
  const spot = altAz(vec, ms, place)
  const con = constellationOf(vec)
  const minutes = dist * 8.3167
  const near = neighbours(name, vec, ms, place)
  const rises = riseSet(name, place, 1, night.start)
  const sets = riseSet(name, place, -1, ms)

  const text = [PLANET_TEXT[name].lead]
  const travel = `The light reaching you at ${clock(ms, place)} left ${name} at ${clock(ms - minutes * MINUTE, place)}.`
  text.push(
    near.length
      ? `Tonight it sits in ${con.name}, with ${list(near.map((n) => `${n.name} ${Math.max(1, Math.round(n.gap))}° away`))}. ${travel}`
      : `Tonight it sits in ${con.name}. ${travel}`,
  )
  if (name === 'Saturn') {
    const tilt = Math.abs(light.ringTilt ?? 0)
    text.push(
      tilt < 4
        ? 'The rings are almost edge-on to us right now, so they show as a thin line.'
        : `The rings are tipped ${Math.round(tilt)}° toward us this season${tilt > 18 ? ', wide open' : ''}.`,
    )
  }
  if (name === 'Venus' || name === 'Mercury')
    text.push(
      `Through a telescope it is ${Math.round(light.fraction * 100)}% lit, as in the picture.`,
    )

  const facts: [string, string][] = [
    ['Brightness', spell(light.mag)],
    ['Distance', `${Math.round(dist * 149.6)} million km`],
  ]
  if (rises && rises < ms) facts.push(['Rises', clock(rises, place)])
  if (sets && sets < night.end) facts.push(['Sets', clock(sets, place)])

  return {
    id: name.toLowerCase(),
    ms,
    title: name,
    short: name,
    where: whereToLook(spot),
    text,
    facts,
    tip: PLANET_TEXT[name].tip,
    portrait: name,
    go: { ms, at: vec, focus: `body:${name}`, highlight: [con.symbol], view: { fov: 52 } },
  }
}

function moonStop(night: Night, place: Place): Stop | null {
  const at = (ms: number) => bodyAt('Moon', ms, place).vec
  const best = bestTime(
    at,
    Math.min(night.start + 25 * MINUTE, night.dusk),
    night.dawn,
    place,
    18,
    5,
  )
  if (!best) return null
  const { ms } = best
  const light = lightAt('Moon', ms)
  if (light.fraction < 0.01) return null
  const { vec, dist } = bodyAt('Moon', ms, place)
  const name = phaseName(ms)
  const percent = Math.round(light.fraction * 100)
  const full = nextPhase(180, ms)
  const rises = riseSet('Moon', place, 1, night.start)
  const sets = riseSet('Moon', place, -1, ms)
  const near = neighbours('Moon', vec, ms, place)
  const days = full ? Math.round((full - ms) / DAY) : 0

  const text = [
    `${name}, ${percent}% lit. ${
      light.fraction > 0.9
        ? 'With the Sun shining almost straight onto it there are few shadows, so look for the dark plains instead. They are old lava flows.'
        : 'Look along the line between light and dark. The Sun is rising or setting there, and long shadows make the craters stand out.'
    }`,
  ]
  if (near.length)
    text.push(
      `Close by: ${list(near.map((n) => `${n.name}, ${Math.max(1, Math.round(n.gap))}° away`))}. The Moon moves its own width against the stars every hour, so check back later.`,
    )
  if (light.fraction > 0.6)
    text.push('It is bright enough to hide the Milky Way and the faintest stars tonight.')

  const facts: [string, string][] = [
    ['Distance', `${(Math.round(dist * 149_597.8707) * 1000).toLocaleString('en-GB')} km`],
  ]
  if (full && days > 0) facts.push(['Full Moon', dayMonth(full, place)])
  if (rises && rises < ms) facts.push(['Rises', clock(rises, place)])
  if (sets && sets < night.end + 6 * HOUR) facts.push(['Sets', clock(sets, place)])

  return {
    id: 'moon',
    ms,
    title: 'The Moon',
    short: 'The Moon',
    where: whereToLook(altAz(vec, ms, place)),
    text,
    facts,
    tip: 'Binoculars are enough to see craters. Rest your elbows on something solid.',
    portrait: 'Moon',
    go: { ms, at: vec, focus: 'body:Moon', highlight: [], view: { fov: 50 } },
  }
}

/** The occurrence of a yearly peak closest to `ms`. */
function peakNear(s: Shower, ms: number, place: Place) {
  const year = new Date(ms).getUTCFullYear()
  const peaks = [year - 1, year, year + 1].map(
    (y) => Date.UTC(y, s.peak[0] - 1, s.peak[1], 24) - (place.lon / 15) * HOUR,
  )
  return peaks.reduce((a, b) => (Math.abs(b - ms) < Math.abs(a - ms) ? b : a))
}

function showerStop(night: Night, place: Place, moonlit: (ms: number) => boolean): Stop | null {
  const mid = (night.start + night.end) / 2
  for (const s of SHOWERS) {
    const off = Math.round((peakNear(s, mid, place) - mid) / DAY)
    if (Math.abs(off) > s.spread) continue
    const radiant = fromSphere(s.ra, s.dec)
    const best = bestTime(() => radiant, night.dark, night.dawn, place, 32, 15)
    if (!best || sunAltitude(best.ms, place) > -10) continue
    const { ms } = best
    const when =
      off === 0
        ? 'peak tonight'
        : off > 0
          ? `peak in ${off} day${off > 1 ? 's' : ''}`
          : `peaked ${-off} day${off < -1 ? 's' : ''} ago`
    return {
      id: 'shower',
      ms,
      title: `The ${s.name} meteor shower`,
      short: `${s.name} meteors`,
      where: whereToLook(altAz(radiant, ms, place)),
      text: [
        `The ${s.name} ${when}. Every year around this date Earth ploughs through dust shed by ${s.parent}, and each grain burns up as a streak of light.`,
        `All the trails point back to this patch of sky, but they can appear anywhere. ${
          moonlit(ms)
            ? 'The Moon will drown out the fainter ones tonight, so put it behind a building and watch the darkest part of the sky.'
            : 'There is little moonlight to spoil the view.'
        }`,
      ],
      facts: [['At best', `about ${s.rate} an hour, in a perfect sky`]],
      tip: 'Skip the telescope. Lie back, take in as much sky as you can, and give it half an hour.',
      go: { ms, at: radiant, focus: null, highlight: [], radiant, view: { fov: 82 } },
    }
  }
  return null
}

function sightStops(
  night: Night,
  place: Place,
  count: number,
  moonlit: (ms: number) => boolean,
): Stop[] {
  const until = Math.max(night.dark, Math.min(night.dawn, night.dark + 5 * HOUR))
  const picks = SIGHTS.flatMap((s) => {
    const best = bestTime(() => s.center, night.dark, until, place, s.minAlt + 12, s.minAlt)
    if (!best || sunAltitude(best.ms, place) > -8) return []
    if (s.needsDark && (moonlit(best.ms) || sunAltitude(best.ms, place) > -11.5)) return []
    const wait = (best.ms - night.dark) / HOUR
    return [{ s, ms: best.ms, score: s.appeal + best.alt / 30 - wait * 0.7 }]
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, count)

  return picks.map(({ s, ms }) => {
    const target = s.focus ? starOrCentre(s.focus, s.center) : s.center
    return {
      id: s.id,
      ms,
      title: s.title,
      short: s.title.split(',')[0]!,
      where: whereToLook(altAz(target, ms, place)),
      text: s.text(place.lat < 0),
      facts: [],
      tip: s.tip,
      go: { ms, at: s.center, focus: s.focus ?? null, highlight: s.figures, view: { fov: s.fov } },
    }
  })
}

const starOrCentre = (id: string, fallback: Vec) => STARS.find((s) => s.id === id)?.vec ?? fallback

function opening(night: Night, place: Place): Stop {
  const sun = (ms: number) => altAz(bodyAt('Sun', ms, place).vec, ms, place)

  if (night.kind === 'midnight-sun') {
    const ms = night.start + 6 * HOUR
    return {
      id: 'no-night',
      ms,
      title: 'No night tonight',
      short: 'The midnight sun',
      where: whereToLook(sun(ms)),
      text: [
        `At ${Math.abs(Math.round(place.lat))}° ${place.lat < 0 ? 'south' : 'north'} the Sun does not set at this time of year, so there are no stars to see. This is as low as it gets.`,
        'Choose another date or a place closer to the equator to take the tour.',
      ],
      facts: [['Lowest Sun', clock(ms, place)]],
      go: { ms, focus: null, highlight: [], view: { az: sun(ms).az, alt: 18, fov: 80 } },
    }
  }

  const ms = night.start + Math.max(12 * MINUTE, (night.dusk - night.start) * 0.55)
  const polar = night.kind === 'polar-night'
  const hours = (night.end - night.start) / HOUR
  const spot = sun(ms)
  const hasDark = sunAltitude(night.dark, place) < -11.5
  return {
    id: 'dusk',
    ms: polar ? night.start : ms,
    title: polar ? 'Polar night' : 'The Sun goes down',
    short: polar ? 'Polar night' : 'Dusk',
    where: polar ? 'Face any way you like' : `Face ${compass(spot.az)}, toward the glow`,
    text: polar
      ? [
          'The Sun does not rise here today, so the stars get far more than one night’s worth of time. The tour covers the twelve hours around midnight.',
        ]
      : [
          `The Sun sets at ${clock(night.start, place)} and the brightest planets and stars start to show from about ${clock(night.dusk, place)}. ${
            hasDark
              ? `By ${clock(night.dark, place)} the sky is dark enough for everything on this tour.`
              : 'It never gets fully dark here at this time of year, so only the brightest things will stand out.'
          }`,
          'Your fist at arm’s length covers about 10° of sky. That is the only instrument you need tonight: every stop tells you which way to face and how many fists to count up from the horizon.',
        ],
    facts: polar
      ? []
      : [
          ['Sunset', clock(night.start, place)],
          ['Sunrise', clock(night.end, place)],
          ['Night lasts', `${Math.floor(hours)} h ${Math.round((hours % 1) * 60)} min`],
        ],
    tip: 'Put your phone away once you are outside. Eyes take about 20 minutes to adjust to the dark.',
    go: {
      ms: polar ? night.start : ms,
      focus: null,
      highlight: [],
      view: { az: polar ? 180 : spot.az, alt: 20, fov: 82 },
    },
  }
}

function closing(night: Night, place: Place): Stop {
  const polar = night.kind === 'polar-night'
  const ms = polar ? night.end : night.dawn + (night.end - night.dawn) * 0.45
  const spot = altAz(bodyAt('Sun', ms, place).vec, ms, place)
  const full = nextPhase(180, night.end)
  const dark = nextPhase(0, night.end)
  const shower = SHOWERS.map((s) => {
    const peak = peakNear(s, night.end + 183 * DAY, place)
    return { s, peak }
  })
    .filter((x) => x.peak > night.end + DAY)
    .sort((a, b) => a.peak - b.peak)[0]
  const facts: [string, string][] = polar ? [] : [['Sunrise', clock(night.end, place)]]
  if (dark) facts.push(['Darkest nights', `around ${dayMonth(dark, place)}`])
  if (full) facts.push(['Next Full Moon', dayMonth(full, place)])
  if (shower)
    facts.push(['Next meteors', `${shower.s.name}, ${dayMonth(shower.peak - DAY / 2, place)}`])
  return {
    id: 'dawn',
    ms,
    title: polar ? 'The night goes on' : 'Back into daylight',
    short: polar ? 'What comes next' : 'Dawn',
    where: polar ? 'Anywhere above you' : `Face ${compass(spot.az)}, toward the glow`,
    text: [
      'That is the whole night. The stars have not gone anywhere. The sky in front of them has just become brighter than they are.',
      'Tomorrow every star will rise about four minutes earlier. It adds up: come back in a month and the tour will have changed.',
    ],
    facts,
    go: {
      ms,
      focus: null,
      highlight: [],
      view: { az: polar ? 0 : spot.az, alt: 20, fov: 82 },
    },
  }
}

export function buildTour(now: number, place: Place): Tour {
  const night = nightAt(now, place)
  if (night.kind === 'midnight-sun') return { night, stops: [opening(night, place)] }

  const moonlit = (ms: number) =>
    lightAt('Moon', ms).fraction > 0.45 && altAz(bodyAt('Moon', ms, place).vec, ms, place).alt > 0

  const bodies = [
    moonStop(night, place),
    ...(['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'] as const).map((p) =>
      planetStop(p, night, place),
    ),
    showerStop(night, place, moonlit),
  ].filter((s) => s !== null)
  const sights = sightStops(night, place, Math.max(3, 9 - bodies.length), moonlit)
  const middle = [...bodies, ...sights].sort((a, b) => a.ms - b.ms)
  return { night, stops: [opening(night, place), ...middle, closing(night, place)] }
}
