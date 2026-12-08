# Camera preview matches strip photo framing

> Bounded change. Confirmed with user 2026-12-08.

**Goal:** During capture, the live camera preview is framed exactly like the photo
slot it will fill in the strip: same aspect ratio, centered `cover` crop, mirror
preserved. Today the preview shows the camera's full frame (16:9, or portrait on
phones) while the compositor cover-crops it into 4:3 / square / polaroid slots, so
the preview promises framing the strip does not keep.

**Architecture:** Client-only React/Vite. One pure geometry helper in the layout
engine, one presentational change in the capture step. Capture pixels, store,
compositor, types, and storage are untouched.

## Confirmed decisions

- Preview only. Captured photos stay the full camera frame (long edge ≤ `MAX_PHOTO_EDGE`
  = 1600px, mirror baked as today). Later template switches in Review keep the whole
  frame to crop from.
- The preview follows the design/layout **active at capture time** (default Minimal,
  4:3 slots). Choosing another template in Review still re-crops as it does today.
- The crop is the centered `cover` used by `coverSourceRect` with default slot props
  (`offsetX = 0`, `offsetY = 0`, `zoom = 1`). Slot pan/zoom edited by hand in a custom
  template is not simulated in the preview — accepted ceiling.
- Camera stream constraints and capture resolution are out of scope; a CSS preview
  cannot display capture resolution.

## Contract

`src/lib/layouts.ts` gains:

```ts
/**
 * Width/height of the photo slot at reading order `index` (sort by y, then x — the
 * same order the compositor maps photos in), falling back to `layout.slotAspectRatio`
 * when the design has no usable slot, then to 1.
 */
export function photoSlotAspect(design: StripDesign, layout: LayoutConfig, index = 0): number
```

- Out-of-range `index` clamps to the nearest slot (negative → first, too large → last).
- Non-finite / non-positive index → first slot.
- A slot with non-positive width or height is skipped in favour of the fallback.
- Never returns 0, negative, or NaN.

`src/features/booth/CaptureStep.tsx`:

- Select `design` and `layout` from the booth store.
- `const previewAspect = photoSlotAspect(design, layout, state.index)` — `state.index`
  is the absolute photo index, and equals the retake slot during a retake.
- The preview box gets `aspectRatio: previewAspect` and a width cap of
  `calc(70vh * previewAspect)` (add `max-h-[70vh]` for safety), centered
  (`mx-auto`), keeping `relative overflow-hidden rounded-xl bg-black`.
- The `<video>` becomes `absolute inset-0 h-full w-full object-cover` (from
  `block max-h-[70vh] w-full object-contain`), keeping the mirror transform.
- Countdown/flash overlays stay `absolute inset-0`; they now cover exactly the
  cropped preview.

## Files

- Modify: `src/lib/layouts.ts` — add `photoSlotAspect`.
- Modify: `src/lib/layouts.test.ts` — tests listed below.
- Modify: `src/features/booth/CaptureStep.tsx` — aspect-constrained preview box +
  `object-cover` video.

No store, type, storage, compositor, capture-frame, or dependency changes.

## Tests (`src/lib/layouts.test.ts`, node:test, existing style)

- Default vertical `syncSlots` 4 slots: every index returns the slot's width/height
  (4:3) and is a finite positive number.
- Manually placed slots of different sizes at out-of-array-order positions: index 0
  gets the top slot, index 1 the next by y then x.
- Index clamping: `-1` → first, `99` → last.
- No photo slots: falls back to a custom `layout.slotAspectRatio`; an invalid ratio
  (0 / NaN) falls back to 1.
- Slot with zero width/height falls back to the layout ratio.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass (paste output).
- Manual (camera required, owed to user): default booth preview is 4:3, not 16:9; a
  person at the preview's edge is cut in the Review strip the same way; mirror toggle
  still matches the strip; retake uses the re-shot slot's shape; a Home-chosen square
  template gives a square preview.

## Verification (Lead Architect, 2026-12-08)

- `npm test`: 180 tests, 180 pass, 0 fail — includes the 5 new `photoSlotAspect` tests.
- `npm run build`: `tsc -b` + Vite build pass.
- `npm run lint`: oxlint exit 0.
- `npm run check:brand`: OK.
- Live-camera visual check remains owed (this environment has no camera).
