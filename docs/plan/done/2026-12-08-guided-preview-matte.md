# Guided preview: remove the white matte around the template

> Bounded UI fix. Confirmed with user 2026-12-08: the white border is only in the live guided preview, not in downloads.

**Goal:** The guided designer's live preview shows the selected template background edge-to-edge, with no white card padding around it. The template renderer and downloads are unchanged.

## Change

- `src/pages/GuidedDesignerPage.tsx`: the preview wrapper loses its white matte — remove `bg-surface` and `p-3`; keep `rounded-2xl border border-line shadow-soft` and add `overflow-hidden` so the canvas corners clip to the card.
- `src/features/designer/guided/Preview.tsx`: the host wrapper no longer caps at `max-w-[22rem]`; use full column width (`block w-full`) so the canvas reaches the card edges.

## Out of scope

Review picker cards, Result preview, print/download output, background logic, fit logic.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- Manual: in the guided wizard, every background (solid, gradient, dots) reaches the preview card's border; the captured screenshot's white band is gone; the card keeps its rounded border/shadow; preview sizing/columns unchanged otherwise.
