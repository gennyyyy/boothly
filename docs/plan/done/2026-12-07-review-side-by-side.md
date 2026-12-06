# Review: template selector beside the strip preview

> Bounded change. Confirmed with user 2026-12-07.

**Goal:** In the Review step, put the template selector to the right of the composited strip preview instead of below it.

**Architecture:** Layout-only change inside `ReviewStep`. No store, type, storage, thumbnail, compositor, or behavior changes.

## Confirmed decisions

- Two-column row at `md` and up: strip preview left (existing `max-w-[320px]`), `BoothTemplatePicker` right.
- Phones stack: preview first, selector beneath it.
- The template card grid inside the narrower right column uses 2 columns. `BoothTemplatePicker` is now only mounted in Review, so this does not affect any other surface.
- Photo retake list, upload fallback, notices, and action buttons remain full-width below the row.

## Files

- Modify: `src/features/booth/ReviewStep.tsx` — wrap the preview div and `<BoothTemplatePicker />` in a responsive grid (`md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]`, `md:items-start`), keep the preview centered on phones and left-aligned in its column at `md`.
- Modify: `src/features/booth/BoothTemplatePicker.tsx` — card grid to `grid-cols-2` (from `grid-cols-2 md:grid-cols-3 xl:grid-cols-4`).

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` all pass.
- Manual: at `md`/desktop the template selector sits to the right of the strip preview; on a phone width it stacks below. Selecting a template still updates the preview and Continue still carries the design.
