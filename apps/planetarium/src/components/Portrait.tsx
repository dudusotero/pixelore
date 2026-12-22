import { useEffect, useRef } from 'react'
import type { Place } from '../places'
import type { BodyName } from '../sky/astro'
import { drawPortrait, PORTRAIT } from '../sky/sprites'

const CAPTION: Partial<Record<BodyName, string>> = {
  Moon: 'Tonight’s Moon, the way up you will see it',
  Jupiter: 'Jupiter and its four big moons, where they are tonight. Spacing squeezed to fit',
}

interface Props {
  body: BodyName
  ms: number
  place: Place
}

export function Portrait({ body, ms, place }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  // One sprite every ten minutes is plenty while the night plays.
  const slot = Math.round(ms / 600_000) * 600_000

  useEffect(() => {
    const ctx = ref.current!.getContext('2d')!
    const image = ctx.createImageData(PORTRAIT.w, PORTRAIT.h)
    const pixels = new Uint32Array(image.data.buffer)
    drawPortrait(
      (x, y, color) => {
        const [px, py] = [Math.round(x), Math.round(y)]
        if (px >= 0 && py >= 0 && px < PORTRAIT.w && py < PORTRAIT.h)
          pixels[py * PORTRAIT.w + px] = color
      },
      body,
      slot,
      place,
    )
    ctx.putImageData(image, 0, 0)
  }, [body, slot, place])

  const caption = CAPTION[body] ?? `${body} through a telescope`
  return (
    <figure className="m-0">
      <canvas
        ref={ref}
        width={PORTRAIT.w}
        height={PORTRAIT.h}
        role="img"
        aria-label={caption}
        data-pixelore-pixelated="true"
        className="block w-full border-2 border-black bg-[#05060f]"
        style={{ imageRendering: 'pixelated' }}
      />
      <figcaption className="text-po-fg-muted mt-1 text-base leading-tight">{caption}</figcaption>
    </figure>
  )
}
