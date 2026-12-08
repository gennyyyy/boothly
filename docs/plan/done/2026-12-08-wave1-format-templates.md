# Wave 1 — six format templates + print-safety fixes

> **Confirmed with user 2026-12-08:** Wave 1 only (six format templates) + both print fixes, with the dye-sub action opt-in.
> **Status:** ready to build. Blocked-by note in §0.

**Goal:** Add six authored templates that cover the formats the browser-booth class skips, and make printing honest: trim-safe default padding plus an explicit dye-sub 2-up sheet.

**Spec:** `docs/research/2026-12-08-more-strip-templates/00-synthesis.md` (§Format plays F1–F6, decisions D1–D2). Research recipes per template are in `01-competitor-template-catalogs.md` (C1–C8) and `03-layout-and-print-standards.md` (§5).

## 0. Worktree coordination (read first)

Another agent's plan `docs/plan/2026-12-08-template-metadata-and-packs.md` is **mid-flight and uncommitted** on the same files (`starterTemplates.ts`, `starterTemplates.test.ts`, `layouts.ts`). Rules for this task:

- **Append only.** Never rewrite, reorder, or remove an existing starter; `STARTER_TEMPLATES[0]` stays `starter-minimal`.
- Re-read `starterTemplates.ts` immediately before editing. If its `starter()` signature/metadata shape differs from this plan, follow the file, not the plan.
- If a test pins an exact starter count or pack-id set, extend the expectation to the full set present; never delete another package's assertions.
- If the file changes underneath you (unexpected starters or metadata appear), stop and report — do not fight the writer.

## 1. Confirmed brief

- **What:** six new predefined templates (Twin Strip, Five Up, Contact Sheet, Wide 4×6, Story 9:16, Four Cut); `LAYOUT_PRESETS.vertical`/`horizontal` padding 16 → 36; an opt-in "dye-sub 2-up" print download.
- **How:** data-only templates using existing primitives; one small export-path option; no new dependencies; no schema change.
- **Done when:** `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass; the library renders 6 new cards with no decor overlapping a slot; the dye-sub print produces two exact 600×1800 halves on 1200×1800.
- **Out of scope:** occasion packs, cultural-calendar packs, template browsing/search UI, `slotPattern`, per-side padding, non-Latin fonts, rotating slots, `dateStamp` formats.

## 2. Templates (append after the current last starter)

Shared: `pack: { id: 'formats', name: 'Formats', order: 3 }`, `createdAt` reused, `thumbnail: null`, footer `BRAND_TOKEN`, decor `zIndex: DECOR_Z`. Titles are decor relative to the first slot's top (the existing `decorate(slotTop)` helper); author the rest as absolute.

| # | id / name | Canvas · layout | Photos | Background | Frame | Decor | Tags / filter |
|---|---|---|---|---|---|---|---|
| F1 | `starter-twin-strip` **Twin Strip** | 1200×1800 · `custom` 2×4, gap 44, pad 60, AR 1.4 | 8 | solid `#FFFFFF` | none | 1px `#9CA3AF` vertical `line` at x=599 spanning the slot column; "CUT" Inter 14 `#9CA3AF` at both ends of the line; dateStamp on | `format:cut-sheet`, `format:strip-2x6`, `audience:couples` / `none` |
| F2 | `starter-five-up` **Five Up** | 600×1800 · `vertical` 1×5, gap 10, pad 36, AR 16/9 | 5 | gradient 180° `#F6E7D8` → `#EBC9B4` | solid `#7C4A32` w3 | "five of us" Caveat 46 `#5B3A29` above the first slot; one 180×2 `line` `#7C4A32` under the title | `format:strip-2x6`, `trend:analog`, `palette:warm` / `'warm'` |
| F3 | `starter-contact-sheet` **Contact Sheet** | 1200×1800 · `custom` 2×4, gap 16, pad 56, AR 1.5 | 8 | solid `#F2EDE4` | none | "ROLL 36 · 400" Bebas Neue 30, ls 6, `#1C1C1C` above the first slot; "12A · 13 · 14 · 15" Inter 12 `#6B6B6B` under the title | `format:contact-sheet`, `trend:analog`, `palette:warm` / `'warm'` |
| F4 | `starter-wide-room` **Wide Room** | 1800×1200 · `custom` 3×1, gap 24, pad 72, AR 0.8 | 3 | solid `#EDE7DD` | none | "THE EVENING" Inter 30 w600 ls12 `#2B2B2B` above the first slot; 220×2 `line` `#8A6D3B` beneath; dateStamp on | `format:postcard-4x6-landscape`, `trend:editorial`, `palette:neutral` / `'warm'` |
| F5 | `starter-story` **Story** | 1080×1920 · `vertical` 1×2, gap 14, pad 72, AR 1.5 | 2 | gradient 200° `#FFF1E6` → `#FFE4E6` | none | "@YOURBOOTH" Poppins 30 ls6 `#57534E` above the first slot; dateStamp on | `format:story-9x16`, `trend:social`, `palette:pastel` / `'none'` |
| F6 | `starter-four-cut` **Four Cut** | 600×1800 · `vertical` 1×4, gap 8, pad 110, AR 1 | 4 | solid `#FFFFFF` | none; slot border `#E5E5E5` 1px | "FOUR CUT" Inter 18 ls8 `#111827` above the first slot | `format:strip-2x6`, `trend:korean-4cut`, `palette:clean` / `'none'` |

**Photo-count override required.** `starter()` derives its count from `suggestedPhotoCount(layout)`, which returns 4 for any `vertical` layout — wrong for F2 (5) and F5 (2). Add an optional `photoCount?: number` to `StarterSpec`, defaulting to `suggestedPhotoCount(spec.layout)`, and pass it to `syncSlots`. Do not store the count on `Template` (ADR-0006: geometry is the truth).

**Slot geometry is the acceptance check**, not the table: after `syncSlots`, every slot must fit inside the canvas, decor must not intersect a slot, and F1/F6 strips must read as edge-aligned 2×6 products. Verify visually (§5).

## 3. Print fix D1 — trim-safe preset padding

`src/lib/layouts.ts`: `LAYOUT_PRESETS.vertical.padding` and `.horizontal.padding` 16 → 36. Leave grid/polaroid/custom presets alone (their art is not a cut product). No other file.

Rationale: 3 mm at 300 DPI ≈ 36 px is the minimum text/logo inset inside printer trim; 16 px is inside the trim zone (research §2).

## 4. Print fix D2 — opt-in dye-sub 2-up

`src/lib/export.ts`:

```ts
export type SheetImposition = 'home' | 'dye-sub'
export function printSheetLayout(
  designWidth: number,
  designHeight: number,
  imposition: SheetImposition = 'home',
): PrintSheetLayout
export async function buildPrintSheet(..., imposition: SheetImposition = 'home')
export async function exportPrintSheet(..., imposition: SheetImposition = 'home')
```

- `'home'` keeps today's 60 px margin/gap behaviour byte-for-byte.
- `'dye-sub'`: margin 0, gap 0, full-bleed; strip-aspect designs (height/width ≥ 2) yield exactly two copies at x = 0 and x = cellWidth; every other aspect yields one full-sheet copy, centered as today.
- `printFilename(date, imposition = 'home')` appends `-dyesub` for the cut sheet so two downloads never share a name.

`src/features/result/ExportPanel.tsx`: keep both existing buttons; add one `secondaryButton` "Download 2-up cut sheet" with its own busy state (`'print2'`), calling `exportPrintSheet(design, layout, bitmaps(), 'dye-sub')`. Update the hint to name both products. Accessible: button text changes while busy, errors use the existing `role="alert"` path.

## 5. Tests (pure `node:test`)

- `src/lib/export.test.ts`: add — dye-sub of 600×1800 gives two 600×1800 positions at x 0 / 600, y 0, no margin; dye-sub of 1200×1800 gives one 1200×1800 at 0,0; `'home'` results unchanged; filename suffix distinct.
- `src/templates/starterTemplates.test.ts`: extend `EXPECTED` with the six new entries (id, name, layout type, slot count 8/5/8/3/2/4); count/uniqueness assertions use the full set; keep the trust-boundary, brand-token, decor-z, unique-id and JSON round-trip loops. Update the "photo slots match their layout photo count" test: slot count is authored, so pin it from `EXPECTED` instead of `suggestedPhotoCount(layout)`. If the metadata plan's pack-set assertion is present, add `formats` with order 3.
- `src/lib/layouts.test.ts`: assert `LAYOUT_PRESETS.vertical.padding >= 36` and `.horizontal.padding >= 36`.

## 6. Verification

1. `npm test` — full suite green (report count).
2. `npm run build`, `npm run lint`, `npm run check:brand` — exit 0.
3. Reuse a running dev server on its port (AGENTS.md); otherwise start one. Screenshot the template library at 1440 px wide and inspect all six new cards: title clear of the first photo, no decor under a slot, no off-canvas element, footers show the brand token resolved.
4. Download the dye-sub sheet for a 2×6 template; confirm two exact halves with a clean centre cut and no letterboxing.
5. `git status` — only the files listed above changed; other agents' work untouched.

## 7. Files

- Modify: `src/templates/starterTemplates.ts`, `src/templates/starterTemplates.test.ts`
- Modify: `src/lib/layouts.ts`, `src/lib/layouts.test.ts`
- Modify: `src/lib/export.ts`, `src/lib/export.test.ts`
- Modify: `src/features/result/ExportPanel.tsx`
- No schema, no storage, no store, no compositor changes.
