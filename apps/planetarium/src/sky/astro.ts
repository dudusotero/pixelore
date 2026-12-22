import {
  Body,
  Equator,
  Illumination,
  Observer,
  Rotation_EQJ_HOR,
  SearchAltitude,
  SearchHourAngle,
  SearchRiseSet,
} from 'astronomy-engine'
import type { Place } from '../places'

export type Vec = readonly [number, number, number]
/** Row-major 3×3 matrix taking J2000 equatorial vectors to east, north, up. */
export type Frame = readonly number[]

export const RAD = Math.PI / 180
export const MINUTE = 60_000
export const HOUR = 3_600_000
export const DAY = 24 * HOUR

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))
export const wrap360 = (n: number) => ((n % 360) + 360) % 360
export const wrap180 = (n: number) => wrap360(n + 180) - 180

export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const separation = (a: Vec, b: Vec) => Math.acos(clamp(dot(a, b), -1, 1)) / RAD

/** Unit vector from longitude/latitude-like angles in degrees. */
export function fromSphere(lon: number, lat: number): Vec {
  const c = Math.cos(lat * RAD)
  return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)]
}

export function toSphere(v: Vec) {
  return { ra: wrap360(Math.atan2(v[1], v[0]) / RAD), dec: Math.asin(clamp(v[2], -1, 1)) / RAD }
}

export function frameAt(ms: number, place: Place): Frame {
  const { rot } = Rotation_EQJ_HOR(new Date(ms), new Observer(place.lat, place.lon, 0))
  // The engine's horizontal axes are north, west, up.
  const [a, b, c] = rot as [number[], number[], number[]]
  return [-a[1]!, -b[1]!, -c[1]!, a[0]!, b[0]!, c[0]!, a[2]!, b[2]!, c[2]!]
}

export const rotate = (m: Frame, v: Vec): Vec => [
  m[0]! * v[0] + m[1]! * v[1] + m[2]! * v[2],
  m[3]! * v[0] + m[4]! * v[1] + m[5]! * v[2],
  m[6]! * v[0] + m[7]! * v[1] + m[8]! * v[2],
]

export interface AltAz {
  alt: number
  az: number
}

export const toAltAz = (v: Vec): AltAz => ({
  alt: Math.asin(clamp(v[2], -1, 1)) / RAD,
  az: wrap360(Math.atan2(v[0], v[1]) / RAD),
})

export const fromAltAz = ({ alt, az }: AltAz): Vec => {
  const c = Math.cos(alt * RAD)
  return [c * Math.sin(az * RAD), c * Math.cos(az * RAD), Math.sin(alt * RAD)]
}

export const PLANETS = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus'] as const
export type PlanetName = (typeof PLANETS)[number]
export type BodyName = PlanetName | 'Moon' | 'Sun'

const BODY: Record<BodyName, Body> = {
  Sun: Body.Sun,
  Moon: Body.Moon,
  Mercury: Body.Mercury,
  Venus: Body.Venus,
  Mars: Body.Mars,
  Jupiter: Body.Jupiter,
  Saturn: Body.Saturn,
  Uranus: Body.Uranus,
}

/** J2000 direction and distance (AU) of a solar-system body from `place`. */
export function bodyAt(name: BodyName, ms: number, place: Place): { vec: Vec; dist: number } {
  const observer = new Observer(place.lat, place.lon, 0)
  const { vec, dist } = Equator(BODY[name], new Date(ms), observer, false, true)
  return { vec: [vec.x / dist, vec.y / dist, vec.z / dist], dist }
}

export function lightAt(name: BodyName, ms: number) {
  const i = Illumination(BODY[name], new Date(ms))
  return { mag: i.mag, fraction: i.phase_fraction, angle: i.phase_angle, ringTilt: i.ring_tilt }
}

export const sunAltitude = (ms: number, place: Place) =>
  toAltAz(rotate(frameAt(ms, place), bodyAt('Sun', ms, place).vec)).alt

/** Next (or, with a negative limit, previous) rise or set. */
export function riseSet(
  name: BodyName,
  place: Place,
  direction: 1 | -1,
  from: number,
  limitDays = 1,
): number | null {
  const observer = new Observer(place.lat, place.lon, 0)
  const t = SearchRiseSet(BODY[name], observer, direction, new Date(from), limitDays)
  return t ? t.date.getTime() : null
}

export interface Night {
  kind: 'normal' | 'midnight-sun' | 'polar-night'
  /** Sunset and sunrise, or a 12-hour stand-in around midnight at the poles. */
  start: number
  end: number
  /** Bright stars and planets are out (sun 6° down). */
  dusk: number
  dawn: number
  /** Properly dark (sun 12° down), or as dark as it gets. */
  dark: number
}

/** The night in progress at `now`, or the next one if the sun is up. */
export function nightAt(now: number, place: Place): Night {
  const observer = new Observer(place.lat, place.lon, 0)
  const nextSet = riseSet('Sun', place, -1, now)
  const nextRise = riseSet('Sun', place, 1, now)
  const isUp = sunAltitude(now, place) > -0.833
  const start = isUp ? nextSet : riseSet('Sun', place, -1, now, -1)
  const end = isUp ? (start === null ? null : riseSet('Sun', place, 1, start)) : nextRise

  if (start === null || end === null) {
    // No sunset or no sunrise: use the coming solar midnight, or the last
    // one for a couple of hours after it.
    const midnight = SearchHourAngle(
      Body.Sun,
      observer,
      12,
      new Date(now - 2 * HOUR),
    ).time.date.getTime()
    const kind = sunAltitude(midnight, place) > -0.833 ? 'midnight-sun' : 'polar-night'
    if (kind === 'midnight-sun')
      return {
        kind,
        start: midnight - 6 * HOUR,
        end: midnight + 6 * HOUR,
        dusk: midnight,
        dawn: midnight,
        dark: midnight,
      }
    return twilight(kind, midnight - 6 * HOUR, midnight + 6 * HOUR)
  }
  return twilight('normal', start, end)

  function twilight(kind: Night['kind'], from: number, to: number): Night {
    const mid = (from + to) / 2
    const cross = (alt: number, direction: 1 | -1, t0: number, t1: number) => {
      const t = SearchAltitude(Body.Sun, observer, direction, new Date(t0), (t1 - t0) / DAY, alt)
      return t ? t.date.getTime() : null
    }
    // Already past that depth at `from` (polar night): use `from` itself.
    const down = (alt: number, otherwise: number) =>
      sunAltitude(from, place) < alt ? from : (cross(alt, -1, from, mid) ?? otherwise)
    const dusk = down(-6, mid)
    return {
      kind,
      start: from,
      end: to,
      dusk,
      dark: down(-12, mid),
      dawn: sunAltitude(to, place) < -6 ? to : (cross(-6, 1, mid, to) ?? mid),
    }
  }
}

/** Solar noon-ish on a calendar date (YYYY-MM-DD), a safe seed for `nightAt`. */
export const noonOn = (date: string, place: Place) =>
  Date.parse(`${date}T12:00:00Z`) - (place.lon / 15) * HOUR

const POINTS = [
  'north',
  'north-northeast',
  'northeast',
  'east-northeast',
  'east',
  'east-southeast',
  'southeast',
  'south-southeast',
  'south',
  'south-southwest',
  'southwest',
  'west-southwest',
  'west',
  'west-northwest',
  'northwest',
  'north-northwest',
]
export const compass = (az: number) => POINTS[Math.round(wrap360(az) / 22.5) % 16]!

/** "Face southeast, about 4 fists above the horizon". */
export function whereToLook({ alt, az }: AltAz): string {
  if (alt < 0) return 'Below the horizon'
  if (alt > 80) return 'Almost straight overhead'
  const fists = Math.max(1, Math.round(alt / 10))
  return `Face ${compass(az)}, ${fists} fist${fists > 1 ? 's' : ''} above the horizon`
}
