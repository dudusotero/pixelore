# pixelore — how to build with this design system

pixelore (`@pixelore/react`) is an **8-bit / pixel-art** React kit: a fixed dark palette, two
pixel fonts, hard square corners (no rounded), and chunky drop-shadow "bevels". It is built on
Tailwind v4 + Radix primitives. Build with the real components below; style your own layout with
the `po-*` token utilities — do not invent a different visual language.

## Setup & wrapping
- **Dark by default.** The kit is designed for a dark canvas (`--po-color-bg` = `#0d0f1c`). Put
  page content on `bg-po-bg` (or `bg-po-bg-elevated` / `bg-po-surface` for raised panels) and use
  `text-po-fg` for body text. The stylesheet already sets `color-scheme: dark`.
- **Tooltip needs a provider.** Wrap any `Tooltip` (one per app is fine) in `<TooltipProvider>`:
  `<TooltipProvider><Tooltip>…</Tooltip></TooltipProvider>`. Without it the tooltip won't open.
- **No other app-level provider is required.** `Dialog`, `Tabs`, `RadioGroup`, `Avatar`, etc. are
  self-contained Radix compounds — just compose their parts (e.g. `Dialog` → `DialogTrigger` +
  `DialogContent` → `DialogHeader`/`DialogTitle`/`DialogDescription` + body + `DialogFooter`).
- **Compounds use flat exports**, not dotted: `<CardHeader>` not `<Card.Header>`; `<TabsTrigger>`,
  `<DialogContent>`, `<AlertTitle>`, `<RadioGroupItem>`, etc.

## The styling idiom — utility classes from the pixelore Tailwind preset
Style your own markup with these real utilities (all defined in the bound stylesheet). Apply colors
as `bg-*`, `text-*`, or `border-*`:

| Family | Real names |
|---|---|
| Surfaces | `po-bg`, `po-bg-elevated`, `po-surface`, `po-border` |
| Text | `po-fg`, `po-fg-muted` |
| Brand | `po-primary` (+`-fg`,`-strong`), `po-secondary` (+`-fg`,`-strong`), `po-accent` (+`-fg`) |
| Semantic | `po-success`, `po-warning`, `po-danger` (each + `-fg`) |
| Fonts | `font-display` (Press Start 2P — headings/labels), `font-body` (VT323 — prose), `font-mono` |
| Pixel shadow | `shadow-pixel`, `shadow-pixel-sm`, `shadow-pixel-lg` |
| Corners | `rounded-none` (the look — never use rounded corners) |
| Component classes | `.po-bevel` (raised NES bevel), `.po-bevel-pressed`, `.po-pixel-border`, `.po-scanlines` (CRT overlay) |

e.g. `bg-po-primary text-po-primary-fg`, `border-2 border-black`, `text-po-accent`,
`font-display uppercase tracking-wider`. Standard Tailwind layout/spacing utilities
(`flex`, `grid`, `gap-*`, `p-*`, `max-w-*`) work too. Tokens are also raw CSS vars
(`var(--po-color-primary)`, `var(--po-shadow-pixel-lg)`, `var(--po-pixel)`) for hand-written CSS.

## API note — thin types on native-prop components
The form components (`Input`, `Textarea`, `Checkbox`, `Switch`, `RadioGroupItem`) list only their
DS-specific props (e.g. `invalid`, `size`) in their `.d.ts`, but they spread **native HTML
attributes** — `placeholder`, `disabled`, `value`/`defaultValue`, `defaultChecked`, `type`,
`onChange`, `aria-*`, `htmlFor` (Label) all work. `Checkbox` also accepts `checked="indeterminate"`.

## Where the truth lives
- Stylesheet: `_ds/<folder>/styles.css` → `fonts.css` (pixel fonts) + `_ds_bundle.css` (tokens +
  utilities). Read it before styling.
- Per component: `components/<group>/<Name>/<Name>.prompt.md` (usage + examples) and `<Name>.d.ts`
  (props). Groups: Actions, Forms, Data Display, Feedback, Overlays, Navigation.

## One idiomatic example
```tsx
<TooltipProvider>
  <Card className="w-full max-w-sm">
    <CardHeader>
      <CardTitle>Hero stats</CardTitle>
      <CardDescription>Updated each turn.</CardDescription>
    </CardHeader>
    <CardContent className="font-body text-po-fg">Lv 12 · HP 38 / 50</CardContent>
    <CardFooter className="flex gap-2">
      <Button variant="primary" size="sm">Save</Button>
      <Badge variant="accent">NEW</Badge>
    </CardFooter>
  </Card>
</TooltipProvider>
```
