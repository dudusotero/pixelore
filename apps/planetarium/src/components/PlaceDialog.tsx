import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from '@pixelore/react'
import { useState, type FormEvent } from 'react'
import { isoDate, PLACES, type Place } from '../places'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  place: Place
  ms: number
  onSave: (place: Place, date: string) => void
}

const CUSTOM = 'custom'

export function PlaceDialog({ open, onOpenChange, ...form }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Where and when</DialogTitle>
          <DialogDescription>
            The sky depends on both. Any date from 1900 to 2100 works.
          </DialogDescription>
        </DialogHeader>
        <PlaceForm {...form} />
      </DialogContent>
    </Dialog>
  )
}

function PlaceForm({ place, ms, onSave }: Omit<Props, 'open' | 'onOpenChange'>) {
  const listed = PLACES.some((p) => p.name === place.name)
  const [choice, setChoice] = useState(listed ? place.name : CUSTOM)
  const [lat, setLat] = useState(String(place.lat))
  const [lon, setLon] = useState(String(place.lon))
  const [date, setDate] = useState(isoDate(ms, place))
  const [error, setError] = useState('')
  const [locating, setLocating] = useState(false)
  // Browsers refuse location inside most embedded frames, so don't offer it there.
  const canLocate = 'geolocation' in navigator && window.self === window.top

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const year = Number(date.slice(0, 4))
    if (!date || year < 1900 || year > 2100) return setError('Choose a date from 1900 to 2100.')
    if (choice !== CUSTOM) return onSave(PLACES.find((p) => p.name === choice)!, date)
    const [la, lo] = [Number(lat), Number(lon)]
    if (!lat.trim() || !(Math.abs(la) <= 89))
      return setError('Latitude must be between -89 and 89.')
    if (!lon.trim() || !(Math.abs(lo) <= 180))
      return setError('Longitude must be between -180 and 180.')
    onSave(
      {
        name: `${Math.abs(la).toFixed(1)}°${la < 0 ? 'S' : 'N'} ${Math.abs(lo).toFixed(1)}°${lo < 0 ? 'W' : 'E'}`,
        lat: la,
        lon: lo,
        tz: Math.round(lo / 15),
      },
      date,
    )
  }

  const locate = () => {
    setLocating(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        onSave(
          {
            name: 'Your location',
            lat: Number(coords.latitude.toFixed(2)),
            lon: Number(coords.longitude.toFixed(2)),
            tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
          },
          date,
        ),
      () => {
        setLocating(false)
        setError('Your browser did not share a location. Choose a city instead.')
      },
      { timeout: 10_000 },
    )
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-2">
        <Label htmlFor="place">City</Label>
        <select
          id="place"
          value={choice}
          onChange={(e) => setChoice(e.target.value)}
          className="bg-po-bg text-po-fg border-po-border h-12 w-full border-2 px-3 text-xl"
        >
          <option value={CUSTOM}>Somewhere else (coordinates)</option>
          {PLACES.map((p) => (
            <option key={p.name}>{p.name}</option>
          ))}
        </select>
      </div>
      {choice === CUSTOM && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="lat">Latitude</Label>
              <Input
                id="lat"
                inputMode="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
              />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <Label htmlFor="lon">Longitude</Label>
              <Input
                id="lon"
                inputMode="text"
                value={lon}
                onChange={(e) => setLon(e.target.value)}
              />
            </div>
          </div>
          <p className="text-po-fg-muted m-0 leading-tight">
            South and west are negative. Times will be approximate local time, without daylight
            saving.
          </p>
        </>
      )}
      <div className="flex flex-col gap-2">
        <Label htmlFor="date">Evening of</Label>
        <Input
          id="date"
          type="date"
          min="1900-01-01"
          max="2100-12-31"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="text-po-accent m-0 leading-tight">
          {error}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit">Show this sky</Button>
        {canLocate && (
          <Button variant="outline" onClick={locate} loading={locating}>
            Use my location
          </Button>
        )}
      </div>
    </form>
  )
}
