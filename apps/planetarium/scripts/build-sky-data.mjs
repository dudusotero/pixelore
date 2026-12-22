/**
 * Packs the d3-celestial catalogues into the compact files in src/data.
 *
 *   npm pack d3-celestial@0.7.35 && tar xzf d3-celestial-0.7.35.tgz
 *   node scripts/build-sky-data.mjs ./package/data
 *
 * The output is committed, so this only needs re-running to change the
 * magnitude limit or the fields we keep.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const src = process.argv[2]
if (!src) throw new Error('Usage: node scripts/build-sky-data.mjs <d3-celestial data dir>')

const read = (name) => JSON.parse(readFileSync(join(src, `${name}.json`), 'utf8'))
const out = new URL('../src/data/', import.meta.url)
const write = (name, rows) =>
  writeFileSync(new URL(name, out), `[\n${rows.map((r) => JSON.stringify(r)).join(',\n')}\n]\n`)

const wrap = (ra) => ((ra % 360) + 360) % 360
const round = (n, p = 2) => Number(n.toFixed(p))

// Stars: [hip, ra, dec, mag, b-v, name?, designation?, constellation?]
const names = read('starnames')
write(
  'stars.json',
  read('stars.6')
    .features.sort((a, b) => a.properties.mag - b.properties.mag)
    .map((f) => {
      const [ra, dec] = f.geometry.coordinates
      const { mag, bv } = f.properties
      const row = [f.id, round(wrap(ra)), round(dec), mag, round(Number(bv) || 0)]
      const n = names[f.id]
      if (n && mag < 4.5) row.push(n.name ?? '', n.bayer || n.flam || '', n.c ?? '')
      return row
    }),
)

// Constellations: { id, name, gen, ra, dec, lines }
const lines = new Map()
for (const f of read('constellations.lines').features) {
  const paths = f.geometry.coordinates.map((l) => l.map(([ra, d]) => [round(wrap(ra)), round(d)]))
  lines.set(f.id, [...(lines.get(f.id) ?? []), ...paths])
}
const seen = new Set()
write(
  'constellations.json',
  read('constellations')
    .features.filter((f) => !seen.has(f.id) && seen.add(f.id))
    .map((f) => ({
      id: f.id,
      name: f.properties.name,
      en: f.properties.en,
      gen: f.properties.gen,
      ra: round(wrap(f.geometry.coordinates[0])),
      dec: round(f.geometry.coordinates[1]),
      lines: lines.get(f.id) ?? [],
    })),
)

// Messier objects: [id, common name, type, mag, ra, dec]
write(
  'messier.json',
  read('messier').features.map((f) => {
    const [ra, dec] = f.geometry.coordinates
    const { name, alt, type, mag } = f.properties
    return [name, alt ?? '', type, mag, round(wrap(ra)), round(dec)]
  }),
)

/* Milky Way: five nested outlines rasterised to a 360×180 grid of brightness
   levels 0–5, run-length encoded as `<level><count>` with a letter per level.
   Along a row the inside/outside state flips at every outline crossing. The
   point on the row farthest from the galactic plane is known to be outside. */
const RAD = Math.PI / 180
const galLat = (ra, dec) =>
  Math.asin(
    Math.sin(dec * RAD) * Math.sin(27.128 * RAD) +
      Math.cos(dec * RAD) * Math.cos(27.128 * RAD) * Math.cos((ra - 192.859) * RAD),
  )
const grid = new Uint8Array(360 * 180)
for (const feature of read('mw').features) {
  const rings = feature.geometry.coordinates.flat()
  for (let row = 0; row < 180; row++) {
    const dec = row - 89.5
    let start = 0
    for (let ra = 1; ra < 360; ra++)
      if (Math.abs(galLat(ra, dec)) > Math.abs(galLat(start, dec))) start = ra
    const crossings = []
    for (const ring of rings)
      for (let i = 1; i < ring.length; i++) {
        const [ra0, d0] = ring[i - 1]
        const [ra1, d1] = ring[i]
        if (d0 > dec === d1 > dec) continue
        const step = ((((ra1 - ra0) % 360) + 540) % 360) - 180
        crossings.push(wrap(ra0 + ((dec - d0) / (d1 - d0)) * step - start))
      }
    crossings.sort((a, b) => a - b)
    for (let i = 0, k = 0; i < 360; i++) {
      while (k < crossings.length && crossings[k] <= i) k++
      if (k % 2) grid[row * 360 + ((start + i) % 360)]++
    }
  }
}
let rle = ''
for (let i = 0; i < grid.length; ) {
  let n = 1
  while (grid[i + n] === grid[i]) n++
  rle += 'abcdef'[grid[i]] + n
  i += n
}
writeFileSync(new URL('milky-way.json', out), `${JSON.stringify({ rle })}\n`)
