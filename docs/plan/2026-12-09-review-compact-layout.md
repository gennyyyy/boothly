# Review step: compact layout

> Bounded change. Confirmed with user 2026-12-09.

**Goal:** Rework the Review step of the booth (`src/features/booth/ReviewStep.tsx`) so the strip preview, filter picker, photo retake thumbs, and Continue action are all visible without scrolling on tablet/desktop. Filters and photos get compact treatments.

**Architecture:** Layout-only change in `ReviewStep` plus a compact restyle of `FilterPicker` (only mounted in Review). No store, type, storage, compositor, or behavior changes. No new dependencies.

## Confirmed decisions

- Tablet/desktop first; phones keep a tighter stacked version.
- Tapping a photo thumbnail retakes that photo: the whole thumb is the button with a small always-visible "Retake" chip. No separate per-photo button row.
- Filter swatches shrink (`h-10` → `h-7`), one 7-column row at every width, labels kept for colorblind users.
- Strip preview is height-capped (canvas `max-height: 60vh`, width auto, centered) so a tall strip never pushes controls below the fold.
- Two columns at `md+`: preview left, controls right. DOM order is preview first, so phones stack preview → filter → photos → actions → upload.
- Helper sentence under the Review heading is removed; headings stay but compact.

## Files

- Modify: `src/features/booth/ReviewStep.tsx`
- Modify: `src/features/camera/FilterPicker.tsx`

## Implementation notes

- `ReviewStep`: wrapper grid `md:grid md:grid-cols-2 md:items-start md:gap-8` (or similar). Left column holds the existing `previewRef` div. Right column holds filter, photos, actions, upload, status messages. Privacy note stays at the bottom.
- Preview painting effect: change canvas inline styles from `width: 100%; height: auto` to `maxWidth: '100%'; maxHeight: '60vh'; width: 'auto'; height: 'auto'; margin: '0 auto'; display: 'block'` so aspect ratio is preserved.
- `PhotoThumb` becomes the retake control: `<button type="button" onClick={() => onRetake(index)} aria-label="Retake photo N">` wrapping the canvas, with an overlay chip `absolute bottom-1 right-1 rounded bg-black/60 px-1 text-[10px] text-white` reading "Retake". Rely on the global `:focus-visible` outline; no extra min-height needed since the thumb is large.
- Photos grid: `grid-cols-4 xl:grid-cols-6 gap-2`.
- Keep `UploadFallback` component unchanged (it is shared with Capture); only its placement changes.
- Keep status messages (`busy`, "Applying filter…", `filterError`, `notice`) and the privacy note.
- Preserve dark-theme compatibility: keep the existing literal Tailwind classes (`bg-gray-100`, `border-gray-300`, `text-gray-900`) that the `src/index.css` theme bridge repaints. The overlay chip (white on black/60) is theme-safe.

## Revision 2026-12-09 (user feedback)

- At `md+` the columns swap: Filter + Photos on the LEFT, strip preview on the RIGHT. Continue / Retake all / upload / status stay in the right column under the preview.
- Mobile DOM order stays preview → filter/photos → actions/upload. Implement with explicit md placement (`md:col-start-*` / `md:row-start-*`), not DOM reordering.
- Filter swatches are square (`aspect-square`, no fixed height).
- Photo thumbnails are square: canvas intrinsic size square (e.g. 160×160); the existing cover-crop draw already handles it.

## Revision 2 2026-12-09 (user feedback)

- The Filter + Photos container is too horizontal. Narrow the left column so the block reads closer to square: change the md grid template from equal halves to `md:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]` (left controls ≈ 20rem, preview takes the rest). Everything else unchanged.

## Revision 3 2026-12-09 (user feedback)

- Filter and Photos should be "balanced 2×X": each block is a 2-row grid, staying stacked in the left column beside the preview (the "side by side" arrangement).
- FilterPicker: `grid-cols-7` → `grid-cols-4` (7 filters = 2 rows: 4 + 3), row-major so reading order stays natural.
- Photos grid: `grid-cols-4 xl:grid-cols-6` → `grid-cols-4` at every width (≤8 photos = at most 2 rows).
- Left column stays 20rem; no other changes.

## Revision 4 2026-12-09 (user feedback)

- Scale the preview and controls up into the empty space.
- Strip preview canvas `maxHeight: 60vh` → `75vh`.
- Left controls column `minmax(0,20rem)` → `minmax(0,24rem)` so the square filter swatches and photo thumbs grow with it (both are aspect-square / w-full).
- Nothing else changes.

## Revision 5 2026-12-09 (user feedback: empty spaces remain)

Screenshot shows the left controls short and hugging the left edge while the narrow strip floats in a very wide right column. Scale the components up and tighten the composition:

- Photos grid: always exactly 2 rows, row-major, with `ceil(n/2)` columns - inline `gridTemplateColumns: repeat(ceil(photos.length / 2), minmax(0, 1fr))` on a `grid grid-rows-2 gap-2` list. 4 photos → 2 large columns; 8 → 4. Thumbs roughly double in size.
- Left controls column: `minmax(0,24rem)` → `minmax(0,26rem)`.
- Review grid: add `md:mx-auto md:max-w-6xl` so the two columns sit as one centered composition instead of spreading across the page.
- Section headings "Filter" / "Photos": `text-sm` → `text-base`.
- Keep the 75vh preview cap, md placement, square swatches/thumbs, and the Retake chip.

## Revision 6 2026-12-09 (impeccable layout pass)

Layout thesis (Operate mode, incumbent visual world preserved): the strip preview leads; everything that changes it forms one dense, adjacent control rail; the completion action terminates that rail instead of floating under the preview.

- Move the actions block (Retake all / Continue), UploadFallback and status messages from the right column into the left rail, directly under Photos. Delete the now-empty third grid child (and its `md:col-start-2 md:row-start-2` placement).
- Right column track sized to the preview so the pair reads as one group: `md:grid-cols-[minmax(0,26rem)_minmax(0,75vh)]` (keep `md:mx-auto md:max-w-6xl md:items-start md:gap-8`).
- Rail rhythm: `space-y-4` → `space-y-6` between sections (tight heading→grid stays `mt-2`).
- Everything else stays: 75vh preview cap, square swatches/thumbs, 2-row photo grid, Retake chip, privacy note at the bottom.

## Revision 7 2026-12-09 (fit Review on one screen, no page scroll)

Goal: the Review step is fully visible without page scrolling at typical laptop/desktop heights (~800-1080px). Height budget: booth header ≈ 200px, main padding ≈ 48px, footer ≈ 60px.

- `ReviewStep`: the visible `<h2>Review</h2>` becomes `sr-only` - the stepper already names the step - keeping the heading for a11y.
- `ReviewStep`: remove the privacy note at the bottom; it duplicates the app footer's `BRAND.privacyNote`.
- `FilterPicker`: back to a single row of 7 (`grid-cols-7`) instead of 4 columns; saves a full swatch row. Labels stay.
- Photos list keeps the 2-row adaptive grid but gains `max-w-[16rem]` so thumbs stay ≥44px while the rail cannot outgrow one screen.
- Rail rhythm back to `space-y-4` (tight) to buy height.
- Preview canvas cap: `maxHeight: 'min(75vh, calc(100vh - 22rem))'` so the strip shrinks with the viewport instead of forcing scroll.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` all pass.
- Manual at a 1280×800-class viewport: preview, all photo thumbs, filter row, Continue and Retake all visible without scrolling.
- Tapping a thumb enters capture retake for that photo index; Retake all still restarts capture.
- Phone width: stacked order preview → filter → photos → actions → upload; no horizontal overflow.
- Continue still blocks while a filter bake is in progress.
