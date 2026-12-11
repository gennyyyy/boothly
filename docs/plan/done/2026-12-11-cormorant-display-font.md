# Cormorant Garamond Italic Display Font

**Status:** brief confirmed by user, 2026-12-11
**Agent:** frontend

## Brief

Swap the app's display face from Fredoka to Cormorant Garamond **italic** — headings,
page titles, and the logo lockup. Body, inputs, and buttons stay Inter.

**Out of scope:** strip design font picker (`src/lib/fonts.ts` `GOOGLE_FONTS`), starter
templates, `src/config/brand.ts`, colors, spacing.

## Changes

### 1. `index.html`

- Blocking (chrome) stylesheet: replace `Fredoka:wght@300..700` with
  `Cormorant+Garamond:ital,wght@0,400..700;1,400..700` (keep `Inter:wght@300..800`).
  Weights 400–700 normal + italic cover headings (preflight inherits 400) and the
  `font-semibold` logo (600).
- Fredoka is still a strip-designer font (`GOOGLE_FONTS`), so it must keep loading:
  move `Fredoka:wght@300..700` into the deferred canvas stylesheet link **and** its
  `<noscript>` copy.
- Update the comment: chrome faces = Cormorant Garamond + Inter; canvas faces = the
  deferred set (now including Fredoka).

### 2. `src/index.css`

- `--font-display: "Cormorant Garamond", "Playfair Display", serif;`
- Add `font-style: italic;` to the existing `h1, h2` rule.
- Add `.font-display { font-style: italic; }` (unlayered) so elements using the Tailwind
  `font-display` utility — logo, page headings — are italic too.

No other files.

## Acceptance

- `npm run build`, `npm test`, `npm run lint` all pass.
- Built CSS contains `Cormorant Garamond` and the italic display rule
  (e.g. grep `dist/assets/*.css`).
- Spot check on dev server: all headings + "Lovelle" logo render Cormorant Garamond
  italic in light and dark themes; body/controls remain Inter; designer font picker
  unchanged.
