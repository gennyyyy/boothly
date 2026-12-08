# Guided Designer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make `/designer` a five-step guided flow that assembles a strip from presets and essential fields, applying the result only at the end; keep today's canvas editor at `/designer/advanced` and `/designer/:templateId`.

**Architecture:** Steps edit a local `GuidedConfig`; a pure `buildGuidedDesign(config)` derives `{ layout, design }`; a live preview renders that output. Finish applies the snapshot via a new `replaceDesign` store action. No schema, storage, renderer, or booth-flow changes.

**Tech Stack:** React 19 + Zustand, existing designer panels/styles, pure `node:test`. No new dependencies.

**Spec:** `docs/adr/0007-guided-designer.md` (confirmed design 2026-12-08).

## Global Constraints

- No new dependencies; do not change starters, compositor, export, storage schema, or booth steps.
- Shared worktree: do NOT commit or stage anything; do not touch files outside each task's list. Other agents have uncommitted work.
- Photo count is layout geometry (ADR-0006); never add a stored count.
- The built design must keep every element inside the canvas, keep decorations off photo slots, and pass `validateTemplate` when wrapped in a template.
- Reuse existing primitives: `CANVAS_PRESETS`, `LAYOUT_PRESETS`, `syncSlots`, `footerPalette`, `render`, `preloadDesignImages`, `NameDialog`, `fields.tsx`, `ui.ts`.
- Tests are pure `node:test`; UI acceptance is manual (no DOM test stack exists).

## Review Focus

1. **Leaving the wizard must not modify the shared design** — draft lives in component state; only finish calls the store. Manual check + `replaceDesign` test (Task 1).
2. **Generated geometry cannot strand or overlap elements** — every layout × accent × title state verified by rect assertions (Task 3).
3. **Built designs must pass the storage trust boundary** — wrap in a `Template` and run `validateTemplate` for all options (Task 3).
4. **Route precedence and old links** — `/designer/advanced` must hit the advanced editor, not `:templateId`; `/designer` opens the wizard; `:templateId` still loads a template (Task 4 manual).
5. **Progressive disclosure preserves power** — advanced editor behavior, save-as dialog, and deep links unchanged (Task 4).
6. **Mobile + keyboard** — preview-first stack, progress rail, Back/Next, heading focus on step change (Task 4 manual).

---

### Task 1: `replaceDesign` store action

**Files:**
- Modify: `src/store/boothStore.ts`
- Test: `src/store/boothStore.test.ts`

**Interfaces:**
- Consumes: existing `StripDesign`, `LayoutConfig`.
- Produces: `replaceDesign: (layout: LayoutConfig, design: StripDesign) => void` in `BoothActions`; applied by Task 4's finish handlers.

```ts
replaceDesign: (layout, design) =>
  set({ layout, design, templateId: null, selectedElementId: null, history: { past: [], future: [] } })
```

- [ ] **Step 1: Write the failing test** in `boothStore.test.ts` (append; singleton mutates across tests): apply a starter or set known state, call `replaceDesign(layout, design)` with a synthetic layout/design carrying a title element, then assert `layout`/`design` are the passed objects, `templateId === null`, `selectedElementId === null`, `history.past.length === 0`, `history.future.length === 0`.
- [ ] **Step 2: Run `node --test src/store/boothStore.test.ts` — FAIL (action missing).**
- [ ] **Step 3: Add the action** to `BoothActions` and the store implementation exactly as above; no `syncSlots`, no persistence.
- [ ] **Step 4: Run the file — PASS.**
- [ ] **Step 5: Report** — do not commit.

---

### Task 2: Guided config, option tables, reducer

**Files:**
- Create: `src/features/designer/guided/config.ts`
- Test: `src/features/designer/guided/config.test.ts`

**Interfaces (produced; Tasks 3–4 depend on these exact names):**

```ts
export type GuidedFormat = 'strip' | 'postcard' | 'square'
export type GuidedLayoutId =
  | 'strip-4' | 'strip-5' | 'strip-1'
  | 'postcard-4' | 'postcard-6'
  | 'square-4' | 'square-1'
export type GuidedBackgroundId = 'white' | 'cream' | 'blush' | 'sage' | 'noir' | 'sunset' | 'dots'
export type GuidedTitleStyleId = 'classic' | 'romantic' | 'handwritten'
export type GuidedFrameId = 'none' | 'thin-white' | 'double-brass' | 'film'
export type GuidedAccentId = 'none' | 'confetti' | 'hearts'

export interface GuidedConfig {
  format: GuidedFormat
  background: GuidedBackgroundId
  layout: GuidedLayoutId
  title: { text: string; style: GuidedTitleStyleId }
  footerText: string
  dateStamp: boolean
  frame: GuidedFrameId
  accents: GuidedAccentId
}

export const DEFAULT_GUIDED_CONFIG: GuidedConfig
export const GUIDED_FORMATS: readonly { id: GuidedFormat; label: string; width: number; height: number }[]
export const GUIDED_LAYOUTS: Record<GuidedLayoutId, { format: GuidedFormat; label: string; photoCount: number; layout: LayoutConfig }>
export const GUIDED_BACKGROUNDS: readonly { id: GuidedBackgroundId; label: string; background: BackgroundDesign }[]
export const GUIDED_TITLE_STYLES: Record<GuidedTitleStyleId, { label: string; font: string; size: number; weight: number; letterSpacing: number }>
export const GUIDED_FRAMES: Record<GuidedFrameId, FrameDesign>
export const GUIDED_ACCENTS: readonly { id: GuidedAccentId; label: string }[]

export type GuidedAction =
  | { type: 'format'; format: GuidedFormat }
  | { type: 'background'; background: GuidedBackgroundId }
  | { type: 'layout'; layout: GuidedLayoutId }
  | { type: 'titleText'; text: string }
  | { type: 'titleStyle'; style: GuidedTitleStyleId }
  | { type: 'footerText'; text: string }
  | { type: 'dateStamp'; value: boolean }
  | { type: 'frame'; frame: GuidedFrameId }
  | { type: 'accents'; accents: GuidedAccentId }
  | { type: 'reset' }

export const guidedReducer = (config: GuidedConfig, action: GuidedAction): GuidedConfig
```

Option values (copy exactly):
- Formats: strip 600×1800, postcard 1200×1800, square 1200×1200 (labels Strip / Postcard / Square).
- Layouts (clone presets, including `slotBorder`, so no shared mutation):
  - `strip-4` `{ label: '4 photos · Vertical strip', photoCount: 4, layout: LAYOUT_PRESETS.vertical }`
  - `strip-5` `{ label: '5 photos · Tall strip', photoCount: 5, layout: { type: 'custom', columns: 1, rows: 5, gap: 10, padding: 36, slotAspectRatio: 16 / 9, slotCornerRadius: 0, slotBorder: { color: '#111827', width: 0, style: 'none' } } }`
  - `strip-1` `{ label: '1 photo · Polaroid', photoCount: 1, layout: LAYOUT_PRESETS.polaroid }`
  - `postcard-4` `{ label: '4 photos · Grid', photoCount: 4, layout: LAYOUT_PRESETS['grid-2x2'] }`
  - `postcard-6` `{ label: '6 photos · Grid', photoCount: 6, layout: LAYOUT_PRESETS['grid-2x3'] }`
  - `square-4` `{ label: '4 photos · Grid', photoCount: 4, layout: LAYOUT_PRESETS['grid-2x2'] }`
  - `square-1` `{ label: '1 photo · Polaroid', photoCount: 1, layout: LAYOUT_PRESETS.polaroid }`
- Backgrounds: white `#FFFFFF`; cream `#F7F1E3`; blush `#FDE7EF`; sage `#DCE5D8`; noir `#0B0F19`; sunset gradient angle 180, stops `#FDE68A`→`#F9A8D4`; dots pattern `{ pattern: 'dots', fg: '#F9A8D4', bg: '#FFFFFF', size: 24 }`.
- Title styles (font/size/weight/letterSpacing; color is derived by the builder): classic Inter 34/600/8; romantic Playfair Display 40/500/0; handwritten Caveat 48/600/0.
- Frames: none `{ style: 'none', color: '#111827', width: 0, cornerRadius: 0 }`; thin-white `{ style: 'solid', color: '#FFFFFF', width: 8, cornerRadius: 8 }`; double-brass `{ style: 'double', color: '#C9A227', width: 12, cornerRadius: 4 }`; film `{ style: 'film', color: '#111827', width: 46, cornerRadius: 0 }`.
- Accents: none / confetti / hearts (labels only; builder owns geometry).
- Defaults: strip, white, strip-4, title `{ text: '', style: 'classic' }`, footerText `'{{brand}}'`, dateStamp false, frame none, accents none.
- Reducer rules: `format` resets `layout` to that format's default (`strip-4`/`postcard-4`/`square-4`) and keeps everything else; `layout` is ignored when the option's format differs from `config.format`; title/footer text are trimmed-start but capped at 60 chars; `reset` returns `DEFAULT_GUIDED_CONFIG`.

- [ ] **Step 1: Write `config.test.ts` FIRST** — cases: defaults match the table; `format` action changes format + resets layout to default while preserving background/title/footer/frame/accents; `layout` action for a foreign format is ignored; text actions cap at 60 chars; `reset` restores defaults; every layout option's `photoCount` is 1–8 and matches its `format`.
- [ ] **Step 2: Run `node --test src/features/designer/guided/config.test.ts` — FAIL.**
- [ ] **Step 3: Implement `config.ts`** exactly per Interfaces and values. Clone preset objects (spread `layout` and `slotBorder`) so no module object is mutated later.
- [ ] **Step 4: Run the file — PASS.** Report; do not commit.

---

### Task 3: Pure design builder

**Files:**
- Create: `src/features/designer/guided/buildDesign.ts`
- Test: `src/features/designer/guided/buildDesign.test.ts`

**Interfaces:**
- Consumes: Task 2's config tables and `GuidedConfig`; `syncSlots`, `footerPalette`, `BRAND_TOKEN`.
- Produces (Task 4 depends on it):

```ts
export interface BuiltGuidedDesign { layout: LayoutConfig; design: StripDesign }
export function buildGuidedDesign(config: GuidedConfig): BuiltGuidedDesign
```

Builder algorithm:
1. Resolve the format and layout option; if `GUIDED_LAYOUTS[config.layout].format !== config.format`, fall back to the format's default layout id.
2. Clone the option's layout (including `slotBorder`), then reserve a top band: `titleHeight = GUIDED_TITLE_STYLES[style].size + 12`; `band = (title text non-empty || accents !== 'none') ? Math.max(titleHeight, 28) + 24 : 0`; `layout.padding = Math.max(layout.padding, band)`.
3. Base design: canvas from the format, `background` from `GUIDED_BACKGROUNDS`, `frame` from `GUIDED_FRAMES`, `elements: []`, `footerText: config.footerText`, `dateStamp: config.dateStamp`.
4. `syncSlots(base, layout, GUIDED_LAYOUTS[layoutId].photoCount)`.
5. Title (only when `title.text.trim() !== ''`): id `guided-title`, `zIndex: 100`, `rotation: 0`, `locked: false`, `y: 12`, `height: titleHeight`, width `canvasWidth - 2*layout.padding - (accents === 'none' ? 0 : 72)`, centered x, props from the style with `align: 'center'`, `color: footerPalette(background).text`, `outline: null`, `shadow: null`.
6. Accents (zIndex 100, all inside the top band, never past `layout.padding - 8`):
   - none: `[]`
   - confetti: star 24 `#F59E0B` at (12, 12); star 18 `#EC4899` at (canvasWidth-30, 16); circle 14 `#38BDF8` at (canvasWidth/2-7, 14) **only when the title is empty** (it would sit under the title otherwise)
   - hearts: heart 24 `#E11D48` at (12, 12); heart 18 `#F472B6` at (canvasWidth-30, 16); line 80×2 `#E11D48` at (canvasWidth/2-40, 24) **only when the title is empty**
   Use fixed ids `guided-accent-0`, `guided-accent-1`, ...
7. Return `{ layout, design: { ...synced, elements: [...synced.elements, ...title, ...accents] } }`.

- [ ] **Step 1: Write `buildDesign.test.ts` FIRST** covering:
  - Every `GUIDED_LAYOUTS` option (with its format) yields exactly `photoCount` photo slots and the format's canvas size.
  - Every element stays inside the canvas (`x >= 0`, `y >= 0`, `x + width <= canvasWidth`, `y + height <= canvasHeight`), for title-on/off × accents none/confetti/hearts × every layout.
  - No decoration rect intersects any photo-slot rect (same matrix).
  - Decorations do not intersect each other (title vs side accents; center accents are omitted when a title exists).
  - Empty/whitespace title emits no `guided-title`; non-empty emits exactly one.
  - Title color equals `footerPalette(background).text` (check on `noir` and `white`).
  - `footerText`/`dateStamp`/`frame` flow from config; ids are deterministic across two builds.
  - Wrapping the built design in a synthetic `Template` (`id`, `name`, `createdAt`, `thumbnail: null`) passes `validateTemplate`, and its JSON round-trip passes.
- [ ] **Step 2: Run the test — FAIL.**
- [ ] **Step 3: Implement `buildDesign.ts`** per the algorithm. Pure only: no DOM, no store, no random ids.
- [ ] **Step 4: Run the test — PASS.**
- [ ] **Step 5: Run `npm test` + `npm run lint` — PASS. Report; do not commit.**

---

### Task 4: Guided UI, preview, routes, finish flow

**Files:**
- Create: `src/features/designer/guided/Preview.tsx`
- Create: `src/features/designer/guided/steps.tsx`
- Create: `src/features/designer/guided/ReviewStep.tsx`
- Create: `src/pages/GuidedDesignerPage.tsx`
- Modify: `src/App.tsx`
- Modify: `src/pages/DesignerPage.tsx` (header link only)
- Modify: `README.md` (route description line)

**Interfaces:**
- Consumes: `GuidedConfig`, `GuidedAction`, option tables (Task 2); `buildGuidedDesign` (Task 3); `replaceDesign` (Task 1); existing `render`, `preloadDesignImages`, `NameDialog`, `fields.tsx`, `ui.ts`, `useBoothStore`.
- Produces: routed page; no exported API later tasks rely on.

UI requirements:
- **Preview:** props `{ design, layout }`; render via `render(design, layout, [])`, awaiting `document.fonts.ready` + `preloadDesignImages(design)`; redraw on prop change with a cancellation flag; `role="img"` + `aria-label="Design preview"`; CSS `width: 100%`, max-width ~22rem, centered.
- **Steps** (`steps.tsx`): shared `ChoiceCard` (button, `aria-pressed`, visual selected ring). `FormatStep` = 3 format cards + 7 background swatches. `PhotosStep` = layouts filtered to the current format, labelled by photo count. `TextStep` = title input (maxLength 60, style segmented control), footer input (maxLength 60, note that `{{brand}}` is replaced with the app name, empty hides footer), date-stamp toggle. `AccentsStep` = frame cards (4) + accent cards (3) + a `Skip` button that behaves as Next. All controls use existing designer styles; no new dependencies.
- **Page:** `useReducer(guidedReducer, DEFAULT_GUIDED_CONFIG)`; `step` 0–4; `useMemo(() => buildGuidedDesign(config), [config])`; progress rail with five numbered buttons (completed clickable, current `aria-current="step"`, future disabled); Back/Next; heading receives focus on step change (`ref` + effect); desktop two-column grid (steps left, sticky preview right), mobile preview first; header `Design maker` + `Guided setup · Step {n} of 5` and an **Advanced editor** link to `/designer/advanced`.
- **Finish (ReviewStep):** summary of format/background/photos/title/footer/date/frame/accents; actions:
  - `Use in booth` — `replaceDesign(built.layout, built.design)` then `navigate('/booth')`.
  - `Save as template` — apply, open `NameDialog` (initial “My design”), `saveTemplate(name)`, stay with the existing saved notice.
  - `Open advanced editor` — apply then `navigate('/designer/advanced')`.
  - `Start over` — `dispatch({ type: 'reset' })` and step 0.
- **Routes (`App.tsx`):** `/designer` → `GuidedDesignerPage`; `/designer/advanced` → `DesignerPage`; `/designer/:templateId` → `DesignerPage` (keep existing order; React Router ranks the static segment first).
- **Advanced header:** add a `Guided setup` link to `/designer` beside “Save as template”; no other behavior change.
- **README:** update the `/designer` route line to mention guided default + `/designer/advanced`.

Constraints: do not touch starter templates, layout presets, compositor/export, store beyond the import of `replaceDesign`, or other agents' files. No commits/staging.

- [ ] **Step 1: Implement Preview + steps + ReviewStep + page + route/header/README changes.**
- [ ] **Step 2: Run `npm run build` and `npm run lint` — PASS.**
- [ ] **Step 3: Manual acceptance (dev server, desktop + narrow viewport):**
  - `/designer` opens step 1; changing format/background updates the preview immediately.
  - Step 2 lists only layouts for the format, with photo counts; 5-up shows 5 slots.
  - Title styles visibly change the preview; empty title removes it; noir background keeps title readable.
  - Accents/frames apply; Skip advances.
  - Review summary matches choices; `Use in booth` lands on `/booth` capture with the design applied; `Save as template` stores it; `Open advanced editor` opens `/designer/advanced` with the same design.
  - Leaving the wizard before finish (Back to Home) does not change the store design.
  - `/designer/advanced` and `/designer/:templateId` still open the canvas editor; keyboard: rail, Back/Next, heading focus, Enter/Space on choice cards.
- [ ] **Step 4: Run `npm test` + `npm run check:brand` — PASS. Report files changed and manual results; do not commit.**

---

### Task 5: Whole-plan verification

- [ ] **Step 1:** `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` — all exit 0.
- [ ] **Step 2:** `git status` — only this plan's files changed by us; other agents' work untouched.
- [ ] **Step 3:** Re-run the Task 4 manual checklist on a fresh profile; verify `/designer` (guided), `/designer/advanced`, and `/designer/starter-minimal` all route correctly.

## Out of scope

Autosave/exit guard, guided editing of saved templates, custom colors/gradients/image backgrounds, custom canvas sizes, photo uploads inside the wizard, analytics, schema/storage changes.
