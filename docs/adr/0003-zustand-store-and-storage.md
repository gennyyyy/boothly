# ADR 0003 — Zustand store with explicit `storageKey()` persistence

- **Status:** Accepted
- **Amended:** 2026-12-08 — the `photoCount == photoSlot count` invariant below is
  superseded by ADR-0006. The count is derived from the design and is no longer stored
  in settings.
- **Date:** 2026-12-07
- **Deciders:** Lead Architect
- **Spec:** Photo booth master plan (`docs/plan/done/2026-12-07-photo-booth-master.md`, completed)

## Context

State is shared across four routes and six agents (settings, photos, current layout/design, designer selection + history, templates). React Context would re-render whole subtrees on every change and needs provider plumbing per slice. Persistence must honor the branding contract: keys built from `BRAND.storagePrefix` via `storageKey()`, migration via `previousStoragePrefixes`, all localStorage access in try/catch.

## Decision

- One Zustand store (`src/store/boothStore.ts`), selector-based subscriptions. **No `persist` middleware** — persistence is explicit in `src/lib/storage.ts`:
  - `loadSettings() / saveSettings(s)` → `storageKey('settings')`
  - `loadTemplates() / saveTemplates(list)` → `storageKey('templates')`
  - every call wrapped in try/catch; failures surface as `storageError` in the store (UI shows a banner), never silent.
- **Photos are session-only, never persisted**: `CapturedPhoto.bitmap` is an `ImageBitmap` held in memory (not serializable, and private-by-default — supports the "photos never leave your device" claim). A refresh intentionally clears photos; templates/settings persist.
- Designer undo/redo (≤50 steps) lives in the store as `past`/`future` snapshots of `StripDesign`.
- Store actions are the only writers; the invariant "photoCount == photoSlot count" is enforced inside `setPhotoCount()` / `applyLayoutPreset()` / `setLayout()` by delegating to `syncSlots()` (Layout Engine's pure function). *(Superseded by ADR-0006.)*

## Consequences

- **Positive:** transparent storage (easy QA round-trip tests); branding migration works untouched; one store avoids cross-slice sync bugs.
- **Negative:** a few explicit save calls instead of automatic persistence — accepted for visibility and error surfacing.
- Deferred: persisting the in-progress design between refreshes (photos are lost anyway; add later if users ask).
