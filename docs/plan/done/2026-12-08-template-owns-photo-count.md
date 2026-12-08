# Template owns the photo count (remove Photos per strip)

> Bounded change with a persisted-settings schema change. Confirmed with user 2026-12-08.
> **Status: implemented and verified 2026-12-08.**

**Goal:** Delete the "Photos per strip" setting and the persisted `settings.photoCount`
field. The active design's photo-slot count is the single source of truth for how many
shots the booth takes, the upload cap, and the Home summary.

**Architecture:** React/Vite/Zustand. One new pure layout helper, field removal from the
settings/state contract, direct slot syncing in store actions. No new dependencies, no
routing, compositor, export, or template-visual changes.

**ADR:** `docs/adr/0006-template-owns-photo-count.md` (written with this plan) supersedes
the `photoCount == photoSlot count` clause in ADR-0003.

## Confirmed decisions

- Template slots own the count. Remove the control and the persisted field; old settings
  payloads still load (extra field ignored), no migration, no key deletion.
- Uploads with fewer files than slots keep the template's slots; missing photos render
  as the existing grey placeholders. Uploads never rebuild the strip.
- The count changes only by choosing a template or adding/removing slots in the Design
  Maker (still 1–8).
- Review template choice behavior is unchanged: it adopts that template's slots; already
  captured photos map in reading order (placeholders/unused extras as today).

## Contract

### `src/types/design.ts`

Remove `photoCount` from `BoothSettings`. It keeps:
`countdownSeconds`, `intervalSeconds`, `mirrorPreview`, `filter`, `autoAdvance`,
`soundEnabled`, `theme`.

### `src/lib/layouts.ts`

```ts
/** Photos the booth shoots for this design: its photo-slot count, clamped 1–8. */
export function photoSlotCount(design: StripDesign): number
```

- Counts `element.type === 'photoSlot'`; ignores decorations.
- Uses `clampPhotoCount` (0-slot designs are impossible by invariant; clamping keeps
  capture/upload limits sane if a malformed design slips through).
- `suggestedPhotoCount`, `syncSlots`, `slotRects`, `photoSlotAspect` stay unchanged.

### `src/lib/storage.ts` — persisted settings schema

- `parseSettings` no longer requires or returns `photoCount`.
- Legacy payloads containing `photoCount` parse successfully; the field is dropped on
  read and absent on the next save. No migration routine, no localStorage cleanup.
- Everything else validates and clamps exactly as today.

### `src/store/boothStore.ts`

- `DEFAULT_SETTINGS` drops `photoCount`.
- `BoothActions` drops `setPhotoCount`; delete its implementation and
  `changePhotoCount`.
- `setSetting` loses the `photoCount` special case; it becomes a plain typed set + save.
- `applyTemplate`: keep the existing "authored slot geometry if 1–8 slots, else
  `syncSlots` fallback", but remove the `photoCount` calculation, the settings update,
  and the `persistSettings` call (no settings change).
- `applyLayoutPreset`: `syncSlots(state.design, layout, suggestedPhotoCount(layout))`;
  remove the settings update and `persistSettings` call.
- `setLayout`: `syncSlots(state.design, layout, photoSlotCount(state.design))`; no
  settings read.
- `loadInitial`: apply loaded settings only; remove the
  `patch.design = syncSlots(..., settings.photoCount)` line.
- Keep `persistSettings` for `setSetting`; keep `syncSlots`/`suggestedPhotoCount`
  imports; add `photoSlotCount`; drop `clampPhotoCount` if unused.

### `src/features/designer/slots.ts`

- `applyAuthoredSlots(elements)` becomes only
  `useBoothStore.getState().updateDesign({ elements }, false)`.
- Delete the `ponytail:` workaround comment. Slot add/remove/duplicate become undoable
  through the existing `addElement`/`removeElement`/`duplicateElement` snapshots.
- Keep the 1-slot minimum and 8-slot maximum guards.

### Capture UI

- `src/features/camera/SettingsPanel.tsx`: remove the first `RangeSetting`
  ("Photos per strip"). Keep countdown, interval, auto-advance, shutter sound.
- `src/features/camera/useCaptureSequence.ts`: `Options` gains `photoCount: number`;
  `toConfig(settings, photoCount)` feeds `SequenceConfig.photoCount`; the idle-sync
  effect depends on `[photoCount]`. `sequence.ts` and its tests are unchanged.
- `src/features/booth/CaptureStep.tsx`: select `design` (already selected) and compute
  `limit = Math.min(MAX_UPLOAD_FILES, photoSlotCount(design))`; pass
  `photoCount: photoSlotCount(design)` to `useCaptureSequence`; remove the
  `setPhotoCount` selector and the `setPhotoCount(next.length)` call in the full-set
  upload branch (`setPhotos(next)` + `finish()` remain).
- `src/features/booth/ReviewStep.tsx`: same limit change; remove the `setPhotoCount`
  selector and call in its upload branch.
- `src/pages/HomePage.tsx`: only if the "Starts with …" summary still exists at
  implementation time (a concurrent task removes it from the worktree), change its
  `settings.photoCount` read to `photoSlotCount(design)`. If the summary is already
  gone, leave HomePage untouched.

## Accepted behavior changes

- Refreshing returns to the boot template's count (4) instead of a separately saved
  number. Intended: the count belongs to the design, and the design is session-only.
- Uploading 2 files into a 4-slot template leaves 2 placeholder slots (previously the
  strip was rebuilt with 2 slots).
- Adding/removing slots in the Design Maker is now undoable (previously a count change
  cleared history).
- Old app versions reading the new settings payload would fail strict validation and
  fall back to defaults. Downgrade support is not a goal.

## Tests

- `src/lib/layouts.test.ts`: `photoSlotCount` — counts only slots, ignores text/shape;
  returns 4 for the default vertical preset; clamps 0 → 1 and 9+ → 8.
- `src/lib/storage.test.ts`: settings fixture drops `photoCount` and still round-trips;
  new regression test loads a legacy JSON payload containing `photoCount: 6` and gets
  the current settings shape without that field.
- `src/store/boothStore.test.ts`: fresh store asserts `photoSlotCount(state.design)` is
  the starter's slot count (no `settings.photoCount`); delete the `setPhotoCount` test;
  `applyLayoutPreset('grid-2x3')` asserts 6 slots with no settings count; existing
  undo/redo tests stay.
- `src/features/camera/sequence.test.ts`: unchanged (config still takes a count).
- `src/templates/starterTemplates.test.ts`: unchanged (already asserts slot counts).

## Files

Modify:
- `src/types/design.ts`
- `src/lib/layouts.ts`, `src/lib/layouts.test.ts`
- `src/lib/storage.ts`, `src/lib/storage.test.ts`
- `src/store/boothStore.ts`, `src/store/boothStore.test.ts`
- `src/features/designer/slots.ts`
- `src/features/camera/SettingsPanel.tsx`
- `src/features/camera/useCaptureSequence.ts`
- `src/features/booth/CaptureStep.tsx`
- `src/features/booth/ReviewStep.tsx`
- `src/pages/HomePage.tsx` (conditional — see above; no-op if the summary was removed by
  the concurrent template-metadata task)

Docs (already written by the architect):
- `docs/adr/0006-template-owns-photo-count.md`
- `docs/adr/0003-zustand-store-and-storage.md` (amendment note)

No changes to: templates' visuals, compositor/renderer, `sequence.ts`, export,
storage keys, routing, `MAX_UPLOAD_FILES` (still the absolute 8 cap), `MAX_PHOTO_EDGE`.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- `rg -n "settings\.photoCount|setPhotoCount" src` → no matches.
- `rg -n "photoCount" src` → only `SequenceConfig`/sequence code and local
  `photoCount` variables derived from `photoSlotCount`.
- Manual (browser): Photo settings has no "Photos per strip"; default run shoots 4;
  a 6-slot custom template shoots 6; uploading 2 files into a 4-slot template keeps 4
  slots with 2 placeholders; a legacy settings payload with `photoCount` loads without a
  storage banner and boots 4. (A Home "Starts with…" summary is out of scope if the
  concurrent task has removed it.)

## Verification (Lead Architect, 2026-12-08)

- `npm test`: 187 tests, 187 pass, 0 fail (new `photoSlotCount` tests, legacy-settings
  regression, updated store tests).
- `npm run build`: pass (93 modules).
- `npm run lint`: exit 0.
- `npm run check:brand`: OK.
- `rg "settings\.photoCount|setPhotoCount" src`: no matches.
- `rg "photoCount" src`: only `SequenceConfig`/sequence code/tests, `syncSlots`/`slotRects`
  parameters, `useCaptureSequence` config, the derived local in `CaptureStep`, and the
  legacy-payload test name.
- Concurrent template-metadata work preserved in the shared worktree.
- Browser-only checks remain owed (no camera/DOM test harness here): no slider, default
  4 shots, 6-slot template shoots 6, 2 uploads keep 4 slots with placeholders, legacy
  settings load with no storage banner.
