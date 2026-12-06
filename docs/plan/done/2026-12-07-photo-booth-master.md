# Photo Booth — Master Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan phase-by-phase. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A client-side photo booth web app: webcam capture (configurable count/countdown/interval), preset + custom layouts, a canvas Design Maker for strip templates, template library, and PNG/JPEG/2x-3x/4x6-print export — no backend, everything on-device.

**Architecture:** React 19 SPA on the existing Vite 8 + TS 7 + branding-foundation repo. One Zustand store is the single state owner; one pure canvas renderer (`render(design, layout, photos)`) is the single drawing path shared by live preview, Design Maker editor, and export. Storage is localStorage-only via `storageKey()` with try/catch and surfaced errors. Decisions: ADR-0002 (single-canvas renderer), ADR-0003 (Zustand + explicit persistence), ADR-0004 (HashRouter routes).

**Tech Stack:** Vite 8 · React 19 · TypeScript 7 · Tailwind CSS v4 (`@tailwindcss/vite` plugin, zero config) · Zustand 5 · react-router-dom 7 (HashRouter) · Canvas 2D + `MediaDevices.getUserMedia` · node:test for pure-logic tests. **New deps: `tailwindcss`, `@tailwindcss/vite`, `zustand`, `react-router-dom`. Nothing else.**

**Spec:** User-supplied project brief, 2026-12-07 (Customizable Photo Booth Website). The brief's requirements are quoted/pinned in Global Constraints and phase tasks. Branding foundation: ADR-0001 + `docs/plan/done/2026-12-07-branding-config.md` (Part B contracts are **binding** here).

**Project root:** `E:\code_ni_hans\boothly\` — app already lives at root; branding infra exists (`src/config/brand.ts`, `<Logo />`, check script). Build on it; do not duplicate or rename it.

## Why React over vanilla TS (one line, per spec request)

The Design Maker is a dense reactive UI (selection, panels, history, keyboard shortcuts) where hand-rolling reactivity would cost more than React; the canvas-heavy parts stay framework-agnostic pure TS either way.

## Global Constraints

From the brief + branding foundation — every phase implicitly includes these:

- **Privacy:** photos never leave the device. `BRAND.privacyNote` ("Photos never leave your device.") shown on the capture screen and result screen. Photos are session-only (never written to storage).
- **Branding contracts (Part B, now binding):** starter-template `footerText` defaults to `{{brand}}`; compositor runs `resolveBrandTokens()` over `footerText` and every `text` element before drawing — no unresolved `{{brand}}` ever reaches pixels or exports; export filenames `${BRAND.exportFilePrefix}-strip-YYYY-MM-DD.png`; all localStorage keys via `storageKey()`; no literal brand name outside `src/config/brand.ts` (`npm run check:brand` gates every phase).
- **Invariant:** `settings.photoCount` must equal the number of `photoSlot` elements. **Layout Engine enforces it**: all mutations funnel through `setPhotoCount()` / `applyLayoutPreset()` / `setLayout()`, which call `syncSlots()`.
- **No console errors in normal use** (Chrome, Safari, Firefox current).
- **Mobile-first responsive** at 375 / 768 / 1440 px; keyboard navigation, visible focus, ARIA labels, `prefers-reduced-motion` respected.
- **Storage failures** (quota, private mode): every localStorage call in try/catch, surfaced as `storageError`, UI shows a dismissible banner; never crash, never lose the in-memory session.
- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` stay green after every phase; commit per task.
- Shutter sound is WebAudio-generated (no audio asset); mutable via `settings.soundEnabled`.
- `ctx.filter` has a manual-pixel fallback in `applyFilter()` (Safari lacks `ctx.filter`); QA verifies filters on Safari or documents unavailability.

## Review Focus

Failure modes most likely to bite a real user — each pinned to an owning test/check:

1. **Camera track leak** — navigating away leaves the camera light on. Expected: zero active tracks after leaving `/booth`. → Camera agent: unmount-cleanup hook contract; QA: explicit post-navigation check.
2. **photoCount/slot desync** — changing count or layout mid-flow yields blank/extra/missing photos. Expected: slots always regenerate to match; photos map to slots in reading order. → `syncSlots`/`suggestedPhotoCount` node:test; QA: change layout mid-flow without photo loss.
3. **Export ≠ preview** — scale rounding, pattern tiling, or Safari filter fallback diverges. Expected: byte-identical geometry at 1x/2x/3x. → scale-safe renderer rules (ADR-0002); QA: exported PNG vs preview comparison at 2x.
4. **Storage quota / private-mode failure** — saving a thumbnail-heavy template throws and silently drops data. Expected: banner + design kept in memory; retry with thumbnail regeneration at lower size. → `storage.ts` try/catch contract; QA: save/load round-trip + quota error path.
5. **Brand-token leakage** — `{{brand}}` reaching pixels, or literal name hardcoded in new code. Expected: compositor resolves tokens; check script stays green. → compositor resolution unit test; `npm run check:brand` per phase.

---

## Folder blueprint (target state after all phases)

```
src/
├── config/brand.ts                  (exists — untouched)
├── types/design.ts                  ← THE single shared types file (spec-mandated)
├── store/boothStore.ts              ← Zustand store (only writer of shared state)
├── lib/
│   ├── compositor.ts                ← render() pure function (Layout Engine)
│   ├── layouts.ts                   ← presets, suggestedPhotoCount(), syncSlots()
│   ├── filters.ts                   ← FILTER_CSS + applyFilter() with pixel fallback
│   ├── storage.ts                   ← try/catch localStorage via storageKey(); validateTemplate()
│   ├── export.ts                    ← exportStrip(), buildPrintSheet()
│   └── fonts.ts                     ← GOOGLE_FONTS list (8 Google Fonts)
├── features/
│   ├── camera/                      ← useCamera, useCaptureSequence, CameraStage, SettingsPanel,
│   │                                   ReviewStrip, CountdownOverlay, FlashOverlay, shutter.ts
│   ├── designer/                    ← EditorCanvas(+overlay), Toolbox, PropertiesPanel, LayersPanel,
│   │                                   useDragResize, guides.ts, keyboard.ts
│   └── booth/                       ← BoothPage step components (settings/capture/review shells)
├── components/                      ← Logo.tsx (exists); shared UI: Button, Stepper, Slider, Panel
├── pages/                           ← HomePage, BoothPage, ResultPage, DesignerPage
├── templates/starterTemplates.ts    ← 6 prebuilt templates (footerText: '{{brand}}')
├── App.tsx                          ← HashRouter + route guards (replaces stock demo)
└── main.tsx                         (exists — migration boot wiring stays)
```

Deleted in P0: `src/App.css`, `src/assets/{hero.png,react.svg,vite.svg}` (stock demo remnants; `index.css` rewritten for Tailwind).

## Shared type contract (`src/types/design.ts`) — pinned verbatim

```ts
export type FilterId = 'none' | 'bw' | 'sepia' | 'vintage' | 'warm' | 'cool' | 'highContrast'

export interface BoothSettings {
  photoCount: number          // 1–8
  countdownSeconds: number    // 0–10
  intervalSeconds: number     // 0–10
  mirrorPreview: boolean
  filter: FilterId
  autoAdvance: boolean        // auto-start next countdown after each shot
  soundEnabled: boolean       // shutter click (mutable) — spec addition, persisted
  theme: 'light' | 'dark' | 'system'
}

export type LayoutType = 'vertical' | 'horizontal' | 'grid-2x2' | 'grid-2x3' | 'polaroid' | 'custom'

export interface SlotBorder { color: string; width: number; style: 'none' | 'solid' | 'dashed' }

export interface LayoutConfig {
  type: LayoutType
  columns: number
  rows: number
  gap: number              // design-space px between slots
  padding: number          // design-space px strip inset
  slotAspectRatio: number  // width / height
  slotCornerRadius: number
  slotBorder: SlotBorder
}

export type BackgroundDesign =
  | { type: 'solid'; color: string }
  | { type: 'gradient'; angle: number; stops: { offset: number; color: string }[] }  // ≥2 stops
  | { type: 'pattern'; pattern: 'dots' | 'stripes' | 'checkers' | 'hearts' | 'stars'; fg: string; bg: string; size: number }
  | { type: 'image'; src: string }  // dataURL

export interface FrameDesign {
  style: 'none' | 'solid' | 'dashed' | 'double' | 'film'   // film = sprocket-hole strip
  color: string
  width: number
  cornerRadius: number
}

export interface TextProps {
  text: string; font: string; size: number; color: string; weight: number
  align: 'left' | 'center' | 'right'; letterSpacing: number
  outline: { width: number; color: string } | null
  shadow: { blur: number; offsetX: number; offsetY: number; color: string } | null
}
export interface StickerProps { emoji: string | null; src: string | null }  // built-in = emoji glyph; custom = dataURL
export interface ShapeProps {
  shape: 'rect' | 'circle' | 'star' | 'heart' | 'line'
  fill: string; stroke: string; strokeWidth: number; cornerRadius: number
}
export interface ImageProps { src: string }
export interface PhotoSlotProps { offsetX: number; offsetY: number; zoom: number }  // crop transform inside slot

export interface ElementBase {
  id: string; x: number; y: number; width: number; height: number
  rotation: number        // degrees, 0–360
  zIndex: number; locked: boolean
}
export type DesignElement = ElementBase & (
  | { type: 'text';      props: TextProps }
  | { type: 'sticker';   props: StickerProps }
  | { type: 'shape';     props: ShapeProps }
  | { type: 'image';     props: ImageProps }
  | { type: 'photoSlot'; props: PhotoSlotProps }
)

export interface StripDesign {
  canvasWidth: number; canvasHeight: number
  background: BackgroundDesign
  frame: FrameDesign
  elements: DesignElement[]     // photoSlots in reading order (row-major), zIndex-sorted render
  footerText: string            // '{{brand}}' default; resolved before drawing
  dateStamp: boolean            // renders YYYY-MM-DD above footer when true
}

export interface Template {
  id: string; name: string
  layout: LayoutConfig; design: StripDesign
  thumbnail: string | null      // small PNG dataURL from render(); null allowed
  createdAt: string             // ISO 8601
}

export interface CapturedPhoto {
  id: string
  bitmap: ImageBitmap           // session-only; never serialized
  width: number; height: number
  filter: FilterId              // baked in at capture time
}
```

**Canvas presets** (design maker + defaults): `strip` 600×1800 (2×6), `postcard` 1200×1800 (4×6), `square` 1200×1200, custom.

**Photo→slot mapping:** photo `i` → the `i`-th `photoSlot` in reading order (sort by `y`, then `x`). `syncSlots()` regenerates slots row-major from the layout geometry, preserving non-slot elements.

## Store contract (`src/store/boothStore.ts`) — pinned names

```ts
interface BoothState {
  settings: BoothSettings; photos: CapturedPhoto[]; cameraActive: boolean
  boothStep: 'settings' | 'capture' | 'review'
  templateId: string | null; layout: LayoutConfig; design: StripDesign
  selectedElementId: string | null
  history: { past: StripDesign[]; future: StripDesign[] }   // past ≤ 50
  templates: Template[]; storageError: string | null
}
```

Actions (one line each; exact signatures fixed at P0):
`setSetting(key, value)` · `setBoothStep(step)` · `setCameraActive(b)` · `setPhotos(list)` · `retakeSlot(i, photo)` · `applyTemplate(t)` (sets templateId/layout/design, syncs slots) · `applyLayoutPreset(type)` (sets suggested photoCount + config + `syncSlots`) · `setLayout(patch)` (custom; re-syncs slots) · `setPhotoCount(n)` (clamps 1–8; `syncSlots`) · `updateDesign(patch, history=true)` · `addElement(el)` / `updateElement(id, patch)` / `removeElement(id)` / `duplicateElement(id)` / `reorderElement(id, dir)` / `selectElement(id)` · `undo()` / `redo()` (push ≤50 snapshots; new action clears future) · `saveTemplate(name): Template` · `deleteTemplate(id)` / `renameTemplate(id, name)` / `duplicateTemplate(id)` · `importTemplates(json): Result<Template[]>` (validated) / `exportTemplates(): string` · `setStorageError(msg)`. Persistence side-effects: `setSetting`→saveSettings; template mutations→saveTemplates. `loadInitial()` runs at boot (P0).

## Module contracts (pinned signatures)

```ts
// src/lib/compositor.ts (Layout Engine owns)
export function render(design: StripDesign, layout: LayoutConfig,
  photos: (ImageBitmap | null)[], opts?: { scale?: number }): HTMLCanvasElement
// pure; draws background → frame → elements (zIndex asc) → footer/dateStamp;
// resolves {{brand}} via resolveBrandTokens in footerText AND text elements;
// photo crop = cover-fit + slot offset/zoom; scale multiplies every coordinate.

// src/lib/layouts.ts (Layout Engine owns)
export const LAYOUT_PRESETS: Record<LayoutType, LayoutConfig>
export function suggestedPhotoCount(layout: LayoutConfig): number
  // vertical→4, horizontal→4, grid-2x2→4, grid-2x3→6, polaroid→1, custom→columns*rows (clamped 1–8)
export function syncSlots(design: StripDesign, layout: LayoutConfig, photoCount: number): StripDesign

// src/lib/filters.ts
export const FILTER_CSS: Record<FilterId, string>   // valid in CSS filter: and ctx.filter
export function applyFilter(ctx: CanvasRenderingContext2D, filter: FilterId): void
  // ctx.filter where supported; manual per-pixel fallback (Safari)

// src/lib/export.ts
export function exportStrip(canvas: HTMLCanvasElement, format: 'png' | 'jpeg',
  quality: number /*0–1*/, scale: number /*1|2|3*/): void
  // a[download]; filename `${BRAND.exportFilePrefix}-strip-YYYY-MM-DD.${ext}`
export function buildPrintSheet(canvas: HTMLCanvasElement): HTMLCanvasElement
  // 4×6 print sheet: duplicate 2×6 strips side-by-side; other aspect ratios print single, centered

// src/lib/storage.ts (all try/catch → Result<T> { ok, value?, error? })
export function loadSettings(): Result<BoothSettings>
export function saveSettings(s: BoothSettings): Result<void>
export function loadTemplates(): Result<Template[]>
export function saveTemplates(list: Template[]): Result<void>
export function validateTemplate(x: unknown): Result<Template>  // trust boundary for import JSON
```

## Ownership map + change protocol

| Agent (roster) | Owns (files) |
|---|---|
| Architect pass (P0) | `types/design.ts`, `store/boothStore.ts`, `lib/storage.ts`, routes/App shell, Tailwind setup, `templates/` module shape |
| Camera & Capture | `src/features/camera/**`, `src/features/booth/**` (capture UI), booth steps wiring |
| Layout Engine & Compositor | `src/lib/compositor.ts`, `src/lib/layouts.ts`, `src/lib/filters.ts` |
| Design Maker | `src/features/designer/**`, `src/templates/starterTemplates.ts` |
| UI/UX & Integration | `src/pages/**`, `src/components/**` (non-Logo), flow/theme/a11y |
| Export | `src/lib/export.ts` + Result page wiring (with UI agent) |
| QA | `scripts/qa/**` (helpers only), bug reports routed via orchestrator |

Shared files (`types/design.ts`, `store/boothStore.ts`, `lib/compositor.ts`) change **only via the orchestrator** (me): an agent files a change request in its report; I update the contract and re-dispatch. No agent edits another's files. Every agent reports: files created, assumptions made, open issues.

## Phases & orchestration (user's priority: capture → layouts → export → design maker basics → templates → polish)

### Phase 0 — Foundation (Architect pass) — dispatch: `typescript-pro`
Install Tailwind v4 + `@tailwindcss/vite` (+ zustand, react-router-dom). Create `types/design.ts` (verbatim above), `lib/storage.ts`, `lib/fonts.ts`, `store/boothStore.ts` (full action set incl. `syncSlots` delegation — `syncSlots`/`suggestedPhotoCount` implemented inline in `store` temporarily if Layout Engine hasn't landed; moved to `lib/layouts.ts` in P1 without signature change), `App.tsx` router shell (HashRouter, 5 routes, guards), `pages/*` stubs with stepper skeleton, `index.css` → Tailwind, delete stock demo files, `main.tsx` calls `loadInitial()`. Add `layout`/`design` constants: defaults = vertical strip 600×1800, solid background, 4 slots.
**Accept:** build/test/lint/check:brand green; routes navigate (hash); store node:test covers `setPhotoCount` sync + settings persist round-trip + storage-failure path (fake throwing Storage).

> **Status (P0, done 2026-12-07):** tailwindcss 4.3.5 + `@tailwindcss/vite`, zustand 5.1.0, react-router-dom 7.18.7 installed; `types/design.ts`, `lib/layouts.ts` (presets + `suggestedPhotoCount` + `syncSlots`; `clampPhotoCount` exported), `lib/storage.ts`, `lib/fonts.ts`, `store/boothStore.ts`, router shell + `pages/*` stubs + `Stepper`, Tailwind `index.css`, fonts `<link>`, stock demo deleted. Gates: 27 tests pass (8 brand + 19 new), build/lint/check:brand green; brand meta injection verified in `dist/index.html`.
> Deviations: (1) `loadSettings`/`loadTemplates` return `Result<T | null>` — `null` = nothing saved yet, so a first run shows no storage error; `globalThis.localStorage` is resolved *inside* the try (touching it can throw in private mode). (2) `applyTemplate` keeps the template's authored slot geometry and derives `photoCount` from its slot count (falls back to `syncSlots` when 0 or >8) — invariant holds without destroying custom slot placement. (3) Layout/`setPhotoCount` changes reset `history` (contract snapshots only `StripDesign`; undoing across a layout change would desync layout vs design). (4) Slot ids are deterministic `slot-<i>`; polaroid caption band = `POLAROID_CAPTION_SPACE` 96 design px. (5) `ElementPatch` exported from the store for element mutations.


### Phase 1 — Parallel window (dispatch after P0, simultaneously)
**1a. Camera & Capture** (`frontend`) — owns `features/camera/**`, `features/booth/**`:
pre-permission screen (explains why + privacy note), permission/denied/no-device/in-use error states with retry, device selector (enumerateDevices incl. front/back) + mirror toggle, live preview with `FILTER_CSS` applied (CSS filter — visual only), settings panel (count 1–8, countdown 0–10, interval 0–10, autoAdvance, sound), capture sequence (countdown overlay → flash → WebAudio click if enabled → progress "Photo 2 of 4" → next countdown if autoAdvance), filter baked into captured bitmap via `applyFilter`, review step (strip preview via compositor at 1x + retake single / retake all), upload fallback (multi-file, ≤8, jpg/png/webp, downscale to ≤1600px, order = selection order).
**Accept:** manual QA script in agent report: all four permission outcomes, sequence timing, retake single replaces only that slot, tracks stop on unmount (verified via devtools/indicator), upload path produces strip. Note: booth page wires compositor preview only after 1b merges; until then review shows placeholder grid.

> **Status (P1a, done 2026-12-07):** new `features/camera/` (`sequence.ts` pure state machine + `useCamera.ts`, `useCaptureSequence.ts`, `captureFrame.ts`, `shutter.ts`, `SettingsPanel.tsx`, `CameraSetup.tsx`, `UploadFallback.tsx`, `styles.ts`), new `features/booth/` (`SettingsStep.tsx`, `CaptureStep.tsx`, `ReviewStep.tsx`), `pages/BoothPage.tsx` wires the three steps and owns the single camera stream. Settings step starts with the pre-permission screen (why + `BRAND.privacyNote` + explicit "Enable camera"; permission is never requested on mount) and per-kind error copy for denied / not-found / in-use / generic, each with retry + upload. Capture: countdown overlay (static under `prefers-reduced-motion`) → flash → WebAudio click (context primed on the start click) → native-frame grab capped at 1600px long edge with `applyFilter` after drawing → `createImageBitmap` → `CapturedPhoto`. Mirror is CSS-only on the live preview *and* baked into the captured pixels, so the strip matches the preview; the preview also applies `FILTER_CSS` live (visual only) while the capture bakes the same filter through `applyFilter`. Uploads are not mirrored (no live preview to match). Review: compositor strip at 1x after `document.fonts.ready` + `preloadDesignImages`, per-photo `retakeSlot`, retake all, upload replacement, "Continue" links to `/result`; the compositor is wired now, so the "placeholder grid" note above no longer applies. Tracks stop on unmount and whenever the booth step leaves `capture`. Upload limit is `min(8, photoCount)` files per selection, ordered by selection. Gates: 102 tests pass (11 new sequence-machine tests), build/lint/check:brand green. Owed to QA/browser: live permission outcomes, device switching, countdown/flash timing feel, mirror WYSIWYG, track-light check (headless env has no camera). Theme (`settings.theme`) and full a11y sweep remain P4; the booth screens currently use the light palette of the app shell. Skipped: track-ended recovery and bitmap `close()` (bounded ≤8 session images, GC handles them).

**1b. Layout Engine & Compositor** (`typescript-pro`) — owns `lib/compositor.ts`, `lib/layouts.ts`, `lib/filters.ts`:
move sync helpers from store into `lib/layouts.ts` (same signatures), implement all 6 presets + polaroid (single slot, thick bottom padding, white frame default) + custom, `render()` per ADR-0002 (background union incl. 5 patterns, frame styles incl. film sprockets, zIndex-sorted elements, cover-crop + slot transform, footer with `resolveBrandTokens`, dateStamp YYYY-MM-DD), `applyFilter` with Safari pixel fallback, `FILTER_CSS` strings.
**Accept:** node:test for `suggestedPhotoCount`, `syncSlots` (add/remove/regenerate preserving other elements, reading order), storage validation; compositor verified by a build-time smoke (render default design into offscreen canvas via jsdom-free check is impossible in node — instead QA-phase browser check + agent's manual dev-server screenshots at 1x and 2x proving identical geometry).

> **Status (P1b, done 2026-12-07):** new `lib/geometry.ts` (pure: `coverSourceRect`, `containRect`, `gradientLine`, `footerMetrics`, `formatDateStamp`, `normalizeScale`), `lib/compositor.ts` + `lib/compositor/{background,frame,elements,shapes}.ts`, refined `lib/layouts.ts` (`slotRect`/`slotRects` exported, adaptive rows, footer band clearance; existing exported names unchanged), `lib/filters.ts` (one op stack → `FILTER_CSS` + compiled 3×4 matrices, `ctx.filter` fast path + per-pixel Safari fallback), `lib/imageCache.ts` (`preloadDesignImages`/`getCachedImage`). Presets retuned to fill: vertical/horizontal 4:3 slots (four 568×426 slots on the default 600×1800 strip), square 2×2/2×3 grids, polaroid square + 96px caption band. Gates: 62 tests pass (27 existing + 35 new), build/lint/check:brand green; compositor also smoke-rendered against a stub canvas (all backgrounds × frames × 1x/2x, every element type, both filter paths, cache miss/hit) — browser-visual QA still owed in P5. Assumptions: `applyFilter` filters pixels already drawn (draw first, then call; `ctx.filter` path snapshots/restores); `PhotoSlotProps.offsetX/offsetY` are design-px pans of the source window, clamped, positive = reveal right/bottom; callers await `document.fonts.ready` + `preloadDesignImages(design)` before the final export — `render()` is sync and never throws on missing images; `syncSlots` reserves a footer/date band so footer text never lands on a slot.

**1c. Design Maker basics** (`frontend`) — owns `features/designer/**` (contract-first; preview wired to compositor as soon as 1b lands in the same window):
editor layout (toolbox sidebar / canvas center / properties + layers panel), canvas presets (strip/postcard/square/custom w+h), backgrounds (solid, gradient angle+stops, 5 patterns, image upload), frame editor, add/edit text (8 fonts from `lib/fonts.ts`, size/color/weight/align/letterSpacing/outline/shadow), stickers (curated emoji set + image upload), shapes (rect/circle/star/heart/line, fill+stroke), photoSlot add/drag/resize, interactions: drag, resize handles (8), rotate handle, snap-to-grid + alignment guides, lock, duplicate, delete, layer reorder (up/down + list), keyboard: Delete, Ctrl+Z/Y, Ctrl+D, arrows nudge (shift = 10px). Undo/redo via store (≤50).
**Accept:** build/interaction manual script; undo depth test; all element types creatable/editable; check:brand green (no literals).

> **Status (P1c, done 2026-12-07):** `src/features/designer/**` (23 files) + `pages/DesignerPage.tsx` mounted. Pure + tested: `transform.ts` (rotation math), `resize.ts` (8-handle math, opposite edge/corner pinned in world space under rotation), `snap.ts` (grid + alignment to canvas centre and other elements' edges/centres), `keyboard.ts` (undo/redo, duplicate, delete, arrows, input-focus suppression) — 30 new node:test cases, incl. the undo-depth check for the store's 50-snapshot cap. UI: `EditorCanvas` (compositor at contain-fit display scale × min(DPR,2), rAF-throttled, `photos=[]`; DOM overlay for selection, 8 handles, rotate knob, guide lines; pointer drag/resize/rotate, Shift = 15°), `Toolbox` (add text/sticker/shape/image/slot; presets + validated custom size 200–3000), `PropertiesPanel` (per-type fields: 8 fonts, outline/shadow, sticker grid, shape, slot crop, lock, duplicate/delete), `BackgroundPanel`, `FramePanel`, `LayersPanel` (z-desc, reorder/lock/delete), mobile tabs below the container breakpoint. Element edits are staged in a local draft and flushed once per gesture, so one drag or slider sweep = one undo step. Gates: 103 tests pass (30 designer cases), build/lint/check:brand green.
> Assumptions: (1) canvas resize keeps absolute element positions, no auto-scale (stated in the UI); (2) overlay hit-testing = one transparent DOM button per element (zIndex-sorted) + DOM handles, so selection/rotation needs no manual hit math; rotation is about the element centre and handles follow it; (3) snapping: alignment beats the grid per axis, `SNAP_THRESHOLD` = 10 design px, grid = 10 design px; resize rounds to 1 px (guides are drag-only); rotated elements snap by their unrotated box; (4) lock blocks canvas gestures, keyboard nudge/delete and layer reorder, but properties fields stay editable so the element can be unlocked; (5) slot add/remove calls `setPhotoCount` (keeps `photoCount === slot count`) then restores the authored slot geometry — a count change resets store history, and the compositor still maps photos by reading order, so hand-reordered slots receive photos by position; (6) design-level edits (background/frame/canvas) commit per input event — element history is coalesced, design history is not.
> Open issues: (a) `App.tsx` wraps every route in `main.max-w-3xl`, so the editor can never reach its 3-column `@5xl` (64 rem) container breakpoint — needs a full-width wrapper for `/designer`; (b) store contract gaps: no "change photoCount without regenerating slots" action (hence the two-action slot helper) and `ElementPatch['props']` intersects `StickerProps.src` with `ImageProps.src`, so `src: null` is not expressible (used `''`, falsy for the compositor); (c) compositor text is single-line — the textarea accepts newlines that will not break lines; (d) browser interaction checks (drag/resize/rotate/guides/undo depth) owed to QA; no dev-server pass was run.

### Phase 2 — Templates & persistence (dispatch after P1) — `frontend` (Design Maker owner)
`saveTemplate` thumbnails via `render()` at ~0.15 scale → dataURL; template library page section on Home (grid of starter + user templates, preview via thumbnail or live render); starter templates module: 6 prebuilt (minimal, retro film, kawaii, wedding, party, dark mode) — `footerText: '{{brand}}'`, no literal name; rename/duplicate/delete/import JSON (validated via `validateTemplate`; reject invalid with surfaced error)/export JSON (filename `${BRAND.exportFilePrefix}-templates-YYYY-MM-DD.json`); "Use this template" → applyTemplate → booth flow.
**Accept:** save→reload→load round-trip node:test (storage), import of exported JSON equals original (validated), 6 starters render without errors, `{{brand}}` resolved in preview, check:brand green.

> **Status (P2, done 2026-12-07):** `src/templates/starterTemplates.ts` (6 pure-data starters built through `syncSlots` + `suggestedPhotoCount`), `src/templates/starterTemplates.test.ts` (9 cases: exactly six, pinned ids/names/layouts, `validateTemplate`, `BRAND_TOKEN` footers, slot count vs `suggestedPhotoCount`, decorations above slots, unique element ids, JSON round-trip, starter identity), `features/designer/TemplateThumbnail.tsx` (live `render()` at 0.12 × min(DPR,2), rAF + font/image preload, `WeakMap` cache keyed by the design object + layout identity), `features/designer/TemplateLibrary.tsx` (starter + user grid with use/rename/duplicate/delete/export-one/export-all/import, storage-error banner with dismiss, `role=status`/`role=alert` notices), `features/designer/dialogs.tsx` (native `<dialog>` name/confirm modals: built-in focus trap + Esc), `features/designer/templateLibrary.ts` (`templatesFilename`, `downloadJson`) + test, `pages/HomePage.tsx` mounts the library, `pages/DesignerPage.tsx` gains "Save as template" (flushes the staged element draft first). Starters: Minimal (vertical, white, title + rule), Retro Film (vertical, film frame, date, Bebas Neue title), Kawaii (vertical, dots pattern, dashed pink frame, 2 emoji), Wedding (vertical, cream gradient, double gold frame, date, Playfair title + heart + subtitle), Party (grid-2x2 1200×1200, tri-stop gradient, white frame, title + 2 stars), Dark Mode (vertical, near-black, 4 px frame, date, Poppins title + cyan rule + moon). Every starter keeps `footerText: '{{brand}}'`, and decoration y-positions are derived from the first slot so nothing covers a photo. `features/designer/templateLibrary.test.ts` pins the export filename against `BRAND.exportFilePrefix`. Gates: 126 tests pass (10 new), build/lint/check:brand green.
> Deviations & assumptions: (1) `thumbnail: null` for starters and saved templates — live thumbnails replace the plan's stored dataURL (per task brief), so no image payload ever enters localStorage with a starter; (2) no `updateTemplate` action, so "editing" a saved template = use it → edit → save as a new template (rename/duplicate/delete/export exist); (3) single-template export and export-all share `${prefix}-templates-YYYY-MM-DD.json` — the single file is a one-element array so `importTemplates` round-trips; (4) starter identity is object-based, so an imported copy that reuses a starter id is a normal user template (editable, prefixed React key); (5) "Use template" resets `boothStep` to `settings` before navigating; photos are untouched (the capture flow clears them when a run starts); (6) thumbnails request the design's canvas fonts via `document.fonts.load` before drawing.
> Open issues: the compositor's footer color is fixed `#111827`, so the Dark Mode starter's brand footer is low contrast (a footer-style contract in the compositor would fix it); `saveTemplate` returns only the `Template`, so the library cannot say "in memory only" per save — storage failures surface through `storageError` instead; leaving the designer with unsaved changes is unguarded; browser QA owed for the native-dialog focus trap, live thumbnails, downloads and export→import round-trip.

### Phase 3 — Export & Result (dispatch after P1; may parallel Phase 2) — `frontend` + `typescript-pro` slice
`lib/export.ts` per contract (PNG default; JPEG quality slider 0–1; scale 1/2/3; print sheet 4×6 duplicates); Result page: live preview (compositor 1x), quick-edit panel (layout swap, background/frame tweaks, footer text edit — note: user-entered footer is their content, `{{brand}}` still resolved), download button (default PNG `boothly-strip-YYYY-MM-DD.png`), print sheet button, retake/start-over actions, privacy note display.
**Accept:** exported PNG at 2x matches preview geometry (QA overlay-compare); JPEG quality visibly varies; print sheet has two duplicate strips for strip-aspect designs; filename matches contract; zero console errors.

> **Status (P3, done 2026-12-07):** new `lib/export.ts` (`exportFilename`, `printFilename`, `ExportOptions`, `printSheetLayout`, `exportStrip`, `buildPrintSheet`, `exportPrintSheet`), new `features/result/` (`ResultPreview` compositor preview at 1× with rAF throttling + font/image preload, `QuickEditPanel` with layout presets, background, frame, footer text, date stamp, undo/redo, `ExportPanel` with format / JPEG quality / scale / download / print sheet), `pages/ResultPage.tsx` rewritten (guarded `/result`, Retake → review + `/booth`, Start over → `setPhotos([])` + `/`, privacy note). **Contract adjustment (orchestrator-approved):** the plan's `exportStrip(canvas, format, quality, scale)` was replaced by `exportStrip(design, layout, photos, options)` and `buildPrintSheet(design, layout, photos)` so fonts/images are awaited and the renderer is invoked in one place; `exportFilename` / `printSheetLayout` are split out as pure functions and unit-tested. Print sheet = 1200×1800 white, 60 px margin, 60 px gap; height/width ≥ 2 → two copies (600×1800 → 510×1530 each), other aspects one centered copy; the strip is re-rendered at 2× before fitting so the sheet stays sharp. Footer text edits commit on blur (one undo step per edit, not per keystroke). Gates: 116 tests pass (8 new: filenames + print sheet layout), build/lint/check:brand green.
> Assumptions: (1) switching layout calls `applyLayoutPreset(type)` then `setPhotoCount(photos.length)` (clamped 1–8) so slots match captured photos; the store resets undo history on layout/count changes, so undo/redo covers background/frame/footer/date edits only — a store-contract change would be needed otherwise. (2) JPEG downloads use the `.jpg` extension. (3) Print sheet margins are 60 px (~0.2 in); strips scale to 0.85 and are not stretched. (4) `custom` layout is not offered in quick edits (vertical/horizontal/grid-2x2/grid-2x3/polaroid only).
> Open issues: browser verification owed to QA — blob download after async preload in Chrome/Safari/Firefox, JPEG quality delta, 2× export vs preview overlay compare, print-sheet PDF/printer margins, and the mobile 60vh preview fit. No dev-server pass was run here.

### Phase 4 — UI/UX & Integration (dispatch after P1–P3 merge) — `frontend`
Full flow assembly per brief: Home (hero using `<Logo />`, choose template or blank start, privacy note) → Booth → Review → Result; stepper/progress through flow; cohesive playful identity, light/dark/system theme (Tailwind `dark:` class strategy + settings.theme), loading/empty/error states for every screen (camera errors, storage banner, no-photos guards, import failures), mobile-first responsive 375/768/1440, a11y pass (keyboard nav across panels, visible focus rings, ARIA on icon buttons/sliders/canvas region, `prefers-reduced-motion` disables flash/countdown animations), README architecture section update (keep rename procedure).
**Accept:** full walk-through at 375px with keyboard only; theme toggle persists via settings; every state screen demonstrable; `npm run build` + all gates green.

> **Status (P4, done 2026-12-07):** `src/index.css` is now a semantic palette (`@theme` tokens: page/surface/raised/sunken/ink/line/accent/danger/ok) plus `@custom-variant dark (&:where(.dark, .dark *))`; new `lib/theme.ts` (`resolveTheme`, `nextTheme`, `THEME_ORDER`, `DARK_QUERY`) with 6 node:test cases; `components/stepperSteps.ts` (order + status) with 3 cases. App shell (`App.tsx`): skip link that moves focus by hand (HashRouter would swallow `#main`), sticky header (Logo, nav with `aria-current`, theme toggle), global storage banner, footer privacy note, focus-to-`<main>` on route change, render ErrorBoundary, and a 72rem shell that widens to 104rem on `/designer*`. New components: `ThemeToggle` (light → dark → system, labelled, persists via `setSetting('theme', …)`), `StorageBanner` (role=alert, dismisses via `setStorageError(null)`), `ErrorBoundary`, `ui.ts` button classes; `Stepper` rebuilt as three compact chips with a done state and `aria-current="step"`. Pages: Home hero (`<Logo />`, tagline as the one `h1`, both CTAs, live start summary, privacy note) above the template library; Booth wrapper (48rem, h1, "Leave booth", stepper, SR-only `aria-live` step announcement; the three step components and their one-way transitions untouched); Result (preview left / controls right at `lg`, stacked below, download card first, actions moved into the header, privacy callout); Designer chrome only (breadcrumb + display h1). **Theme:** the effect applies `dark` + `color-scheme` before paint with `useLayoutEffect` (no flash — `loadInitial()` already ran in `main.tsx`), listens to `matchMedia` only while `system`. Because `features/**` still hardcodes Tailwind's literal light classes, `index.css` carries a commented, unlayered "theme bridge" repainting those classes to the tokens (the white shutter flash is pinned white, the countdown's white numeral untouched); delete rules as owners adopt `dark:`. **A11y:** one global `:focus-visible` outline (neutralises the features' own rings so there is a single indicator), skip link, one `h1` per page, labelled icon-only controls, reduced-motion reset that keeps countdown/flash state changes. **Responsive:** stepper wraps at 375, booth capped at 48rem, result grid stacks, designer keeps its contain-fit canvas. README: setup/scripts/rename kept, Architecture + Accessibility sections added. Gates: 147 tests pass (9 new), build/lint/check:brand green.
> Deviations & assumptions: (1) the theme bridge restyles another owner's class names from CSS instead of editing their files — flagged for cleanup; (2) route-change focus is skipped on first mount so the header stays reachable; (3) the designer shell widens to 104rem, which keeps its 3-column `@5xl` layout at 1440 but not at 1024 (unchanged from before); (4) Home duplicates the privacy note (hero + footer) deliberately, per the phase brief; (5) button/input outlines use a `line-strong` token tuned to 3:1 on the card surface in both themes (the old gray-300 outline was ~1.5:1); (6) `<main>` takes focus on route changes but its outline is suppressed — it is a landmark, not a control.
> Open issues: the built bundle was exercised in headless Chrome over CDP at 375/768/1440 in both themes — Home, Booth settings, capture without a camera, Review via an upload, Result, the storage banner, the skip link, and the real theme toggle — with no horizontal overflow, exactly one `h1` per page, and no console errors beyond `file://` asset lookups (the dev server port was already serving an unrelated app, so the pass used a static copy of `dist`). Still owed to QA: a screen-reader pass, live-camera permission/countdown timing, actual downloads, and dismissing the banner after a real quota failure. `features/designer/TemplateLibrary.tsx` still renders its own storage banner, so Home shows two `role=alert` banners on a storage failure (CR: drop the local banner once the shell owns it). The bridge should be deleted per feature as `dark:` variants land.

> **Re-theme (approved design change, 2026-12-07):** app chrome restyled to the sweet-and-cozy soft-pink look; the six starter templates were not touched. Tokens — light: `page #FFF4F7 · surface #FFFFFF · raised #FFE6EE · ink #3F2630 · ink-muted #845C6B (tuned from #8A6170 for AA on raised) · line #F5CBD8 · line-strong #B87C90 (3:1) · primary #F7BFD2 · action #C81E4A (hover #A91539) · focus #C81E4A`; dark: `page #221318 · surface #2C1A21 · raised #39222B · ink #FCE9F0 · ink-muted #CFA6B4 · line #4B2E39 · line-strong #8A6373 · primary/action #F4A9C0 with #2C1A21 ink (8.8:1) · focus #F4A9C0`. Fredoka for `h1/h2` and the logo lockup, Inter for body/controls; `rounded-2xl` cards, `rounded-full` controls, pink-tinted `--shadow-soft`, reduced-motion-safe hover lift. The feature bridge is now theme-agnostic (only the white shutter flash stays `.dark`-scoped): it repaints feature surfaces/ink/lines/shadows, maps status colors, pills `.bg-gray-900` primaries, and tints the layers-panel selection. `BRAND.themeColor` → `#FFF4F7` (`dist/index.html` + manifest verified). Headless pass at 375/768/1440 in both themes: no overflow, one `h1`/page, action text 5.61:1 light / 8.84:1 dark, focus 5.2:1 / 9.6:1, danger 6.2:1 / 7.7:1; theme toggle still persists. Gates: 151 tests, build/lint/check:brand green. CRs: feature cards/inputs/secondary buttons keep their own `rounded-md/lg` (re-radiusing shared classes is unsafe); canvas selection + snap guides keep sky/fuchsia for contrast over artwork; the favicon asset is still violet.

### Phase 5 — QA (last; dispatch `tester`) — bugs routed back to owning agent via me
Full-flow tests at 375/768/1440; photoCount 1, 4, 8 each produce correct strips; layout change mid-flow keeps photos; permission-denied path; template save/load round-trip + import/export round-trip; exported PNG (2x) matches preview; undo/redo across all element types; camera-track leak check after leaving booth (devtools media indicator); console error sweep (Chrome + Firefox + Safari if available, else document); `{{brand}}` resolved everywhere; 60-second default-flow acceptance run (open → defaults → download strip, stopwatch).
**Accept:** QA report with repro steps + owning agent per bug; fixes dispatched by me; re-verify before done.

---

## Acceptance criteria → phase mapping

| Brief criterion | Proven in |
|---|---|
| Landing → downloaded strip < 60s with defaults | QA Phase 5 (timed run) |
| Count/countdown/interval/layout/design adjustable before & after shooting | P1 settings panel + P3 quick-edit |
| Design Maker output applies to real photos + exports | P1c→P1b compositor reuse + P3 export |
| No console errors; Chrome/Safari/Firefox | Phase 5 sweep |
| Photos never leave device (stated in UI) | Global constraint + P1/P3 privacy copy |
| Runnable project + README (setup/scripts/architecture) | P0 README exists → P4 architecture section |

## Assumptions to confirm before dispatch (flag now, cheap to change in plan)

1. Result + quick-edit are **one route** (`/result`), not a separate customize page.
2. `BoothSettings` gains `soundEnabled` + `theme` (spec additions, persisted).
3. Built-in stickers = curated **emoji glyphs** (shapes cover SVG figures); no bundled sticker assets.
4. Photos are session-only (cleared on refresh) — privacy + quota; a "keep last session" feature can come later.
5. Upload fallback accepts ≤8 images, downscaled to ≤1600px on the long edge.
6. Compositor is verified by browser QA + screenshots, not node unit tests (no canvas in Node without a new dependency).
7. Filter strings are pinned in plan, tuned by QA if a preset looks wrong.

## Self-review (done at write time)

- **Spec coverage:** every brief bullet maps to a phase task or a pinned contract — camera states/selector/mirror/filters/sequence/review/upload (1a), layouts/slots/crop/preview/invariant (1b + store), export formats/print (P3), design maker backgrounds/frame/elements/interactions/undo/presets (1c), templates incl. 6 starters + import/export (P2), flow/theme/a11y/states/stepper (P4), QA matrix incl. all named checks (P5), acceptance mapping table present.
- **Type consistency:** `syncSlots`/`suggestedPhotoCount`/`render`/`applyFilter`/storage `Result` signatures referenced identically across store, compositor, and phase tasks.
- **Invariant ownership:** Layout Engine named as enforcer; store actions are the funnel; unit tests pin it.
- **Review Focus:** all five failure modes have owning checks (listed inline).
- **Proportion:** plan ≈ 3× brief (contracts are the deliverable); step-level detail is delegated per phase at dispatch, derived from these contracts.

> **Status (P5, QA, done 2026-12-07):** gates green on the final tree: 147/147 tests, build, oxlint, `check:brand`; new `scripts/qa/static-audit.mjs` (20 post-build checks: dist title/meta/manifest, privacy note in bundle, no unresolved token in HTML, no debug logs/TODO, brand literals, dependency allowlist) committed as `5e2824f` (`test: QA verification scripts`). Built `dist` served on :4321 and HTTP-verified: `/` 200 with brand title/meta/OG/theme-color/manifest and zero `{{brand}}`; `/manifest.webmanifest` 200 JSON with brand values; `/result` and `/designer` return the identical shell (HashRouter); JS/CSS 200. Static verification cited in the QA report (guard `App.tsx:21-24,120-127`; track cleanup `useCamera.ts:152-198` + `BoothPage.tsx:29-31`; invariant `store:126-133,191-217`; export clamps `export.ts:137-141`; storage try/catch `storage.ts:64-112` + single shell banner `App.tsx:108`; 6 starters; 50-snapshot history; token resolution `compositor.ts:66`/`elements.ts:106`; skip link, one h1/page, aria-current, labels, focus-visible, reduced motion; no console.log/TODO). Node probes confirmed counts 1/4/8 stay in sync, 4 photos survive a grid-2x3 switch, undo/redo across add/update/reorder/remove, template JSON import/export round-trip, and all six starters apply with `photoCount == slot count`.
> Bugs filed (not fixed here, routed by orchestrator): **Medium (needs touch confirmation)** designer drag/resize/rotate has no `touch-action: none` (`EditorCanvas.tsx:271-341`), so page scroll can cancel pointer gestures on phones; **Low** `#/designer/:templateId` ignores its param while README advertises it (`App.tsx:129`, `DesignerPage.tsx:32,144`); **Low** `validateTemplate` accepts duplicate slot ids and unbounded canvas/columns (1e9 passes) (`storage.ts:199-230`), so imported JSON can attempt huge canvases and break photo-to-slot mapping. Observations: uploads smaller than `photoCount` leave grey placeholder slots; Polaroid on the default 600×1800 canvas centers a 552² slot (y 576–1128) instead of a thick bottom caption band; README says "no network calls at runtime" but loads Google Fonts.
> Acceptance matrix: 9 PASS (automated), 9 MANUAL-OWED (camera/browser/print), 0 FAIL. The 40-step manual browser script (permissions allow/deny/no-device/in-use, device switch, mirror, filters, countdown/flash/sound/reduced-motion, counts 1/4/8, single/all retake, layout mid-flow, upload-only, template save→reload→load, JSON round-trip, PNG 2×/3× overlay, JPEG delta, print sheet, undo/redo all element types, themes, 375/768/1440 overflow, keyboard, screen reader, camera light off, Chrome/Firefox/Safari console sweep, timed <60 s default run) is in the QA report. To reproduce the served build: `npm run preview -- --port 4321 --strictPort` (5173 is an unrelated app).