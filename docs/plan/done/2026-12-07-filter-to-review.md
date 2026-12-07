# Filter moves from Capture settings to Review

> Bounded flow change. Confirmed with user 2026-12-07. Arch sign-off: do not alter the compositor, export, or storage schema.

**Goal:** The photo filter is chosen on the Review step, after capture. Capture and uploads produce raw photos; Review bakes the chosen filter into every photo so the strip preview and download match.

**Build on:** the uncommitted "capture absorbs settings" work already in the tree. Do not revert or edit unrelated modified files.

## Decisions

- Only the Filter picker moves. Photos per strip, Countdown, Time between photos, Auto-advance, and Shutter sound stay on Capture.
- Filter applies to all photos (camera and uploads). Switching filters re-applies from the raw source, never from an already-filtered bitmap, so filters never stack.
- Capture's live preview is unfiltered; capture no longer reads `settings.filter`.
- Persisted `settings.filter` remains the initial Review selection. Storage shape is unchanged.
- The compositor/export contract is unchanged: `photo.bitmap` stays the display/export source of truth.

## Data model

`src/types/design.ts` — `CapturedPhoto` gains `original: ImageBitmap` (unfiltered source; same reference as `bitmap` until a filter is baked). `filter` keeps meaning "filter currently baked into `bitmap`".

## Files

1. `src/types/design.ts` — add `original` to `CapturedPhoto`; update the `filter` comment.
2. `src/features/camera/captureFrame.ts`
   - `drawScaledFrame(source, w, h, { mirror })`: drop the `filter` option.
   - `captureFrame(video, { mirror })`: draw raw; `toCapturedPhoto(canvas)` sets `filter: 'none'` and `original` to the same bitmap.
   - `photosFromFiles(files, limit)`: drop the filter parameter; photos are raw.
   - Add `reapplyFilter(photo, filter): Promise<CapturedPhoto>`: return the photo unchanged when `photo.filter === filter`; otherwise draw `photo.original` into a canvas of `photo.width × photo.height`, run the existing `applyFilter`, `createImageBitmap`, and return `{ ...photo, bitmap, filter }`.
3. `src/features/camera/FilterPicker.tsx` *(new)* — move the filter swatch fieldset (`FILTERS`, `FILTER_LABELS`, `SWATCH`, `FILTER_CSS` import) out of `SettingsPanel`; reads `settings.filter`, writes `setSetting('filter', id)`.
4. `src/features/camera/SettingsPanel.tsx` — remove the filter fieldset and its now-unused constants/imports. Keep every other control and the card.
5. `src/features/camera/useCaptureSequence.ts` — call `captureFrame(videoEl.current, { mirror: current.mirrorPreview })`.
6. `src/features/booth/CaptureStep.tsx` — remove the `filter` style from the live `<video>`; call `photosFromFiles(files, limitOrOne)`.
7. `src/features/booth/ReviewStep.tsx`
   - Render `<FilterPicker />` in its own section (`aria-labelledby` heading "Filter") above the preview/template grid.
   - Call `photosFromFiles(files, limit)` (raw).
   - Re-bake effect: when `photos` exist and any `photo.filter !== settings.filter`, run `Promise.all` over `photos`, applying `reapplyFilter` only to mismatches, then `setPhotos`. Guard with a `cancelled` cleanup so rapid filter switches ignore stale results. While running show a small `role="status"` "Applying filter…". On failure keep the previous photos, set a `role="alert"` notice, and stop.

## Edge cases

- All photos already match `settings.filter`: effect does no work (no loop; `setPhotos` result satisfies the predicate).
- Retake: new raw photo enters the store; the Review effect bakes it with the current filter on arrival.
- Review upload: raw set enters; effect bakes it.
- `reapplyFilter` failure (canvas/ImageBitmap): keep the old bitmap and surface a notice instead of throwing.

## Out of scope

Moving the other photo settings, changing filter definitions, compositor/export changes, storage migration, README rewrites.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` all pass.
- No `settings.filter` read remains in `CaptureStep`/`useCaptureSequence`; no compositor/export file changed.
- Manual: capture 4 → Review → pick Sepia → preview turns sepia and the `/result` download matches. Switch B&W then Sepia → sepia photos, no double-baked look. Retake one photo → current filter re-applies. Upload photos on Review → same filter applies. Capture preview stays unfiltered.
