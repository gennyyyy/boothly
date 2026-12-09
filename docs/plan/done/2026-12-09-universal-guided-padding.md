# Universal padding across guided-designer formats

> Bounded change. Confirmed with user 2026-12-09. Arch sign-off: the universal value is the strip's 36 px (`LAYOUT_PRESETS.vertical.padding`); scope is the guided designer only. No change to global `LAYOUT_PRESETS`, booth, starter templates, or saved user templates.

**Goal:** Every `GUIDED_LAYOUTS` entry (strip, postcard, square; grid and polaroid) carries the same padding, 36, so all formats render with the strip's margin.

## Files

1. `src/features/designer/guided/config.ts`
   - After `cloneLayout`, add:
     ```ts
     /** Universal padding for every guided format: the strip preset's inset. */
     export const GUIDED_PADDING = LAYOUT_PRESETS.vertical.padding
     const guidedLayout = (layout: LayoutConfig): LayoutConfig => ({
       ...cloneLayout(layout),
       padding: GUIDED_PADDING,
     })
     ```
   - Use `guidedLayout(...)` for every cloned entry: `strip-4` (vertical), `strip-1` (polaroid), `postcard-4` (grid-2x2), `postcard-6` (grid-2x3), `square-4` (grid-2x2), `square-1` (polaroid).
   - `strip-5`: keep the literal custom layout but set `padding: GUIDED_PADDING`.
   - Leave `buildDesign.ts` untouched: its `layout.padding = Math.max(layout.padding, band)` title-band reservation must still apply.
2. `src/features/designer/guided/config.test.ts`
   - Add one test: `every guided layout shares the universal strip padding`
     - `equal(GUIDED_PADDING, LAYOUT_PRESETS.vertical.padding)`
     - for every `GUIDED_LAYOUTS` entry: `equal(option.layout.padding, GUIDED_PADDING)` with the id in the message.
   - Existing assertions stay valid: `strip-4` still deep-equals `LAYOUT_PRESETS.vertical`, and the `strip-5` literal already has `padding: 36`.

## Constraints

- Only these two files change. Do not touch `src/lib/layouts.ts`, `buildDesign.ts`, starter templates, or other agents' uncommitted work.
- No new dependencies; no commits.

## Verification

Run and report verbatim:
- `npm test` → all pass (238 baseline + 1 new)
- `npm run build` → green
- `npm run lint` → clean
- `npm run check:brand` → `brand check: OK`
