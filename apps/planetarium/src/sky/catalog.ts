import {
  bodyAt,
  fromSphere,
  lightAt,
  PLANETS,
  type BodyName,
  type PlanetName,
  type Vec,
} from './astro'
import type { Place } from '../places'
import starRows from '../data/stars.json'
import constellationRows from '../data/constellations.json'
import messierRows from '../data/messier.json'
import milkyWay from '../data/milky-way.json'

export interface Star {
  id: string
  hip: number
  vec: Vec
  mag: number
  bv: number
  name: string
  bayer: string
  con: string
}

type StarRow = [number, number, number, number, number, string?, string?, string?]
export const STARS: Star[] = (starRows as unknown as StarRow[]).map(
  ([hip, ra, dec, mag, bv, name = '', bayer = '', con = '']) => ({
    id: `star:${hip}`,
    hip,
    vec: fromSphere(ra, dec),
    mag,
    bv,
    name,
    bayer,
    con,
  }),
)

export interface Constellation {
  id: string
  name: string
  en: string
  gen: string
  vec: Vec
  lines: Vec[][]
}

export const CONSTELLATIONS: Constellation[] = constellationRows.map((c) => ({
  id: c.id,
  name: c.name,
  en: c.en,
  gen: c.gen,
  vec: fromSphere(c.ra, c.dec),
  lines: c.lines.map((l) => l.map((p) => fromSphere(p[0]!, p[1]!))),
}))
const conById = new Map(CONSTELLATIONS.map((c) => [c.id, c]))

export type DeepSkyKind = 'galaxy' | 'open cluster' | 'globular cluster' | 'nebula' | 'other'

export interface DeepSky {
  id: string
  code: string
  name: string
  kind: DeepSkyKind
  mag: number
  vec: Vec
}

const DSO_KIND: Record<string, DeepSkyKind> = {
  oc: 'open cluster',
  gc: 'globular cluster',
  en: 'nebula',
  rn: 'nebula',
  bn: 'nebula',
  sfr: 'nebula',
  pn: 'nebula',
  snr: 'nebula',
  g: 'galaxy',
  s: 'galaxy',
  s0: 'galaxy',
  sd: 'galaxy',
  i: 'galaxy',
  e: 'galaxy',
}

type MessierRow = [string, string, string, number, number, number]
export const DEEP_SKY: DeepSky[] = (messierRows as unknown as MessierRow[]).map(
  ([code, name, type, mag, ra, dec]) => ({
    id: `dso:${code}`,
    code,
    name,
    kind: DSO_KIND[type] ?? 'other',
    mag,
    vec: fromSphere(ra, dec),
  }),
)

/** 360×180 grid of Milky Way brightness, 0–5, softened by a 3×3 blur. */
export const MILKY_WAY = decodeMilkyWay()

function decodeMilkyWay(): Float32Array {
  const raw = new Uint8Array(360 * 180)
  let i = 0
  for (const [, level, count] of milkyWay.rle.matchAll(/([a-f])(\d+)/g)) {
    raw.fill('abcdef'.indexOf(level!), i, (i += Number(count)))
  }
  // The outlines leave out the Milky Way's two companion galaxies.
  const cloud = (ra: number, dec: number, size: number, level: number) => {
    for (let y = -size; y <= size; y++)
      for (let x = -size * 5; x <= size * 5; x++) {
        const d = Math.hypot(x * Math.cos((dec + y) * (Math.PI / 180)), y)
        if (d <= size) raw[(dec + 90 + y) * 360 + ((ra + x + 360) % 360)] = d < size / 2 ? level : 2
      }
  }
  cloud(80, -69, 4, 4)
  cloud(13, -73, 2, 3)

  const soft = new Float32Array(raw.length)
  for (let y = 0; y < 180; y++)
    for (let x = 0; x < 360; x++) {
      let sum = 0
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++)
          sum += raw[Math.min(179, Math.max(0, y + dy)) * 360 + ((x + dx + 360) % 360)]!
      soft[y * 360 + x] = sum / 9
    }
  return soft
}

/** Distance in light-years, and one thing worth knowing. */
const STAR_NOTES: Record<number, [number, string]> = {
  32349: [8.6, 'The brightest star in the night sky, mostly because it is so close.'],
  30438: [310, 'Second only to Sirius. Spacecraft steer by it.'],
  71683: [4.4, 'The nearest Sun-like star, and the first stop beyond the Solar System.'],
  69673: [37, 'An orange giant about 25 times as wide as the Sun.'],
  91262: [25, 'It was the pole star about 14,000 years ago and will be again.'],
  24608: [43, 'Two yellow giants circling each other every 104 days, too close to split by eye.'],
  24436: [860, 'A blue supergiant that shines with the light of tens of thousands of Suns.'],
  37279: [11.5, 'It rises just before the Dog Star, and its name means “before the dog”.'],
  7588: [139, 'It spins so fast that it bulges at the equator.'],
  27989: [
    550,
    'A red supergiant near the end of its life. One day it will explode as a supernova.',
  ],
  68702: [390, 'With Rigil Kentaurus it points the way to the Southern Cross.'],
  97649: [17, 'It spins once in about nine hours. The Sun takes nearly a month.'],
  60718: [320, 'The foot of the Southern Cross.'],
  21421: [65, 'The eye of the Bull. It only seems to belong to the Hyades cluster behind it.'],
  80763: [550, 'Its name means “rival of Mars”. The two are easy to confuse.'],
  65474: [250, 'Two hot blue stars that orbit in four days, stretching each other into eggs.'],
  37826: [34, 'The brighter Twin, an orange giant with a planet of its own.'],
  113368: [25, 'A young star surrounded by a wide ring of dust.'],
  102098: [2600, 'One of the farthest stars you can see easily without a telescope.'],
  62434: [280, 'A hot blue star on the eastern arm of the Southern Cross.'],
  49669: [79, 'The heart of the Lion. The Moon passes close by every month.'],
  36850: [51, 'It looks like one star, but it is six.'],
  11767: [433, 'The North Star. It stays put while the whole sky turns around it.'],
}

export type Kind = 'star' | 'planet' | 'moon' | 'sun' | 'constellation' | 'deep-sky'

export interface SkyObject {
  id: string
  kind: Kind
  name: string
  /** One-line description, without a full stop. */
  what: string
  note?: string
  lightYears?: number
  mag?: number
  body?: BodyName
  vecAt: (ms: number, place: Place) => Vec
}

const PLANET_NOTES: Record<PlanetName, string> = {
  Mercury:
    'The fastest planet. It never strays far from the Sun, so catching it is a small victory.',
  Venus: 'The brightest planet, wrapped in cloud that reflects most of the sunlight that hits it.',
  Mars: 'Its red comes from rust: iron oxide in the dust.',
  Jupiter: 'The largest planet. Binoculars held steady show up to four of its moons.',
  Saturn: 'Any small telescope will show the rings.',
  Uranus: 'Just at the edge of naked-eye sight, and easy to miss without binoculars.',
}

const greek: Record<string, string> = {
  α: 'Alpha',
  β: 'Beta',
  γ: 'Gamma',
  δ: 'Delta',
  ε: 'Epsilon',
  ζ: 'Zeta',
  η: 'Eta',
  θ: 'Theta',
  ι: 'Iota',
  κ: 'Kappa',
  λ: 'Lambda',
  μ: 'Mu',
  ν: 'Nu',
  ξ: 'Xi',
  ο: 'Omicron',
  π: 'Pi',
  ρ: 'Rho',
  σ: 'Sigma',
  τ: 'Tau',
  υ: 'Upsilon',
  φ: 'Phi',
  χ: 'Chi',
  ψ: 'Psi',
  ω: 'Omega',
}

function starObject(s: Star): SkyObject {
  const con = conById.get(s.con)
  const letter = greek[s.bayer.charAt(0)] ?? s.bayer
  const designation = con && letter ? `${letter} ${con.gen}` : `HIP ${s.hip}`
  const note = STAR_NOTES[s.hip]
  const hue =
    s.bv < 0
      ? 'Blue-white'
      : s.bv < 0.4
        ? 'White'
        : s.bv < 0.9
          ? 'Yellow-white'
          : s.bv < 1.4
            ? 'Orange'
            : 'Red'
  return {
    id: s.id,
    kind: 'star',
    name: s.name || designation,
    what: con ? `${hue} star in ${con.name}` : `${hue} star`,
    note: note?.[1],
    lightYears: note?.[0],
    mag: s.mag,
    vecAt: () => s.vec,
  }
}

const bodyObject = (body: BodyName): SkyObject => ({
  id: `body:${body}`,
  kind: body === 'Moon' ? 'moon' : body === 'Sun' ? 'sun' : 'planet',
  name: body === 'Moon' || body === 'Sun' ? `The ${body}` : body,
  what: body === 'Moon' ? 'Our natural satellite' : body === 'Sun' ? 'Our star' : 'Planet',
  note: body === 'Moon' || body === 'Sun' ? undefined : PLANET_NOTES[body],
  body,
  vecAt: (ms, place) => bodyAt(body, ms, place).vec,
})

const OBJECTS = new Map<string, SkyObject>()
for (const body of ['Moon', ...PLANETS, 'Sun'] as const)
  OBJECTS.set(`body:${body}`, bodyObject(body))
for (const s of STARS) OBJECTS.set(s.id, starObject(s))
for (const c of CONSTELLATIONS)
  OBJECTS.set(`con:${c.id}`, {
    id: `con:${c.id}`,
    kind: 'constellation',
    name: c.name,
    what: c.en === c.name ? 'Constellation' : `Constellation: ${c.en}`,
    vecAt: () => c.vec,
  })
for (const d of DEEP_SKY)
  OBJECTS.set(d.id, {
    id: d.id,
    kind: 'deep-sky',
    name: d.name || d.code,
    what: `${d.name ? `${d.code}, ` : ''}${d.kind === 'other' ? 'deep-sky object' : d.kind}`,
    note:
      d.mag > 6.5
        ? 'Too faint for the eye alone. You will need binoculars or a telescope.'
        : 'Faint, but within reach of binoculars under a dark sky.',
    mag: d.mag,
    vecAt: () => d.vec,
  })

export const getObject = (id: string) => OBJECTS.get(id)

/** Everything with a proper name, brightest kinds first. */
export const SEARCHABLE: SkyObject[] = [...OBJECTS.values()].filter(
  (o) => o.kind !== 'star' || !/^HIP /.test(o.name),
)

const plain = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export function search(query: string, limit = 7): SkyObject[] {
  const q = plain(query.trim())
  if (!q) return []
  const rank = (o: SkyObject) => {
    const name = plain(o.name).replace(/^the /, '')
    if (name === q) return 0
    if (name.startsWith(q)) return 1
    if (
      plain(o.what)
        .split(/[ ,:]+/)
        .includes(q)
    )
      return 2
    return name.includes(q) || (q.length > 3 && plain(o.what).includes(q)) ? 3 : 9
  }
  return SEARCHABLE.map((o) => ({ o, r: rank(o) }))
    .filter((x) => x.r < 9)
    .sort((a, b) => a.r - b.r)
    .slice(0, limit)
    .map((x) => x.o)
}

export const magnitudeOf = (o: SkyObject, ms: number) => (o.body ? lightAt(o.body, ms).mag : o.mag)
