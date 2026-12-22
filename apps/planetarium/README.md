# Pixelore Planetarium

An 8-bit planetarium with a guided tour of the sky above you tonight, built with
`@pixelore/react`.

```bash
pnpm --filter @pixelore/planetarium dev   # http://localhost:3050
pnpm --filter @pixelore/planetarium test
```

## How it works

- **The tour is computed, not scripted.** `src/tour/plan.ts` finds tonight's sunset and
  sunrise for the chosen place, checks which planets, constellations and meteor showers are
  well placed, picks the best time for each, and drops faint sights when the Moon is bright.
  The words for each constellation live in `src/tour/sights.ts`.
- **Positions** come from [astronomy-engine](https://github.com/cosinekitty/astronomy).
  Rise and set times ignore hills and buildings.
- **The sky** is drawn pixel by pixel on a small canvas and scaled up
  (`src/sky/renderer.ts`). `src/sky/engine.ts` owns time, the camera and the draw loop, and
  React reads snapshots from it.
- **Star data** is real. See `src/data/README.md` for its source and licence.

Everything runs in the browser. The starting place is guessed from the time zone, and the
last one chosen is kept in `localStorage`.
