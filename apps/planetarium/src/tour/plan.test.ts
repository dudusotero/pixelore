import { describe, expect, it } from 'vitest'
import { findPlace, guessPlace, isoDate, type Place } from '../places'
import { bodyAt, frameAt, HOUR, nightAt, noonOn, rotate, sunAltitude, toAltAz } from '../sky/astro'
import { search, STARS } from '../sky/catalog'
import { buildTour } from './plan'

const place = (name: string) => findPlace(name)!
const at = (iso: string) => Date.parse(iso)

describe('sky positions', () => {
  it('puts Polaris due north at the height of the latitude', () => {
    const london = place('London')
    const polaris = STARS.find((s) => s.name === 'Polaris')!
    const spot = toAltAz(rotate(frameAt(at('2026-12-22T21:00Z'), london), polaris.vec))
    expect(Math.abs(spot.alt - london.lat)).toBeLessThan(1)
    expect(Math.min(spot.az, 360 - spot.az)).toBeLessThan(1.5)
  })

  it('puts the midday Sun south from London and north from Sydney', () => {
    const noon = (p: Place, iso: string) =>
      toAltAz(rotate(frameAt(at(iso), p), bodyAt('Sun', at(iso), p).vec))
    const london = noon(place('London'), '2026-06-21T12:00Z')
    expect(london.az).toBeGreaterThan(165)
    expect(london.az).toBeLessThan(195)
    expect(london.alt).toBeCloseTo(61.9, 0)
    const sydney = noon(place('Sydney'), '2026-06-21T02:00Z')
    expect(Math.min(sydney.az, 360 - sydney.az)).toBeLessThan(10)
    expect(sydney.alt).toBeCloseTo(32.7, 0)
  })

  it('has the Sun rising in the east', () => {
    const quito: Place = { name: 'Quito', lat: 0, lon: -78.5, tz: -5 }
    const t = at('2026-03-20T12:00Z')
    const spot = toAltAz(rotate(frameAt(t, quito), bodyAt('Sun', t, quito).vec))
    expect(spot.alt).toBeGreaterThan(5)
    expect(spot.az).toBeCloseTo(90, 0)
  })
})

describe('nightAt', () => {
  it('uses the coming night by day and the current night after dark', () => {
    const p = place('New York')
    const day = nightAt(at('2026-12-22T17:00Z'), p)
    const late = nightAt(at('2026-12-23T06:00Z'), p)
    expect(Math.abs(day.start - late.start)).toBeLessThan(60_000)
    // Published sunset for New York on 22 December is 16:32 EST.
    expect(Math.abs(day.start - at('2026-12-22T21:32Z'))).toBeLessThan(3 * 60_000)
    expect(day.start).toBeLessThan(day.dusk)
    expect(day.dusk).toBeLessThan(day.dark)
    expect(day.dark).toBeLessThan(day.dawn)
    expect(day.dawn).toBeLessThan(day.end)
  })

  it('recognises the midnight sun and polar night', () => {
    expect(nightAt(at('2026-06-21T12:00Z'), place('Tromsø')).kind).toBe('midnight-sun')
    expect(nightAt(at('2026-12-22T12:00Z'), place('Tromsø')).kind).toBe('polar-night')
  })
})

it('takes the night that follows a chosen date, even at the poles', () => {
  for (const [name, date] of [
    ['Tromsø', '2026-06-21'],
    ['Tromsø', '2026-12-22'],
    ['Auckland', '2026-03-05'],
    ['Honolulu', '2026-03-05'],
  ] as const) {
    const p = place(name)
    expect(isoDate(nightAt(noonOn(date, p), p).start, p)).toBe(date)
  }
})

describe('buildTour', () => {
  const places = ['São Paulo', 'London', 'New York', 'Sydney', 'Singapore', 'Reykjavík', 'Tromsø']
  const months = Array.from({ length: 12 }, (_, m) => Date.UTC(2026, m, 14, 15))

  it.each(places)('only shows what is up, in order, all year from %s', (name) => {
    const p = place(name)
    for (const now of months) {
      const { night, stops } = buildTour(now, p)
      if (night.kind === 'midnight-sun') {
        expect(stops).toHaveLength(1)
        continue
      }
      expect(stops.length).toBeGreaterThanOrEqual(2)
      expect(new Set(stops.map((s) => s.id)).size).toBe(stops.length)
      stops.forEach((s, i) => {
        expect(s.ms).toBeGreaterThanOrEqual(stops[i - 1]?.ms ?? night.start)
        expect(s.ms).toBeLessThanOrEqual(night.end)
        expect(s.where).not.toMatch(/below/i)
        expect([...s.text, ...s.facts.flat()].join(' ')).not.toMatch(/NaN|undefined|null/)
        if (s.go.at) {
          expect(toAltAz(rotate(frameAt(s.ms, p), s.go.at)).alt).toBeGreaterThan(4)
          if (s.id !== 'moon') expect(sunAltitude(s.ms, p)).toBeLessThan(-5)
        }
      })
    }
  })

  it('keeps the Milky Way off the list under a bright Moon', () => {
    const ids = buildTour(at('2026-12-23T20:00Z'), place('London')).stops.map((s) => s.id)
    expect(ids).toContain('moon')
    expect(ids).not.toContain('andromeda')
  })

  it('shows the galactic centre on a moonless winter night in Sydney', () => {
    const ids = buildTour(at('2026-08-10T02:00Z'), place('Sydney')).stops.map((s) => s.id)
    expect(ids).toContain('galactic-centre')
  })

  it('announces a shower only around its peak', () => {
    const has = (iso: string) =>
      buildTour(at(iso), place('London')).stops.some((s) => s.id === 'shower')
    expect(has('2026-08-12T18:00Z')).toBe(true)
    expect(has('2027-01-03T15:00Z')).toBe(true)
    expect(has('2026-09-15T18:00Z')).toBe(false)
  })
})

describe('finding things', () => {
  it('guesses a place from the time zone', () => {
    expect(guessPlace('America/Sao_Paulo', -3).name).toBe('São Paulo')
    expect(guessPlace('Australia/Hobart', 10).name).toBe('Sydney')
    expect(Math.abs(guessPlace('UTC', 0).lon)).toBeLessThan(15)
  })

  it('searches without accents or case', () => {
    expect(search('bootes')[0]?.id).toBe('con:Boo')
    expect(search('sirius')[0]?.id).toBe('star:32349')
    expect(search('m42')[0]?.name).toBe('Orion Nebula')
    expect(search('moon')[0]?.id).toBe('body:Moon')
  })
})

it('lasts a plausible time', () => {
  const n = nightAt(at('2026-12-22T17:00Z'), place('London'))
  expect((n.end - n.start) / HOUR).toBeCloseTo(16.2, 0)
})
