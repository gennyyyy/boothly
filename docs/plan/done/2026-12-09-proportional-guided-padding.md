# Proportional guided padding (6% of canvas width)

> Bounded follow-up to `docs/plan/done/2026-12-09-universal-guided-padding.md`. Confirmed with user 2026-12-09: "same look" means padding scales with canvas width, not a fixed 36 px. No ADR needed; parameter change inside the guided designer.

**Goal:** Every guided layout's padding is 6% of its format's canvas width (36 on the 600-wide strip, 72 on the 1200-wide postcard and square), so all formats read with the same margin.

## Files

1. `src/features/designer/guided/config.ts`
   - Replace the scalar `GUIDED_PADDING` with a per-format value derived from the formats table (do not duplicate widths):
     ```ts
     /** Padding is proportional to canvas width so every format reads the same: 36 px on the strip. */
     export const GUIDED_PADDING_RATIO = LAYOUT_PRESETS.vertical.padding / 600
     export const GUIDED_PADDING = Object.fromEntries(
       GUIDED_FORMATS.map((format) => [format.id, Math.round(format.width * GUIDED_PADDING_RATIO)]),
     ) as Record<GuidedFormat, number>
     ```
   - `guidedLayout(layout, format)` takes the format and sets `padding: GUIDED_PADDING[format]` after `cloneLayout`.
   - Apply per entry: `strip-4`/`strip-1` → `'strip'`; `postcard-4`/`postcard-6` → `'postcard'`; `square-4`/`square-1` → `'square'`; `strip-5` literal → `padding: GUIDED_PADDING.strip`.
   - Leave `buildDesign.ts` untouched (its title-band `Math.max(padding, band)` stays).
2. `src/features/designer/guided/config.test.ts`
   - Replace the previous `every guided layout shares the universal strip padding` test with `guided padding is proportional to the format width`:
     - `equal(GUIDED_PADDING.strip, LAYOUT_PRESETS.vertical.padding)` (36)
     - `equal(GUIDED_PADDING.postcard, 72)` and `equal(GUIDED_PADDING.square, 72)` (concrete values, not the same formula)
     - for every `GUIDED_LAYOUTS` entry: `equal(option.layout.padding, GUIDED_PADDING[option.format])` with the id in the message.
   - Existing assertions stay valid: `strip-4` still deep-equals `LAYOUT_PRESETS.vertical`, and the `strip-5` literal still expects `padding: 36`.

## Constraints

- Only these two files change. Do not touch `src/lib/layouts.ts`, `buildDesign.ts`, starter templates, docs, or other agents' uncommitted work.
- No new dependencies; no commits.

## Verification

Run and report verbatim:
- `npm test` → all pass
- `npm run build` → green
- `npm run lint` → clean
- `npm run check:brand` → `brand check: OK`
