# ADR 0006 — Template owns the photo count

- **Status:** Accepted
- **Date:** 2026-12-08
- **Deciders:** Lead Architect
- **Spec:** `docs/plan/2026-12-08-template-owns-photo-count.md`
- **Supersedes:** the `photoCount == photoSlot count` invariant in ADR-0003

## Context

`settings.photoCount` duplicated the design's photo-slot count. The two were kept equal
by `setPhotoCount()` / `applyLayoutPreset()` / `setLayout()` funneling through
`syncSlots()`. That duplication leaked into the UI: the "Photos per strip" slider
regenerated slots from `LayoutConfig` geometry, ignoring a template's authored slot
placement, and pulled decorations (titles, rules) out of position or off-canvas. The
count was also persisted while the design itself was session-only, so a stale stored
count (for example 6) could be re-applied at boot to a 4-slot template. All six starter
templates have four slots; the slider solved no user problem and created mismatches.

## Decision

- The active design's photo-slot count is the only photo count. `photoSlotCount(design)`
  (clamped 1–8) is the value used by the capture sequence, upload cap, and Home summary.
- `BoothSettings.photoCount` and the `setPhotoCount` store action are removed.
- The settings storage schema drops the field. Legacy payloads that still contain it
  load unchanged — the field is ignored on read and absent on the next save. No
  migration script and no key deletion.
- Store actions sync slots directly: `applyTemplate` adopts authored slots,
  `applyLayoutPreset` rebuilds them at the preset's suggested count, `setLayout` keeps
  the current slot count.
- Uploads never rebuild the strip. Fewer files than slots leave the existing
  placeholders; extra files beyond the slot count are ignored.
- The count changes only by choosing a template or adding/removing slots in the Design
  Maker (still 1–8).

## Consequences

- **Positive:** one source of truth; template geometry and decorations survive count
  changes; no stale persisted count; less state and one fewer store action; slot
  add/remove becomes undoable through the normal element-history path.
- **Negative:** refreshing returns to the boot template's count instead of a separately
  saved number (intended, the design is session-only); uploads with fewer photos show
  placeholders; a downgraded app build rejects the new settings payload and falls back
  to defaults (strict validation, accepted).
