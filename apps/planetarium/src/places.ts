export interface Place {
  name: string
  lat: number
  lon: number
  /** IANA zone, or a fixed offset in hours for coordinates typed by hand. */
  tz: string | number
}

const rows: [string, number, number, string][] = [
  ['Amsterdam', 52.37, 4.9, 'Europe/Amsterdam'],
  ['Athens', 37.98, 23.73, 'Europe/Athens'],
  ['Atlanta', 33.75, -84.39, 'America/New_York'],
  ['Auckland', -36.85, 174.76, 'Pacific/Auckland'],
  ['Bangkok', 13.76, 100.5, 'Asia/Bangkok'],
  ['Beijing', 39.9, 116.41, 'Asia/Shanghai'],
  ['Berlin', 52.52, 13.4, 'Europe/Berlin'],
  ['Bogotá', 4.71, -74.07, 'America/Bogota'],
  ['Brasília', -15.79, -47.88, 'America/Sao_Paulo'],
  ['Buenos Aires', -34.6, -58.38, 'America/Argentina/Buenos_Aires'],
  ['Cairo', 30.04, 31.24, 'Africa/Cairo'],
  ['Cape Town', -33.92, 18.42, 'Africa/Johannesburg'],
  ['Chicago', 41.88, -87.63, 'America/Chicago'],
  ['Copenhagen', 55.68, 12.57, 'Europe/Copenhagen'],
  ['Delhi', 28.61, 77.21, 'Asia/Kolkata'],
  ['Denver', 39.74, -104.99, 'America/Denver'],
  ['Dubai', 25.2, 55.27, 'Asia/Dubai'],
  ['Dublin', 53.35, -6.26, 'Europe/Dublin'],
  ['Fortaleza', -3.73, -38.53, 'America/Fortaleza'],
  ['Halifax', 44.65, -63.58, 'America/Halifax'],
  ['Helsinki', 60.17, 24.94, 'Europe/Helsinki'],
  ['Hong Kong', 22.32, 114.17, 'Asia/Hong_Kong'],
  ['Honolulu', 21.31, -157.86, 'Pacific/Honolulu'],
  ['Istanbul', 41.01, 28.98, 'Europe/Istanbul'],
  ['Jakarta', -6.21, 106.85, 'Asia/Jakarta'],
  ['Johannesburg', -26.2, 28.05, 'Africa/Johannesburg'],
  ['Karachi', 24.86, 67.0, 'Asia/Karachi'],
  ['Kyiv', 50.45, 30.52, 'Europe/Kyiv'],
  ['Lagos', 6.52, 3.38, 'Africa/Lagos'],
  ['Lima', -12.05, -77.04, 'America/Lima'],
  ['Lisbon', 38.72, -9.14, 'Europe/Lisbon'],
  ['London', 51.51, -0.13, 'Europe/London'],
  ['Los Angeles', 34.05, -118.24, 'America/Los_Angeles'],
  ['Madrid', 40.42, -3.7, 'Europe/Madrid'],
  ['Manaus', -3.12, -60.02, 'America/Manaus'],
  ['Manila', 14.6, 120.98, 'Asia/Manila'],
  ['Melbourne', -37.81, 144.96, 'Australia/Melbourne'],
  ['Mexico City', 19.43, -99.13, 'America/Mexico_City'],
  ['Miami', 25.76, -80.19, 'America/New_York'],
  ['Montréal', 45.5, -73.57, 'America/Toronto'],
  ['Mumbai', 19.08, 72.88, 'Asia/Kolkata'],
  ['Nairobi', -1.29, 36.82, 'Africa/Nairobi'],
  ['New York', 40.71, -74.01, 'America/New_York'],
  ['Oslo', 59.91, 10.75, 'Europe/Oslo'],
  ['Paris', 48.86, 2.35, 'Europe/Paris'],
  ['Perth', -31.95, 115.86, 'Australia/Perth'],
  ['Phoenix', 33.45, -112.07, 'America/Phoenix'],
  ['Porto Alegre', -30.03, -51.23, 'America/Sao_Paulo'],
  ['Prague', 50.08, 14.44, 'Europe/Prague'],
  ['Reykjavík', 64.15, -21.94, 'Atlantic/Reykjavik'],
  ['Rio de Janeiro', -22.91, -43.17, 'America/Sao_Paulo'],
  ['Rome', 41.9, 12.5, 'Europe/Rome'],
  ['Santiago', -33.45, -70.67, 'America/Santiago'],
  ['São Paulo', -23.55, -46.63, 'America/Sao_Paulo'],
  ['Seattle', 47.61, -122.33, 'America/Los_Angeles'],
  ['Seoul', 37.57, 126.98, 'Asia/Seoul'],
  ['Singapore', 1.35, 103.82, 'Asia/Singapore'],
  ['Stockholm', 59.33, 18.07, 'Europe/Stockholm'],
  ['Sydney', -33.87, 151.21, 'Australia/Sydney'],
  ['Tokyo', 35.68, 139.69, 'Asia/Tokyo'],
  ['Toronto', 43.65, -79.38, 'America/Toronto'],
  ['Tromsø', 69.65, 18.96, 'Europe/Oslo'],
  ['Vancouver', 49.28, -123.12, 'America/Vancouver'],
  ['Vienna', 48.21, 16.37, 'Europe/Vienna'],
  ['Warsaw', 52.23, 21.01, 'Europe/Warsaw'],
  ['Zurich', 47.37, 8.54, 'Europe/Zurich'],
]

export const PLACES: Place[] = rows.map(([name, lat, lon, tz]) => ({ name, lat, lon, tz }))

/** Zones shared by several listed cities open on the one most people mean. */
const ZONE_HOME: Record<string, string> = {
  'America/New_York': 'New York',
  'America/Los_Angeles': 'Los Angeles',
  'America/Sao_Paulo': 'São Paulo',
  'America/Toronto': 'Toronto',
  'Asia/Kolkata': 'Delhi',
  'Asia/Calcutta': 'Delhi',
  'Africa/Johannesburg': 'Johannesburg',
  'Europe/Oslo': 'Oslo',
  'Europe/Kiev': 'Kyiv',
}

export const findPlace = (name: string) => PLACES.find((p) => p.name === name)

/** Best guess at where the viewer is, from nothing but their clock. */
export function guessPlace(
  zone = Intl.DateTimeFormat().resolvedOptions().timeZone,
  offsetHours = -new Date().getTimezoneOffset() / 60,
): Place {
  const home = findPlace(ZONE_HOME[zone] ?? '') ?? PLACES.find((p) => p.tz === zone)
  if (home) return home
  const city = zone.split('/').pop()?.replaceAll('_', ' ')
  const named = PLACES.find((p) => p.name === city)
  if (named) return named
  // Unlisted zone: the closest listed longitude, preferring the same region.
  const region = zone.split('/')[0]
  const score = (p: Place) =>
    Math.abs(p.lon - offsetHours * 15) + (String(p.tz).startsWith(`${region}/`) ? 0 : 40)
  return PLACES.reduce((a, b) => (score(b) < score(a) ? b : a))
}

const pad = (n: number) => String(n).padStart(2, '0')

/** "21:40" on the wall clock at `place`. */
export function clock(ms: number, place: Place): string {
  if (typeof place.tz === 'number') {
    const d = new Date(ms + place.tz * 3_600_000)
    return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
  }
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: place.tz,
    hour: '2-digit',
    minute: '2-digit',
  }).format(ms)
}

/** "Tuesday 22 December" at `place`. */
export function longDate(ms: number, place: Place): string {
  const fixed = typeof place.tz === 'number'
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: fixed ? 'UTC' : (place.tz as string),
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
    .format(fixed ? ms + (place.tz as number) * 3_600_000 : ms)
    .replace(',', '')
}

/** "2026-12-22" at `place`, for date inputs. */
export function isoDate(ms: number, place: Place): string {
  if (typeof place.tz === 'number')
    return new Date(ms + place.tz * 3_600_000).toISOString().slice(0, 10)
  return new Intl.DateTimeFormat('en-CA', { timeZone: place.tz }).format(ms)
}
