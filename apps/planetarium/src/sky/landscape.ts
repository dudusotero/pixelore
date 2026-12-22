/** Horizon silhouettes, sampled every tenth of a degree of azimuth. */
export const STEPS = 3600

const wave = (i: number, terms: number[][]) =>
  terms.reduce(
    (h, [k, amp, phase]) => h + amp! * Math.sin((i / STEPS) * Math.PI * 2 * k! + phase!),
    0,
  )

// A tiny seeded generator, so the same trees grow on every visit.
let seed = 41
const random = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

export const FAR = new Float32Array(STEPS)
export const NEAR = new Float32Array(STEPS)

for (let i = 0; i < STEPS; i++) {
  FAR[i] =
    2.6 +
    wave(i, [
      [3, 0.9, 0.4],
      [7, 0.8, 2],
      [17, 0.35, 1],
      [41, 0.14, 0],
    ])
  NEAR[i] =
    0.4 +
    wave(i, [
      [2, 0.5, 1.2],
      [9, 0.35, 4],
      [23, 0.12, 2],
    ])
}

const raise = (i: number, h: number) => {
  const k = ((Math.round(i) % STEPS) + STEPS) % STEPS
  NEAR[k] = Math.max(NEAR[k]!, h)
}

/** Dome of the observatory, southwest, with its cabin and lit window. */
const DOME = 2180
export const WINDOW = { from: 2262, to: 2274, low: 1.1, high: 1.8 }

for (let i = 0; i < STEPS; ) {
  i += 8 + Math.floor(random() * (random() < 0.3 ? 170 : 38))
  if (Math.abs(i - DOME - 30) < 110) continue
  const height = 1.6 + random() * 3.2
  const half = height * 4.6
  const ground = NEAR[i % STEPS]!
  // Pines: three stacked skirts.
  for (let x = -half; x <= half; x++) {
    const d = Math.abs(x) / half
    const tier = Math.max(1 - d * 1.9, d < 0.62 ? 0.74 - d * 0.85 : 0, 0.4 - d * 0.3)
    raise(i + x, ground + height * Math.max(0, tier))
  }
}
for (let x = -42; x <= 42; x++) raise(DOME + x, 1.7 + Math.sqrt(1 - (x / 43) ** 2) * 3.6)
for (let x = 52; x <= 122; x++)
  raise(DOME + x, x > 104 && x < 110 ? 3.6 : 2.2 + (35 - Math.abs(x - 87)) * 0.022)

export const horizonAt = (az: number) => {
  const i = Math.floor(az * 10) % STEPS
  return Math.max(FAR[i]!, NEAR[i]!)
}
