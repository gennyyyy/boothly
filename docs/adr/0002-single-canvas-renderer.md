# ADR 0002 — Single-canvas renderer, no canvas editing library

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** Lead Architect
- **Spec:** Photo booth master plan (`docs/plan/done/2026-12-07-photo-booth-master.md`, completed)

## Context

Three subsystems draw the same artifact: the Layout Engine's live preview, the Design Maker's editor canvas, and the Result page's export ("exported PNG must match the preview" is an acceptance criterion). Fabric.js or Konva would power editor interactions but render through their own scene graph — creating a second rendering pipeline that can drift from the export compositor.

## Decision

One pure renderer, no library:

```ts
render(design: StripDesign, layout: LayoutConfig, photos: (ImageBitmap | null)[], opts?: { scale?: number }): HTMLCanvasElement
```

- Pure function on Canvas 2D: no store access, no DOM reads, resolves `{{brand}}` tokens, renders at any `scale` (1 = editor/preview, 2–3 = export).
- The Design Maker reuses it for its preview and thumbnails; editor chrome (selection handles, snap guides, rotation cursor) lives on a separate transparent overlay, in DOM/absolute-positioned elements — never in the exported pixels.
- Interactions (drag/resize/rotate/snap) are computed in design-space coordinates and applied to `DesignElement` values; the renderer stays ignorant of editing.

## Consequences

- **Positive:** preview == export by construction (same function, same code path at any scale); zero new dependencies; the compositor is unit-testable as a pure value→canvas mapping.
- **Negative:** drag/resize/rotate/hit-testing are hand-rolled (~300–400 lines) — accepted, they are well-understood math, and the alternative's dual-pipeline risk is worse.
- Scale-safe rules pinned: patterns tile in design-space then scale; text sizes, strokes, and shadows scale linearly; all coordinates are design-space px divided by `canvasWidth/Height`.
