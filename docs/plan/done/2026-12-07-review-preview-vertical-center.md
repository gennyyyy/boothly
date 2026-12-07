# Review: vertically center the big preview

> Bounded change. Confirmed with user 2026-12-07.

**Goal:** The large selected-template preview sits vertically centered beside the template selector at `md` and up, whatever the template's aspect ratio. Today a square template hugs the top with blank space below while the selector column runs taller.

**Architecture:** One layout change in `ReviewStep`. No behavior, store, thumbnail, or data changes.

## Confirmed decisions

- Center the big preview vertically within the review grid row (`md:self-center` on the preview cell).
- Short previews (square/wide) center against the taller template list.
- A tall strip preview (e.g. 1:3) defines the row height and the template list stays top-aligned beside it; no scaling or max-height is introduced.
- Phones keep the current stacked layout (preview then selector); the change applies at `md` only.

## Files

- Modify: `src/features/booth/ReviewStep.tsx` — add `md:self-center` to the preview div's classes (`mx-auto w-full max-w-[320px] md:mx-0 md:self-center`).

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- Manual: with a square starter (Party) the big preview is vertically centered beside the card grid at `md`+; switching to a tall starter (Minimal) leaves the selector top-aligned; phone layout unchanged.
