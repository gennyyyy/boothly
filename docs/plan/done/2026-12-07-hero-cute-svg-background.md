# Plan: cute SVG background for the home hero

**Status:** done 2026-12-07 — implemented by `frontend` agent, verified by architect.

## Confirmed brief

- **What:** hand-drawn pastel SVG illustration as a full-bleed decorative background of the home hero (`HomePage.tsx`, `TemplateLibrary` stays below).
- **Asset:** `public/hero-bg.svg`, viewBox ~1200×520, flat vector, brand palette only: `#fff4f7`, `#ffe6ee`, `#f7bfd2`, `#c81e4a` (small accents), ink `#3f2630` sparingly. Motifs: curved film strip / polaroid frames, one smiling camera character, hearts, 4-point sparkles, confetti dots. No text in the SVG.
- **Composition:** full-bleed, but calm behind the copy — sparse sparkles/dots on the left 55%, the scene (camera, film strip, hearts) concentrated toward the right and edges. Nothing high-contrast behind the headline area; text colors from the existing tokens must stay AA in light and dark.
- **Integration:** hero section becomes `relative overflow-hidden`; SVG as an absolutely positioned decorative layer (`aria-hidden`, `pointer-events-none`) behind content with content stacked above; keep the existing rounded border, radius, spacing, copy and CTAs unchanged. Dark theme: reduce illustration opacity / adjust treatment so the dark ink and soft-pink accents stay readable (token-based, no hard-coded dark hex in JSX beyond the SVG palette).
- **Out of scope:** any other page/section, new dependencies, raster/AI assets, copy changes, other agents' in-flight edits (do not revert/stash anything).
- **Done when:** hero renders the illustration at desktop/tablet/phone widths without breaking readability; `npm test`, `npm run lint`, `npm run build` pass; SVG is valid and referenced once.

## Dispatch

- Agent: `frontend`
- Acceptance check: run `npm test`, `npm run lint`, `npm run build`; report actual output. If a browser/screenshot tool is available, capture desktop + phone hero screenshots and confirm contrast; otherwise say so.

## Verification (architect, 2026-12-07)

- `npm test` → 175 pass, 0 fail; `npm run lint` → exit 0; `npm run build` → exit 0.
- `public/hero-bg.svg` valid XML, `viewBox 0 0 1200 520`, 22,996 bytes, no `<script>`, `<image>`, `xlink:href` or data URIs.
- `HomePage.tsx` diff reviewed: only `relative overflow-hidden` on the hero, the decorative `aria-hidden` image layer, and `relative` on the content wrapper. Copy, CTAs, border/radius unchanged.
- Agent's browser check (headless Chrome, build preview): desktop/tablet/phone light+dark screenshots; measured text contrast 4.78:1+ light, 4.6:1+ dark over rendered pixels; no motif under copy on phone.
