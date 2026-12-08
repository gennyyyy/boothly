# Content-Fitted Template Output Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make every rendered template output a tight bounding box of its internal components (slots, text, decorations) plus intentional padding and footer band, while keeping the stored design canvas as a stable reference coordinate space.

**Architecture:** A pure `fitDesign(design, layout)` translates elements into a content-bounding viewport and returns a new design. `render()` fits by default, so previews, thumbnails, downloads, and print sheets all trim automatically. The advanced editor opts out (`fit: false`) to keep a stable reference workspace and displays the fitted output size. No schema, storage, template-data, or layout-generation changes.

**Tech Stack:** existing compositor + pure `node:test`; no new dependencies.

**Spec:** `docs/adr/0008-content-fitted-templates.md`. Related: ADR-0002, ADR-0006, ADR-0007.

## Global Constraints

- No new dependencies; no changes to `canvasWidth/Height` storage semantics, template data, starter data, guided config/builder, or slot generation.
- `render()` remains the single drawing path (ADR-0002); fit happens before drawing, not in each caller.
- Padding (`layout.padding`), title band, and the footer/date band are intentional and preserved; only unused canvas area is removed.
- Shared worktree: do NOT commit or stage anything; do not touch files outside each task's list.
- Tests are pure `node:test`; rendering is DOM-only, so render integration gets manual acceptance.

## Review Focus

1. **Rotated elements are measured by their rotated AABB, not their stored box** — pinned by `fit.test.ts` rotation cases (Task 1).
2. **Fit is idempotent** — fitting a fitted design must return identical dimensions and coordinates (Task 1).
3. **The footer band is reserved, never overlapped** — height must include `footerMetrics(width, …).clearance` for footer/date states (Task 1).
4. **Degenerate/oversized content does not collapse or explode the output** — empty design falls back unchanged; dims clamp 200–4000 (Task 1).
5. **Editor overlays stay aligned** — the editor renders with `fit: false`, so scale and element coordinates keep their existing reference (Task 3 manual).
6. **Print sheets use the fitted dimensions** — two-up decisions and scaling follow the tight output, not the stored canvas (Task 2 code, manual print check).
7. **Previews and downloads agree** — both use `render()`'s default fit (Task 4 manual).

---

### Task 1: Pure content-fit module

**Files:**
- Create: `src/lib/fit.ts`
- Test: `src/lib/fit.test.ts`

**Interfaces:**
- Consumes: `StripDesign`, `LayoutConfig`, `footerMetrics`; no React/store.
- Produces (Task 2 and 3 depend on it):

```ts
export const MIN_FITTED_SIZE = 200
export const MAX_FITTED_SIZE = 4000
export function fitDesign(design: StripDesign, layout: LayoutConfig): StripDesign
```

Algorithm:
1. If `design.elements.length === 0`, return `design` unchanged (strict identity).
2. Compute each element's rotated AABB: corners of `{x,y,width,height}` rotated around the element centre by `rotation` degrees; take min/max. Union all.
3. `padding = max(0, layout.padding)`.
4. `width = clamp(round(contentWidth + 2*padding), MIN, MAX)`.
5. `hasFooter = design.footerText.trim() !== ''`, `hasDate = design.dateStamp`; `clearance = footerMetrics(width, MIN_FITTED_SIZE, padding, hasFooter, hasDate).clearance` (clearance is height-independent).
6. `height = clamp(round(contentHeight + padding + clearance), MIN, MAX)`.
7. `shiftX = round(padding - minX)`, `shiftY = round(padding - minY)`; return a new design `{ ...design, canvasWidth: width, canvasHeight: height, elements: design.elements.map(e => ({ ...e, x: e.x + shiftX, y: e.y + shiftY })) }`. Widths/heights/rotations/zIndex/ids unchanged.

- [ ] **Step 1: Write `fit.test.ts` FIRST** (observed failing — module missing), covering:
  - a realistic 4-up vertical design built with `syncSlots`: every element's min x/y equals `padding` after fit; `canvasWidth === contentWidth + 2*padding`; no element exceeds the fitted canvas; bands are gone;
  - a 1-up vertical design: fitted height is far below 1800 and above the slot height + padding;
  - a 90°-rotated 200×50 element: fitted content uses the 50×200 rotated bounds;
  - footer-only, date-only, and footer+date heights each exceed the no-footer height and match `footerMetrics(...).clearance` math;
  - idempotence: `deepEqual(fitDesign(fitted, layout), fitted)`;
  - empty elements returns the same object reference;
  - tiny content clamps to 200×200; a 5000-wide element clamps width to 4000;
  - fitting does not mutate the input design.
- [ ] **Step 2: Run `node --test src/lib/fit.test.ts` — FAIL.**
- [ ] **Step 3: Implement `fit.ts`** per the algorithm. Keep all helpers local; no DOM.
- [ ] **Step 4: Run the file — PASS; `npm run lint` — PASS.**
- [ ] **Step 5: Report; do not commit.**

---

### Task 2: Render + print sheet use the fitted design

**Files:**
- Modify: `src/lib/compositor.ts`
- Modify: `src/lib/export.ts`

**Interfaces:**
- Consumes: `fitDesign` (Task 1).
- Produces: `render(design, layout, photos, { scale?, fit? })` where `fit` defaults to `true`; existing callers keep working.

Changes:
1. `compositor.ts` — extend the options type to `{ scale?: number; fit?: boolean }`. At the top of `render`, `const source = opts.fit === false ? design : fitDesign(design, layout)`; use `source` for canvas dimensions, background, frame, element order, photo-slot mapping, and footer. `fit: false` is byte-for-byte the old path.
2. `export.ts` — in `buildPrintSheet`, compute `const fitted = fitDesign(design, layout)` and pass `fitted.canvasWidth`/`fitted.canvasHeight` to `printSheetLayout` instead of the stored `design.canvasWidth/Height`. The existing `render(design, layout, photos, { scale: PRINT_RENDER_SCALE })` already produces the fitted strip.
3. No other call-site changes in this task; default fit automatically applies to previews/thumbnails/exports.

- [ ] **Step 1: Implement the two changes.**
- [ ] **Step 2: Run `npm test`, `npm run build`, `npm run lint` — PASS.** Existing pure export tests must stay green (printSheetLayout's own signature is unchanged).
- [ ] **Step 3: Report; do not commit.**

---

### Task 3: Editor opt-out, output-size hint, glossary

**Files:**
- Modify: `src/features/designer/EditorCanvas.tsx`
- Modify: `src/pages/DesignerPage.tsx`
- Modify: `GLOSSARY.md`

Changes:
1. `EditorCanvas.tsx`: pass `{ scale: renderScale, fit: false }` to `render` so the editor canvas and its DOM overlay keep the stored reference coordinates (no gesture/overlay changes).
2. `DesignerPage.tsx`: import `fitDesign`; compute `const fitted = fitDesign(preview, layout)`; extend the header hint to show `Output {fitted.canvasWidth} × {fitted.canvasHeight} px` alongside the existing reference dimensions.
3. `GLOSSARY.md`: add two entries:
   - **Reference canvas** — the stored `canvasWidth/Height` design space used by slot generation and element coordinates.
   - **Fitted canvas** — the content-bounding-box output produced by `render()`; what previews and downloads show.

- [ ] **Step 1: Implement the three edits.**
- [ ] **Step 2: `npm run build`, `npm run lint`, `npm test` — PASS.**
- [ ] **Step 3: Manual acceptance (dev server):**
  - The advanced editor still shows the reference canvas; selection, drag, resize, rotate, and snapping are unchanged; the header shows a smaller/larger Output size.
  - `/designer` guided preview is tight; choosing 1 photo on Strip no longer shows huge bands.
  - Starter/library cards and Review picker previews are tight; `/result` preview and download dimensions match.
  - Print sheet for a tightened 4-up strip still yields the expected copies; a 1-up yields one centered copy.
- [ ] **Step 4: Report files + manual results; do not commit.**

---

### Task 4: Whole-plan verification

- [ ] **Step 1:** `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` — all exit 0.
- [ ] **Step 2:** `git status` — only this plan's files changed by us; other agents' work untouched.
- [ ] **Step 3:** Manual matrix on a fresh profile: 1-up strip, 4-up strip, 5-up strip, 2×2 postcard, 2×3 postcard, square 2×2 — each preview has no dead bands beyond padding/footer; download dimensions match `fitDesign`; footer text sits inside its band; title/decorations are not clipped.

## Out of scope

Fitting the advanced editor viewport itself (offset-aware gestures deferred), standard print-size guarantees (dimensions now vary), schema/storage migration, slot reflow/aspect changes, changing padding/footer/title conventions.
