# Guided format set: remove Square, add 5×7, 6×8, Story, Feed

> Confirmed with user 2026-12-09 ("All four additions"). Research: `docs/research/2026-12-09-format-and-template-candidates.md`. Scope is the guided designer only: the `Scrapbook Square` starter template and the Square canvas preset in the advanced editor stay. No ADR: one data-level change inside the guided config, fully reversed by editing one file.

**Goal:** `GUIDED_FORMATS` is Strip 600×1800, Postcard 1200×1800, 5×7 1500×2100, 6×8 1800×2400, Story 1080×1920, Feed 1080×1350, with 13 layouts and defaults for each format.

## Files

1. `src/features/designer/guided/config.ts`
   - `GuidedFormat` → `'strip' | 'postcard' | '5x7' | '6x8' | 'story' | 'feed'` (drop `'square'`).
   - `GuidedLayoutId` → drop `'square-4' | 'square-1'`; add `'5x7-1' | '5x7-4' | '6x8-4' | '6x8-6' | 'story-3' | 'story-1' | 'feed-4' | 'feed-1'`.
   - `GUIDED_FORMATS` (keep table order, drop Square):
     ```ts
     { id: 'strip', label: 'Strip', width: 600, height: 1800 },
     { id: 'postcard', label: 'Postcard', width: 1200, height: 1800 },
     { id: '5x7', label: '5×7', width: 1500, height: 2100 },
     { id: '6x8', label: '6×8', width: 1800, height: 2400 },
     { id: 'story', label: 'Story', width: 1080, height: 1920 },
     { id: 'feed', label: 'Feed', width: 1080, height: 1350 },
     ```
   - `GUIDED_LAYOUTS`: remove the two square entries; keep strip/postcard entries as they are; add exactly:
     ```ts
     '5x7-1': { format: '5x7', label: '1 photo · Portrait', photoCount: 1, layout: guidedLayout({ ...LAYOUT_PRESETS.custom, columns: 1, rows: 1, gap: 0, slotAspectRatio: 5 / 7 }, '5x7') },
     '5x7-4': { format: '5x7', label: '4 photos · Grid', photoCount: 4, layout: guidedLayout(LAYOUT_PRESETS['grid-2x2'], '5x7') },
     '6x8-4': { format: '6x8', label: '4 photos · Grid', photoCount: 4, layout: guidedLayout(LAYOUT_PRESETS['grid-2x2'], '6x8') },
     '6x8-6': { format: '6x8', label: '6 photos · Grid', photoCount: 6, layout: guidedLayout(LAYOUT_PRESETS['grid-2x3'], '6x8') },
     'story-3': { format: 'story', label: '3 photos · Vertical', photoCount: 3, layout: guidedLayout({ ...LAYOUT_PRESETS.custom, columns: 1, rows: 3, gap: 10, slotAspectRatio: 4 / 3 }, 'story') },
     'story-1': { format: 'story', label: '1 photo · Full', photoCount: 1, layout: guidedLayout({ ...LAYOUT_PRESETS.custom, columns: 1, rows: 1, gap: 0, slotAspectRatio: 9 / 16 }, 'story') },
     'feed-4': { format: 'feed', label: '4 photos · Grid', photoCount: 4, layout: guidedLayout(LAYOUT_PRESETS['grid-2x2'], 'feed') },
     'feed-1': { format: 'feed', label: '1 photo · Polaroid', photoCount: 1, layout: guidedLayout(LAYOUT_PRESETS.polaroid, 'feed') },
     ```
   - `DEFAULT_LAYOUTS` → `{ strip: 'strip-4', postcard: 'postcard-4', '5x7': '5x7-1', '6x8': '6x8-4', story: 'story-3', feed: 'feed-4' }`.
2. `src/features/designer/guided/buildDesign.ts`
   - Its private `DEFAULT_LAYOUTS` copy gets the same six entries.
3. `src/features/designer/guided/config.test.ts`
   - Format-table test: rename to `format table carries the six canvas sizes`; expected array is the six entries above in order.
   - Reducer test (line ~45): the `square` case becomes `feed` (`format: 'feed'`, `layout: 'feed-4'`); the following strip step starts from that object.
   - Line ~215 action list: `{ type: 'format', format: 'story' }`.
   - Reset test (line ~249): `format: 'feed'`, `layout: 'feed-1'`.
   - Defaults record (line ~270): six entries matching `DEFAULT_LAYOUTS`.
   - Layout count: `equal(Object.keys(GUIDED_LAYOUTS).length, 13)`.
   - Padding test: drop the square line; assert `GUIDED_PADDING['5x7'] === 90`, `GUIDED_PADDING['6x8'] === 108`, `GUIDED_PADDING.story === 65`, `GUIDED_PADDING.feed === 65` (6% of width, rounded).
   - Leave every other test untouched; `strip-4`/`strip-5` deep-equals and clone-identity tests must keep passing.

## Constraints

- Do not touch `starterTemplates.ts` (Scrapbook Square stays), `canvasPresets.ts` (advanced-editor Square preset stays), `src/lib/layouts.ts`, docs, or other agents' uncommitted work.
- No new dependencies; no commits.

## Verification

Run and report verbatim:
- `npm test` → all pass (254 baseline, count may shift only by the updated assertions)
- `npm run build` → green
- `npm run lint` → clean
- `npm run check:brand` → `brand check: OK`
