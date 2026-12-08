# Template metadata, picker fit, and first trend packs — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the research report's P0 — optional template metadata (ADR-0005), fit/filter signals on Review picker cards, and the two best-evidenced starter packs (Monochrome Glam, Scrapbook strip + square).

**Architecture:** Metadata is additive and optional on `Template`; storage validation accepts it only when present so old localStorage data keeps loading. The Review picker derives fit from slot geometry (never stored), warns before applying a mismatched template, and surfaces `recommendedFilter` as an explicit user action. New packs use only existing renderer primitives; `starter()` learns to hand photo-slot geometry to `decorate` so scrapbook tape shapes can sit over slot corners.

**Tech Stack:** React 19 + Zustand (existing store), pure `node:test` modules, Vite/TS. No new dependencies.

**Spec:** `docs/research/2026-12-08-template-designer-trends/00-synthesis-and-recommendations.md` (§3 P0 A/B/C) + `docs/adr/0005-template-metadata.md`. Detailed visual recipes: `03-visual-trends.md` (P1 Monochrome Glam, P2 Scrapbook).

## Global Constraints

- No new dependencies; no compositor, export, or renderer changes.
- `STARTER_TEMPLATES[0]` must remain Minimal (`starter-minimal`) — the store default derives from index 0 (`boothStore.ts`). New starters are appended after Dark Mode, never reordered.
- Templates always keep `{{brand}}` in `footerText` (`npm run check:brand` must pass).
- `photoCount === photoSlot count` invariant is enforced by `syncSlots` only; metadata never stores photo counts.
- Renderer limits to respect: no element opacity/blend, no rotated photo slots (`syncSlots` writes `rotation: 0`), no text wrapping, `dateStamp` is ISO `YYYY-MM-DD`, fonts limited to `GOOGLE_FONTS` (Inter, Poppins, Playfair Display, Bebas Neue, Pacifico, Fredoka, Lobster, Caveat).
- Tests are pure `node:test` (`npm test`); no DOM/component tests exist — UI tasks get manual acceptance steps instead.
- The worktree carries other agents' uncommitted changes; do not touch files outside each task's list.

## Review Focus

1. **Old saved templates without metadata must load unchanged** (no migration) — pinned by `storage.test.ts` "templates without metadata still validate" (Task 1).
2. **Malformed metadata must be rejected, not silently accepted** (bad season format, unknown filter id, >6 tags, tag without facet prefix) — pinned by `storage.test.ts` validation cases (Task 1).
3. **Fit math edge cases** — template slots ≠ photo count in both directions; `photoCount ≥ 1`, `slotCount 1–8` — pinned by `templateFit.test.ts` (Task 3).
4. **Minimal must stay first starter** — pinned by the existing store test ("a fresh store starts on the first starter template") plus the EXPECTED-order test in Task 4.
5. **Metadata must survive JSON round-trip with `deepEqual`** — pinned by the existing "JSON round-trip stays valid" starter test (Task 4) and the storage round-trip test (Task 1).
6. **A filter suggestion must never apply itself** — manual acceptance in Task 3 (no DOM tests in this repo).

---

### Task 1: Template metadata types + storage validation

**Files:**
- Modify: `src/types/design.ts` (Template interface, ~line 78)
- Modify: `src/lib/storage.ts` (`validateTemplate`, ~line 230)
- Modify: `src/lib/storage.test.ts`
- Modify: `GLOSSARY.md` (Template entry)

**Interfaces:**
- Consumes: existing `FilterId`, `validateTemplate` Result pattern, storage.ts local `FILTER_IDS`.
- Produces (used by Tasks 2–4):

```ts
export interface TemplatePackRef { id: string; name: string; order: number }
export interface SeasonWindow { from: string; to: string } // 'MM-DD'
// added to Template — all optional:
tags?: readonly string[]
recommendedFilter?: FilterId | null
pack?: TemplatePackRef
season?: SeasonWindow
```

- [ ] **Step 1: Write the failing tests in `src/lib/storage.test.ts`**

New cases (extend the existing template round-trip test file):
- `templates without metadata still validate` — a valid old-shape template (no new fields) passes `validateTemplate` and the result contains none of the new keys.
- `template metadata round-trips through storage` — a template with `tags`, `recommendedFilter: 'bw'`, `pack`, and `season` round-trips `deepEqual` through `loadTemplates(saveTemplates(...))`.
- `malformed metadata is rejected` — `validateTemplate` fails (assert `result.ok === false`) for each: `tags` with 7 entries; a tag without a facet prefix (`'wedding'`); a tag with two colons (`'occasion:we:dding'`); `recommendedFilter: 'sepia42'`; `pack` missing `order`; `season.to = '13-45'`.

- [ ] **Step 2: Run `npm test -- src/lib/storage.test.ts` — expect the new cases to FAIL**

- [ ] **Step 3: Implement the type additions and validation**

`src/types/design.ts`: add `TemplatePackRef`, `SeasonWindow`, and the four optional fields to `Template` exactly as in Interfaces.

`src/lib/storage.ts` — inside `validateTemplate`, before the `return ok(...)`:
- `tags`: if `x.tags !== undefined`, require an array of 1–6 strings where each matches `/^[a-z0-9-]+:[a-z0-9-]+$/` and length ≤ 24.
- `recommendedFilter`: if `x.recommendedFilter !== undefined`, require `null` or `oneOf(FILTER_IDS, ...)`.
- `pack`: if present, record with non-empty string `id`/`name` (≤ 40 chars) and integer `order ≥ 0`.
- `season`: if present, record with `from`/`to` matching `/^\d{2}-\d{2}$/` and `from <= to` (string comparison is correct for MM-DD).
- The returned object includes each field **only when present** (spread conditionally) so old-shape results have none of the new keys.

- [ ] **Step 4: Run `npm test -- src/lib/storage.test.ts` — all cases PASS**

- [ ] **Step 5: Update `GLOSSARY.md` Template entry** to mention the optional metadata (`tags`, `recommendedFilter`, `pack`, `season`) in one clause.

- [ ] **Step 6: Commit** — `feat: optional template metadata (tags, recommendedFilter, pack, season)`

---

### Task 2: Metadata on the six starters

**Files:**
- Modify: `src/templates/starterTemplates.ts` (each `starter({...})` call)
- Modify: `src/templates/starterTemplates.test.ts` (metadata assertions)

**Interfaces:**
- Consumes: Task 1's optional `Template` fields.
- Produces: starters with `pack: { id: 'classics', name: 'Classics', order: 0 }` and the exact tag/filter values below (Tasks 3–4 rely on `pack` and `recommendedFilter` existing).

Exact values to copy:

| Starter | tags | recommendedFilter |
|---|---|---|
| starter-minimal | `['occasion:wedding','trend:minimal','format:strip-2x6','palette:clean']` | `null` |
| starter-retro-film | `['occasion:wedding','trend:analog','format:strip-2x6','palette:warm']` | `'warm'` |
| starter-kawaii | `['occasion:birthday','trend:kawaii','format:strip-2x6','palette:pastel']` | `null` |
| starter-wedding | `['occasion:wedding','trend:romantic','format:strip-2x6','palette:cream']` | `null` |
| starter-party | `['occasion:birthday','trend:celebration','format:square','palette:jewel']` | `null` |
| starter-dark | `['occasion:party','trend:nightlife','format:strip-2x6','palette:noir']` | `null` |

- [ ] **Step 1: Write the failing test** in `starterTemplates.test.ts`: `every starter carries trend metadata` — for each starter: `tags` present, 1–6 entries, every tag matches `/^[a-z0-9-]+:[a-z0-9-]+$/`; `pack` present with `id === 'classics'` and integer `order`; `recommendedFilter` is `null` or a key of `FILTER_CSS` (import from `../lib/filters.ts`).
- [ ] **Step 2: Run `npm test -- src/templates/starterTemplates.test.ts` — expect FAIL**
- [ ] **Step 3: Add the metadata to the six `starter({...})` calls** exactly per the table. The `starter()` helper passes metadata through to the returned `Template`.
- [ ] **Step 4: Run the file's tests — PASS** (existing tests must stay green; `validateTemplate` now accepts the metadata from Task 1).
- [ ] **Step 5: Commit** — `feat: tag the six starters with occasion, trend, format, palette`

---

### Task 3: Fit helper + picker fit badges, mismatch confirm, filter hint

**Files:**
- Create: `src/features/booth/templateFit.ts`
- Create: `src/features/booth/templateFit.test.ts`
- Modify: `src/features/booth/BoothTemplatePicker.tsx`
- Modify: `src/features/camera/FilterPicker.tsx` (export `FILTER_LABELS`)

**Interfaces:**
- Consumes: Task 1 `Template` metadata; existing `useBoothStore` (`applyTemplate`, `settings`, `setSetting`).
- Produces (used by the picker and future P1 work):

```ts
export type FitKind = 'exact' | 'extra-photos' | 'extra-slots'
export const slotCountOf = (template: Template): number
export const fitOf = (photoCount: number, slotCount: number): FitKind
export const fitMessage = (photoCount: number, slotCount: number): string
// exact: `${slotCount} photos`
// extra-photos: `Uses ${slotCount} of ${photoCount}`
// extra-slots: `Needs ${slotCount} · you have ${photoCount}`
```

- [ ] **Step 1: Write `templateFit.test.ts`** — cases: exact fit message `"4 photos"`; 4 slots / 6 photos → `'extra-photos'`, `"Uses 4 of 6"`; 6 slots / 4 photos → `'extra-slots'`, `"Needs 6 · you have 4"`; `slotCountOf` counts only `photoSlot` elements; slot bounds 1 and 8 both produce a `FitKind` (no crash).
- [ ] **Step 2: Run it — expect FAIL** (module missing).
- [ ] **Step 3: Implement `templateFit.ts`** with the exact signatures above (pure; `slotCountOf` filters `element.type === 'photoSlot'`).
- [ ] **Step 4: Run it — PASS. Commit** — `feat: template fit helper with messages`
- [ ] **Step 5: Export `FILTER_LABELS` from `FilterPicker.tsx`** (change `const` to `export const`; no behavior change).
- [ ] **Step 6: Picker card badges.** In `BoothTemplatePicker.tsx`, pass `photoCount` (from store `photos.length`) and `slotCountOf(template)` into `TemplateCard`; in the card's meta row render `<span>{fitMessage(photoCount, slotCount)}</span>` and, when `template.recommendedFilter` is set, `<span>Suggests {FILTER_LABELS[template.recommendedFilter]}</span>`. Spans only — the card stays a single `<button>` (no nested interactive elements).
- [ ] **Step 7: Mismatch confirm.** In `BoothTemplatePicker`, on card select: if `fitOf(...) === 'exact'` apply as today; otherwise set local state `pendingApply: Template | null` instead of applying. Below the two tabpanels render a confirm bar only when `pendingApply` is set:
  - text: `“{name}” uses {slotCount} of your {photoCount} photos.` (extra-photos) or `“{name}” has {slotCount} slots but you have {photoCount} photos.` (extra-slots)
  - buttons: `Apply anyway` (runs `applyTemplate(pendingApply)`, clears state) and `Choose another` (clears state).
  - focus the `Apply anyway` button when the bar appears (`useEffect` + ref); `Escape` inside the bar clears it. Wrap in `<div role="group" aria-label="Confirm template fit">`.
- [ ] **Step 8: Filter hint.** When the currently applied template (`state.templateId`) has `recommendedFilter` and `settings.filter !== recommendedFilter`, render a hint row (below the confirm bar, above nothing else): `“{name}” suggests {label} for these photos.` + button `Set {label} filter` → `setSetting('filter', recommendedFilter)`. Never auto-apply.
- [ ] **Step 9: Verify the whole suite + manual acceptance.**
  - Run: `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` — all pass.
  - Manual (dev server): capture 4 photos → Review: every card shows `4 photos` (or `N slots …` for the 6-slot case after Task 4); selecting a mismatched card shows the confirm bar, Apply anyway applies, Escape/Choose another cancels; selecting Retro Film shows `Suggests Warm` + the `Set Warm filter` button; clicking it re-bakes photos warm (existing Review effect); with the filter already warm the hint disappears; keyboard-only: Tab reaches badges' card, confirm bar buttons, and the filter button.
- [ ] **Step 10: Commit** — `feat: review picker shows template fit and suggests the capture filter`

---

### Task 4: Monochrome Glam + Scrapbook starter packs

**Files:**
- Modify: `src/templates/starterTemplates.ts` (extend `starter()`; append three starters)
- Modify: `src/templates/starterTemplates.test.ts` (EXPECTED list, counts, pack assertions)

**Interfaces:**
- Consumes: Task 1 metadata fields; Task 2's `pack` shape.
- Produces: `STARTER_TEMPLATES` length 8 with ids `starter-mono-glam`, `starter-scrapbook`, `starter-scrapbook-square` appended after `starter-dark`.

Renderer constraint adaptations of the recipes (from `03-visual-trends.md` §P1/P2): element opacity does not exist → tape shapes use solid `#FCFBF7` (70% white over `#F7F1E3`, pre-blended); photo slots cannot rotate → tilt lives only in tape shapes/doodles.

- [ ] **Step 1: Extend `starter()`** — `decorate: (slotTop: number, slots: DesignElement[]) => DesignElement[]` where `slots` is the synced design's `photoSlot` elements (each has `x/y/width/height`). Existing six starters keep `(top) =>` signatures (fewer params is valid TS). Call sites pass both arguments.
- [ ] **Step 2: Update the failing tests first** — EXPECTED gains three entries (below); "ships exactly six" → eight; unique id/name set sizes → 8; new test `starter packs are declared and ordered`: every starter has `pack`, `pack.order` is an integer, pack ids are `{ classics: 0, mono-glam: 1, scrapbook: 2 }`, and `STARTER_TEMPLATES[0].id === 'starter-minimal'`.
- [ ] **Step 3: Author the three starters** (append after `starter-dark`):

| Field | starter-mono-glam | starter-scrapbook | starter-scrapbook-square |
|---|---|---|---|
| name | `Monochrome Glam` | `Scrapbook` | `Scrapbook Square` |
| layout | `presetLayout('vertical', { padding: 64, gap: 10 })` | `presetLayout('vertical', { padding: 72, gap: 14, slotCornerRadius: 2, slotBorder: { color: '#D6C7A8', width: 1, style: 'solid' } })` | `presetLayout('grid-2x2', { padding: 72, gap: 14, slotCornerRadius: 2, slotBorder: { color: '#D6C7A8', width: 1, style: 'solid' } })` |
| canvas | 600×1800 | 1200×1800 | 1200×1200 |
| background | solid `#0A0A0A` | solid `#F7F1E3` | solid `#F7F1E3` |
| frame | solid `#FFFFFF` width 3, radius 0 | none | none |
| dateStamp | false | false | false |
| recommendedFilter | `'bw'` | `'warm'` | `'warm'` |
| tags | `['occasion:corporate','trend:mono','format:strip-2x6','palette:noir']` | `['occasion:birthday','trend:scrapbook','format:postcard-4x6','palette:warm']` | `['occasion:birthday','trend:scrapbook','format:square','palette:warm']` |
| pack | `{ id: 'mono-glam', name: 'Monochrome Glam', order: 1 }` | `{ id: 'scrapbook', name: 'Scrapbook', order: 2 }` | `{ id: 'scrapbook', name: 'Scrapbook', order: 2 }` |

Decorations (all `zIndex` ≥ slots, inside canvas, footer keeps `{{brand}}`):
- **mono-glam:** title `STUDIO 07` — Playfair Display, size 30, weight 400, letterSpacing 12, `#F5F5F5`, positioned above the first slot like Minimal's title band; a 120×2 `line` shape `#F5F5F5` under it. No stickers.
- **scrapbook (both):** title `the good bits` — Caveat, size 58, `#3F3A33`, above the first slot; three tape `rect`s of 90×26 fill `#FCFBF7`, one per slot, centered on the slot's top edge (`x = slot.x + slot.width/2 - 45`, `y = slot.y - 13`), rotations alternating `-10` / `8` degrees; doodles: `star` 28px `#C2410C` and `heart` 24px `#1F6F5C` flanking the title band, plus a 120×2 `line` `#1F6F5C`; exactly three emoji stickers `📎 🌼 ✂️` at 32–40px placed in corners away from slots (use `slots` + `slotTop` to avoid overlap).
- [ ] **Step 4: Run `npm test -- src/templates/starterTemplates.test.ts` — PASS** (including existing trust-boundary, brand-token, slot-count, decoration-z, unique-id, JSON round-trip, and the new metadata/pack tests).
- [ ] **Step 5: Run `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` — all pass.**
- [ ] **Step 6: Manual acceptance (dev server):** Home shows 8 starters with Classics first; Review picker: Monochrome Glam card shows `Suggests B&W`; Scrapbook Square with 4 photos shows `4 photos` (exact fit); both render correctly with real photos in the composited preview; download matches the preview.
- [ ] **Step 7: Commit** — `feat: Monochrome Glam and Scrapbook starter packs with trend metadata`

---

### Task 5: Whole-plan verification

- [ ] **Step 1:** `npm test` (all files), `npm run build`, `npm run lint`, `npm run check:brand` — run from repo root, all exit 0.
- [ ] **Step 2:** `git status` — only this plan's files changed by us (other agents' dirty files untouched).
- [ ] **Step 3:** Manual smoke per Task 3 Step 9 and Task 4 Step 6 on a fresh profile (clear localStorage): default Minimal still selected on Review; old-shape template JSON pasted into `boothly:templates` still loads (no migration break).

---

## Out of scope (later plans, per the research report)

- P1: template lifecycle (edit/overwrite, draft autosave, exit guard), authored strip/postcard/square families, curated seasonal rail, designer accessibility pass.
- P2: PNG overlay/JSON interchange, background removal, per-guest text tokens, search/filter panels, seasonal packs (Halloween/Holiday wait for `season` windows to matter).
