# Ambient background — floating Lovelle motifs

Confirmed with user 2026-12-10: scope **all pages**, motion **gentle float**.

## Delight thesis

The strip's sweet-shop world keeps drifting quietly behind every page: hearts with the logo's aperture, sparkles, confetti, a mini camera, a polaroid and a film strip — the exact vocabulary `hero-bg.svg` and `favicon.svg` already speak. Ambient only: it never blocks, covers, or animates anything the user must read; it costs nothing but a handful of transforms.

## What

One ambient layer rendered once in `AppShell`, behind all content on every page.

## How

1. **`src/components/AmbientDecor.tsx`** (new)
   - Root: `<div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none">` with ≤7 absolutely-positioned inline SVGs placed by percentage, spread across the viewport (corners + edges; keep the vertical middle clear-ish where copy reads).
   - Fills use theme tokens, not literals: `var(--color-primary)`, `var(--color-accent)`, `var(--color-surface)`. Dark mode flips for free; overall layer opacity may need a `dark:` trim like the hero does.
   - Motifs (reuse these exact geometries — do not invent new ones):
     - Heart: `M0 16.5c-3.3-3.8-11-8.4-11-14.3 0-5.6 5.9-7.1 11-1.4 5.1-5.7 11-4.2 11 1.4 0 5.9-7.7 10.5-11 14.3Z` (from hero-bg "hearts-and-sparkles").
     - Soft sparkle: `M0 9c-1.8-2.1-6-4.6-6-7.8 0-3.1 3.2-3.9 6-.8 2.8-3.1 6-2.3 6 .8 0 3.2-4.2 5.7-6 7.8Z`.
     - Diamond sparkle: `M0 0c.7 2.9 2.2 4.5 5.1 5.2-2.9.7-4.4 2.3-5.1 5.2-.7-2.9-2.2-4.5-5.1-5.2 2.9-.7 4.4-2.3 5.1-5.2Z`.
     - Mini camera: hero-bg camera simplified — rounded rect body (`--color-primary`), white lens ring (`--color-surface`), favicon heart aperture `M28.9 27.4c1.043-1.022 2.1-2.247 2.1-3.85A3.85 3.85 0 0 0 27.15 19.7c-1.232 0-2.1.35-3.15 1.4-1.05-1.05-1.918-1.4-3.15-1.4A3.85 3.85 0 0 0 17 23.55c0 1.61 1.05 2.835 2.1 3.85l4.9 4.9Z` in `--color-accent`, small ink dot eyes optional.
     - Mini polaroid: `--color-surface` rect + inner `--color-primary` window + tiny accent heart.
     - Mini film strip: `--color-primary` band with two `--color-surface` sprocket rects.
     - Confetti: two or three small `--color-primary` circles at differing opacity.
   - Suggested spread: big pink heart top-right, diamond sparkle top-left, mini camera right-mid, confetti pair left-mid, tilted mini polaroid bottom-left, film strip bottom-right, soft sparkle bottom-center.
2. **`src/index.css`**
   - Two keyframes, transform-only:
     - `@keyframes ambient-drift { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }`
     - `@keyframes ambient-drift-tilt { 0%,100% { transform: translateY(0) rotate(-6deg) } 50% { transform: translateY(-8px) rotate(2deg) } }`
   - Classes `.ambient-drift` / `.ambient-drift-tilt` (`animation: … 9s ease-in-out infinite`); per-shape duration (8–14s) and negative delay via inline style so phases differ from load.
   - Reduced motion needs no new rule: the existing global kill (0.01ms, iteration 1) freezes the layer.
3. **`src/App.tsx`** (AppShell)
   - Render `<AmbientDecor />` as the first child of the root div.
   - **Remove `bg-page` from the root div** (`flex min-h-svh flex-col bg-page text-ink` → drop the bg class): `html`/`body` already carry `--color-page` in `index.css`, and a negative-z fixed child would paint under the root div's background otherwise.

## Guardrails (from the craft floor)

- No new dependency, no asset download; ≤7 shapes; transform-only animation; no `will-change`.
- Decorations sit behind cards and text; contrast of real text is untouched.
- `aria-hidden`, `pointer-events-none`, `select-none`; no scroll interplay, no parallax.
- Do not touch `hero-bg.svg` or anything inside the hero card.

## Done when

- `npm run lint`, `npm test`, `npm run build` pass.
- Detector on `/#/`, `/#/booth`, `/#/designer`, `/#/designer/advanced` at 1280×800 and 390×844 reports nothing new (only the standing Inter warning).
- Layer present on every page, under cards, floating; dark mode reads quiet.
