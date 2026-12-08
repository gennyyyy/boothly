# ADR 0008 — Template output auto-fits its content; the design canvas stays a reference

- **Status:** Accepted (pending implementation)
- **Date:** 2026-12-08
- **Deciders:** Lead Architect
- **Spec:** Confirmed with user 2026-12-08; plan `docs/plan/2026-12-08-content-fitted-templates.md`
- **Related:** ADR-0002 (single renderer), ADR-0003 (store/design state), ADR-0006 (slot geometry owns photo count), ADR-0007 (guided designer)

## Context

`syncSlots` fits the authored slot grid into a fixed `canvasWidth × canvasHeight` and centers it. When the grid's aspect/count does not match the canvas, the leftover becomes dead bands: measured today, a 1-up vertical strip leaves 694/710 px top/bottom, a 2×2 postcard leaves 303/337 px, while a 4-up strip leaves only 88/104 px. The user asked for the template shape to respond to its internal components so those empty spaces are impossible.

The stored canvas cannot simply be mutated to the content bounds: slot generation (`slotRects`) depends on `canvasWidth/Height`, so shrinking the canvas changes the next slot grid, which changes the bounds again — repeated edits drift and jump. Templates are also absolute-coordinate designs; translating elements in storage would require migrating saved templates and would make undo/history depend on fit timing.

## Decision

- **The rendered output is a content-fitted viewport.** A pure `fitDesign(design, layout): StripDesign` computes the rotated bounding box of every element, sets
  `width = contentWidth + 2 × padding`, `height = padding + contentHeight + footerClearance`
  (`footerMetrics(...).clearance` for the fitted width), translates elements into the new viewport, and clamps to 200–4000 px. Padding, title band, and the footer/date band are intentional and preserved; unused bands cannot exist because the shape is the content's bounding box.
- **`render()` fits by default.** Every rendered surface — starter/library cards, Review picker previews, guided wizard preview, result preview, downloads, and print sheets — becomes tight automatically, with no stored-data change and no migration. `render(..., { fit: false })` opts out.
- **`canvasWidth/Height` remain the reference design space** used by slot generation and element coordinates. They are no longer the output dimensions when content does not fill the canvas.
- **The advanced editor opts out** (`fit: false`) to keep stable pointer/overlay coordinates and avoid mid-drag origin shifts. Its header shows the fitted **Output W × H** so the trimming is visible. Power users keep a predictable reference canvas; every template they apply, save, or download is still tight.
- **Print sheets use the fitted dimensions** for `printSheetLayout`, while `render` supplies the fitted pixels. A tightened strip keeps its actual aspect; a 1-up becomes a single centered print.
- Fit is idempotent: fitting an already fitted design returns the same dimensions and zero translation.

## Alternatives considered

- **Mutate stored designs to the content bounds** — circular slot regeneration, drift, migration, and jumpy undo. Rejected.
- **Scale/reflow slots to fill a fixed canvas** — changes slot aspect ratios, crops photos harder, cannot account for decorations, and loses print intent. Rejected.
- **Curate today's layouts only** — smallest change, but any future template can reintroduce gaps. Rejected by the "all templates" requirement.
- **Fit the advanced editor too** — requires offset-aware gestures/overlays and shifts the canvas mid-drag. Deferred; the reference workspace with an output-size hint is the accepted compromise.

## Consequences

- **Positive:** the empty-space guarantee is structural, not curated; no schema or storage migration; one implementation point (`render`) fixes every surface; previews/downloads match.
- **Negative:** output dimensions vary by content (a 1-up strip is roughly 600×540, a 4-up strip ~600×1700, a 2×2 postcard ~1200×1260), so exact 2×6/4×6 print sizes are no longer guaranteed. Named "strip"/"postcard" presets describe the reference canvas, not the downloaded size.
- Footer font size follows the fitted width (`FOOTER_FONT_RATIO`), so narrow outputs get smaller footer text; this is consistent with the existing geometry rule.
- Custom designs that relied on intentionally empty canvas margins lose them; that is the requested behavior.
- The editor's reference canvas and the output can differ; the header hint is the contract.
