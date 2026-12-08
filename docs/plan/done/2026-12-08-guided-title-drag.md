# Guided title: free drag inside the template

> Bounded feature. Confirmed with user 2026-12-08: all text everywhere; guided title free-drags, clamped to the canvas; advanced text already drags; footer stays fixed.

**Goal:** On the guided designer's Text step, the title can be dragged (pointer/touch) or nudged (arrow keys) anywhere inside the template, with a Reset position action. The change is local to the guided config, builder, and preview; the renderer and downloads are unchanged.

**Architecture:** `GuidedConfig.title` gains `offsetX/offsetY` relative to the builder's default title placement. The builder applies the offsets and clamps the title inside the reference canvas (8 px margin). The preview derives the fitted title rect from `fitDesign` and overlays a focusable drag handle only on the Text step; drag deltas update the reducer live.

## Tasks

### Task 1 — config + builder offsets

**Files:** `src/features/designer/guided/config.ts`, `config.test.ts`, `buildDesign.ts`, `buildDesign.test.ts`

- `title` becomes `{ text; style; offsetX: number; offsetY: number }`; defaults `0,0`.
- Actions: `{ type: 'moveTitle'; dx: number; dy: number }` (adds finite deltas, ignores non-finite) and `{ type: 'resetTitlePosition' }` (offsets → 0). All other actions preserve offsets; full `reset` clears them.
- Builder: after computing the default title x/y, add offsets and clamp:
  `x = clamp(defaultX + offsetX, 8, canvasWidth - width - 8)`;
  `y = clamp(defaultY + offsetY, 8, canvasHeight - height - 8)`.
  Empty title still emits no element.
- Tests: reducer accumulates/normalizes/reset; builder offset moves the title by the delta, clamps at all four edges, offsets 0 keeps today's default, empty title ignores offsets.

**Done when:** `node --test` for both files, full `npm test`, `npm run lint` pass. No commits/staging.

### Task 2 — preview drag + Text step affordance

**Files:** `src/features/designer/guided/Preview.tsx`, `steps.tsx`, `src/pages/GuidedDesignerPage.tsx`

- `Preview` props gain `titleEditable?: boolean` and `onMoveTitle?: (dx: number, dy: number) => void`.
- Compute `const fitted = fitDesign(design, layout)`; when editable and a `guided-title` element exists, render an absolutely positioned focusable `<button>` over the canvas title rect (percent positions from fitted dims), `aria-label="Move title: drag or use arrow keys"`, `touch-none`, visible focus ring, transparent background (outline only). Host wrapper becomes `relative`.
- Pointer: capture pointer; convert client deltas to design units via `canvas.clientWidth / fitted.canvasWidth`; call `onMoveTitle(dx, dy)` live. Keep drag state in refs so re-renders don't lose it.
- Keyboard: ArrowLeft/Right/Up/Down call `onMoveTitle(±1, …)`; Shift multiplies by 10; prevent default.
- `GuidedDesignerPage` passes `titleEditable={step === 2}` and dispatches `moveTitle`.
- `TextStep`: add a hint (“Drag the title in the preview, or focus it and use arrow keys”) and a `Reset position` button dispatching `resetTitlePosition`.
- No overlay on other steps; footer/other text untouched.

**Done when:** build/lint/test/brand pass; manual: drag/arrow/reset works on desktop and touch, the handle tracks the title, position survives style/text changes, format/layout changes clamp instead of breaking, other steps show no handle.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- Manual checklist above; no changes to compositor, downloads, footer, or advanced editor.

## Out of scope

Footer dragging (compositor-fixed band), snapping/guides in guided mode, multi-line/rich text, advanced-editor changes.
