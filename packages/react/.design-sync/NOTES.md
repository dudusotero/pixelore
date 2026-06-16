# design-sync notes — @pixelore/react

Repo-specific gotchas for syncing this package to claude.ai/design. Read before re-syncing.

## Environment

- **Node**: repo pins `20` (`.nvmrc`, `engines.node >=20`). Installed via nvm: `node v20.20.2`.
  Prepend to PATH each shell: `export PATH="$HOME/.nvm/versions/node/v20.20.2/bin:$PATH"`.
- **Package manager**: pnpm@9.15.9 via corepack. Activate once: `corepack enable && corepack prepare pnpm@9.15.9 --activate`.
  Install with `COREPACK_ENABLE_STRICT=0 pnpm i --frozen-lockfile` from the **repo root** (workspace).
- Config home is `packages/react/` — run all design-sync commands from there.

## Tailwind v4 — CSS MUST be compiled before the converter

This is a **Tailwind v4** design system. The shipped stylesheet `src/styles/index.css` is *source*:
it contains `@import "tailwindcss"`, `@source "../components/**"`, `@theme`, and `@layer` rules that a
consumer's Tailwind build resolves. It is NOT directly usable as `cssEntry` — the design pane has no
Tailwind compiler, so component utility classes (`bg-po-primary`, `font-display`, `uppercase`, …) and
the `.po-*` component classes would be missing and everything would render unstyled.

**The fix (already wired):** `cfg.cssEntry` points at a *compiled* stylesheet at
`.design-sync/.cache/tw.compiled.css` (gitignored — regenerated each sync). It is compiled from the
committed input `.design-sync/tw.input.css`, which wraps `src/styles/index.css` and widens the
`@source` content scan to also cover the docs example pages and the authored previews (plus a
safelist of common layout/spacing utilities) so every class used in a preview is generated:

```sh
.ds-sync/node_modules/.bin/tailwindcss -i .design-sync/tw.input.css -o .design-sync/.cache/tw.compiled.css
```

(`@source` globs resolve relative to `tw.input.css`.) **Run this AFTER `cfg.buildCmd`, BEFORE every
`package-build.mjs`, and again after authoring/changing any preview** (so new utility classes land in
the bundle CSS before grading). Install the CLI alongside the other staging deps:
`(cd .ds-sync && npm i esbuild ts-morph @types/react @tailwindcss/cli@4.3.0)`.

Note: `preview-rebuild.mjs`/`package-capture.mjs` (used by fan-out subagents) do NOT recompile this
CSS — the safelist + docs scan cover the common vocabulary so parallel captures stay styled, and the
orchestrator recompiles + does a full rebuild + recapture after each wave for the authoritative grade.

## Fonts — remote, expected `[FONT_REMOTE]`

`src/styles/index.css` declares `@font-face` for **"Press Start 2P"** (display) and **"VT323"** (body),
loaded from `https://fonts.gstatic.com/...woff2`. These are self-contained remote URLs baked into the
compiled CSS — they load at runtime. `[FONT_REMOTE]` is informational; **no action**. No local font
files are shipped and none are needed.

## Bundle entry

ESM dist entry: `./dist/index.js` (built by tsup; `dist/` is committed-but-rebuildable). The
`"use client"` directive in the bundle triggers a harmless esbuild "module level directives" warning.

## Preview sources

Every component has a live docs page with canonical `<ComponentPreview>` examples — the primary
authoring source for `.design-sync/previews/<Name>.tsx`:

- `apps/docs/app/docs/components/<name>/page.tsx` — variants, sizes, states for each component.
- Some have `apps/docs/app/docs/components/<name>/_demos.tsx` (tooltip, checkbox, dialog) with
  interactive/composed demos.
- Components are styled with Tailwind utilities + `.po-*` classes; previews can use the same.

There is no per-component `.md`/`.mdx` doc, so `<Name>.prompt.md` is synthesized from the `.d.ts`
props + authored previews (`[DOCS_UNMAPPED]` is expected for all components — not an error).

## Component authoring learnings (folded from fan-out waves)

- **Thin `.d.ts` for native-prop spreaders.** The emitted `<Name>.d.ts` for Input, Textarea, Checkbox,
  Switch, RadioGroupItem lists ONLY the DS-specific props (`invalid`, `size`, …) — the components spread
  native HTML attributes (`placeholder`, `disabled`, `value`/`defaultValue`, `defaultChecked`, `type`,
  `htmlFor`, `onChange`, `aria-*`) but those are NOT in the extracted types. They work at runtime and are
  used in the repo's own docs examples. The conventions header tells the design agent these components
  accept standard native attributes so it doesn't treat the thin d.ts as the full contract.
- `Checkbox` accepts `checked="indeterminate"` (string union) for the mixed state.
- `HeartBar` `color` takes a theme token NAME (`danger`, `primary`, …), not a hex.
- `Skeleton` has no sizing props — size it with Tailwind `h-*`/`w-*` className or it collapses to 0 height.
- Vertical `Separator` (`orientation="vertical"`) needs a height on its flex parent (`h-8`) to be visible.
- `Badge` has no icon prop — icons are inline children.
- Capture sheets show a large dark region below each short cell — that's just the page bg (#0d0f1c), not a
  broken render. DS labels render in a muted fg color by design (looks low-contrast on the sheet strip).
- Overlay families (Dialog, Tooltip) use `cfg.overrides.<Name> = {cardMode:"single", viewport:"…"}` and
  their previews use `defaultOpen` so the portalled content renders inside the captured card. Tooltip also
  wraps in `<TooltipProvider delayDuration={0}>`.
- **Dialog static-render fix (important).** `DialogContent` uses Radix `asChild`, so the panel styling
  lands on a `motion/react` `motion.div` whose `initial` is `opacity:0` (animating to 1 via JS). In a
  static render (claude.ai/design) or headless capture, the entrance animation never completes, so the
  open dialog panel is invisible — only the `bg-black/70` overlay shows. Fixed by a rule in
  `.design-sync/tw.input.css` (→ compiled into the bundle CSS): `[role="dialog"][data-state="open"]
  { opacity: 1 !important; }`. This forces the open dialog to its resting opaque state — the correct
  static representation. It also means the entrance/exit fade won't play in real designs built with the DS
  (acceptable, even desirable, for a static design tool). Tooltip did NOT need this — it animates via CSS
  classes whose resting state is already opaque.
- `TabsContent` ships with NO default text color (`mt-4 font-body text-base`), so panel text is dark-on-dark
  on the `#0d0f1c` canvas — previews add `className="text-po-fg"`. (Optional DS fix: bake `text-po-fg`
  into TabsContent's base classes.) `disabled` on `TabsTrigger` works (Radix passthrough) despite not being
  in the generated d.ts — same thin-d.ts caveat as the form components.

## Re-sync risks (watch-list for the next run)

- **CSS compile step is manual.** If a future sync forgets to recompile `tw.compiled.css` after the
  components change, new/changed utility classes won't be in the bundle CSS and those components render
  partially unstyled. Always recompile (command above) after `buildCmd`. The cache file is gitignored,
  so a fresh clone has NO compiled CSS until this runs — it is a required build step, not optional.
- **Tailwind v4 version pin.** Compiled with `@tailwindcss/cli@4.3.0` to match the repo's
  `tailwindcss@^4.3.0`. A major Tailwind bump could change emitted class output — re-verify renders.
- **Dialog opacity override is coupled to the DS's motion implementation.** The
  `[role="dialog"][data-state="open"] { opacity:1 !important }` rule in `tw.input.css` exists ONLY because
  `DialogContent` wraps its panel in a `motion.div` with `initial:opacity:0`. If the DS ever changes that
  (e.g. drops the entrance animation, or switches to CSS-class animation like Tooltip), the rule becomes a
  harmless no-op but should be re-evaluated. If a future Dialog render is blank again, check whether the
  motion markup or the `role`/`data-state` attributes changed.
- **Remote fonts.** Previews depend on `fonts.gstatic.com` being reachable at render time. If Google
  Fonts is blocked, the pixel fonts fall back to monospace and every card looks wrong.
- **Authored previews are tied to the docs examples.** They were ported from `apps/docs` at sync time;
  if the docs examples drift from the shipped API, re-validate ported props against the current `.d.ts`.
