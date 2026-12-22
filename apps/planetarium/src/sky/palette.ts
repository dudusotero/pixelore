/** Colours are packed as little-endian ABGR so they can go straight into ImageData. */
export type Packed = number

export const pack = (r: number, g: number, b: number): Packed =>
  ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0

export const hex = (s: string): Packed => {
  const n = parseInt(s.slice(1), 16)
  return pack(n >> 16, (n >> 8) & 255, n & 255)
}

export function mix(a: Packed, b: Packed, t: number): Packed {
  const ch = (shift: number) => {
    const x = (a >>> shift) & 255
    return Math.round(x + (((b >>> shift) & 255) - x) * t)
  }
  return pack(ch(0), ch(8), ch(16))
}

/** 4×4 ordered dither, −0.5 to 0.5. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (n) => (n + 0.5) / 16 - 0.5,
)

const ramp = (...colors: string[]) => colors.map(hex)

/** Sky from overhead to horizon, by the Sun's altitude. */
const SKY: [number, Packed[]][] = [
  [
    -17,
    ramp('#05060f', '#080a18', '#0b0e22', '#0f132c', '#131837', '#192045', '#202a56', '#2a3768'),
  ],
  [
    -11,
    ramp('#080b1c', '#0c112b', '#11193c', '#17234f', '#1f3063', '#2f3f74', '#4e4a76', '#80566c'),
  ],
  [
    -5,
    ramp('#101a3d', '#162552', '#1f3569', '#31497e', '#58588a', '#95637f', '#d97962', '#ffab5c'),
  ],
  [1, ramp('#24427f', '#2f5796', '#4470ad', '#668bbd', '#93a4bf', '#c7b5b0', '#f3c493', '#ffe08a')],
  [
    12,
    ramp('#2f72c2', '#3b82cf', '#4b93da', '#5fa4e2', '#77b4e8', '#90c4ed', '#a9d3f1', '#c4e2f5'),
  ],
]

export function skyRamp(sunAlt: number): Packed[] {
  if (sunAlt <= SKY[0]![0]) return SKY[0]![1]
  for (let i = 1; i < SKY.length; i++) {
    const [hi, b] = SKY[i]!
    if (sunAlt > hi) continue
    const [lo, a] = SKY[i - 1]!
    return a.map((c, k) => mix(c, b[k]!, (sunAlt - lo) / (hi - lo)))
  }
  return SKY[SKY.length - 1]![1]
}

export const MILKY = ramp('#171c40', '#262a5c', '#3d3a72', '#625287', '#927a9f')

const STAR_COLORS = ramp('#a8c8ff', '#dfe9ff', '#fff6dc', '#ffd9a0', '#ffb070')
export const starColor = (bv: number) =>
  STAR_COLORS[bv < 0 ? 0 : bv < 0.4 ? 1 : bv < 0.9 ? 2 : bv < 1.4 ? 3 : 4]!
