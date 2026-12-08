# Draggable footer in the guided designer

> Bounded feature, confirmed with user 2026-12-08: footer free-drags, clamped to the canvas; date stamp stays fixed. Extends the title-drag work.

**Goal:** On the guided designer's Text step, the footer text can be dragged (pointer/touch) or nudged (arrow keys) anywhere inside the template, with a Reset footer position action, and the chosen position is baked into the design used by preview, booth, and download.

**Architecture:** `StripDesign` gains optional `footerPosition?: { x: number; y: number }` (baseline center, design coordinates). Omitted = today's bottom-anchored footer, so every existing template renders unchanged (additive, no migration). The guided config tracks `footerOffsetX/Y`; the builder converts non-zero offsets into a clamped `footerPosition`. `fitDesign` treats a positioned footer as content (no reserved text band) so the output stays tight. The preview reuses the title's drag machinery for a second overlay.

## Tasks

### Task 1: Core render support (`footerPosition`)

**Files:** `src/types/design.ts`, `src/lib/storage.ts` + `storage.test.ts`, `src/lib/compositor.ts`, `src/lib/fit.ts` + `fit.test.ts`, `src/lib/layouts.ts` + `layouts.test.ts`

1. `StripDesign` gains `footerPosition?: { x: number; y: number }` with a comment: baseline center in design space; omitted = bottom-anchored.
2. `validateDesign`: if present, require a record with finite `x`/`y` in `0..4000`; include it in the returned design only when present (old payloads unchanged).
3. `drawFooter` (compositor): footer text draws at `design.footerPosition?.x ?? centerX` and baseline `design.footerPosition?.y ?? metrics.footerBaseline`; the date stamp keeps its current bottom-anchored baseline.
4. `fitDesign`: include the positioned footer in content bounds using a heuristic box (no canvas in pure code): `fontSize = canvasWidth * FOOTER_FONT_RATIO`; width `min(canvasWidth * 0.9, text.length * fontSize * 0.62)` centered on x; top `y - fontSize * 1.2`. When `footerPosition` is set, the footer text band is NOT reserved: clearance uses `hasFooter = false` (date band still reserved when `dateStamp`). Translate `footerPosition` by the same shift as elements. Mark the heuristic with a `ponytail:` comment.
5. `slotRects`: the bottom footer band is reserved only when the footer is bottom-anchored (`design.footerText` non-empty AND `design.footerPosition === undefined`); a positioned footer frees the slots to use the full height. Existing designs (no position) behave identically.
6. Tests: storage round-trip with position; invalid position rejected; absent stays absent. fit: positioned footer at top is inside the fitted canvas; fitted height with a positioned footer is smaller than with the same footer bottom-anchored (band no longer reserved); position shifts with elements. layouts: with a positioned footer the last slot's bottom is greater than with the same design's bottom-anchored footer.

**Done when:** `npm test`, `npm run build`, `npm run lint` pass. No commit/staging.

### Task 2: Guided config, builder, drag overlays, reset

**Files:** `src/features/designer/guided/config.ts` + test, `buildDesign.ts` + test, `Preview.tsx`, `steps.tsx`, `src/pages/GuidedDesignerPage.tsx`

1. `GuidedConfig` gains `footerOffsetX: number; footerOffsetY: number` (default 0/0); actions `{ type: 'moveFooter'; dx; dy }` and `{ type: 'resetFooterPosition' }`; reducer mirrors the title rules (finite deltas, preserve on other actions, reset clears).
2. Builder: `fontSize = canvasWidth * FOOTER_FONT_RATIO`; when either offset is non-zero, set `footerPosition = { x: clamp(canvasWidth/2 + offsetX, 8, canvasWidth - 8), y: clamp(canvasHeight - layout.padding + offsetY, fontSize + 8, canvasHeight - 8) }`; zero offsets leave it undefined.
3. `Preview`: reuse the title drag machinery for a footer overlay when a new `footerEditable` prop is true, the footer text is non-empty, and `onMoveFooter` is passed. Overlay rect comes from the fitted design's `footerPosition` (or its bottom-anchored default) with the same heuristic width; `aria-label="Move footer: drag or use arrow keys"`. Clamp deltas against the reference design's bounds (x `8..canvasWidth-8`, y `fontSize+8..canvasHeight-8`).
4. `TextStep`: a `Reset footer position` button next to the title reset.
5. `GuidedDesignerPage`: `footerEditable={step === 2}`, `onMoveFooter={(dx, dy) => dispatch({ type: 'moveFooter', dx, dy })}`.
6. Tests: reducer accumulation/ignored non-finite/reset/preserved by other actions; builder sets the clamped position only for non-zero offsets, clamps all edges, and leaves it undefined at 0/0.

**Done when:** `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass; manual drag/nudge/reset verified in a browser (desktop + touch).

## Out of scope

Moving the date stamp, snapping in guided mode, advanced-editor footer UI, per-element footer styling.
