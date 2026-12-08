# ADR 0007 — Guided Designer as the default design entry, config-driven

- **Status:** Accepted (pending implementation)
- **Date:** 2026-12-08
- **Deciders:** Lead Architect
- **Spec:** Guided Designer design (confirmed with user 2026-12-08), implementation plan `docs/plan/2026-12-08-guided-designer.md`
- **Related:** ADR-0005 (template metadata), ADR-0006 (geometry owns photo count)

## Context

The Design Maker is a capable but dense canvas editor: three columns (toolbox, canvas, properties/layers), mobile tabs, and a preset gallery. First-time users face every control at once, and the research report's UX stream recommends progressive disclosure: a constrained chooser for the common job, with the full editor as an advanced mode.

The product already has the building blocks a guided flow needs: format presets (`CANVAS_PRESETS`), layout presets (`LAYOUT_PRESETS`), background/frame models, quick-add element creators, a single compositor, and a save-as-template dialog. What it lacks is a small, ordered path from "blank" to "usable strip" using those pieces.

## Decision

- **`/designer` becomes the Guided Designer** (five steps: Format & background → Photos & layout → Text → Accents → Review). `/designer/advanced` keeps the existing canvas editor unchanged, and `/designer/:templateId` continues to open that editor for a specific template. Cross-links appear in both headers.
- **Presets + essential fields only.** Each step offers curated choices (formats, backgrounds, layouts labelled by photo count, title styles, frames, accent packs) plus title text, footer text, and a date-stamp toggle. A "Customize in advanced editor" path remains one click away.
- **The wizard edits a local config, not the shared design.** `GuidedConfig` is a small discriminated record; `buildGuidedDesign(config)` is a pure function returning `{ layout, design }`. The preview renders that output. Leaving the wizard discards the draft; nothing touches the store until finish.
- **The draft is applied only at the finish step** via a new store action `replaceDesign(layout, design)` which sets both, clears `templateId`, selection, and history. Existing `setLayout` re-syncs slots (destroying authored geometry) and `applyTemplate` would stamp a fake template id, so neither is safe for a snapshot.
- **Photo count is never stored**; layout options carry explicit slot counts and the builder calls `syncSlots` with them (ADR-0006).
- **No schema, storage, renderer, or booth-flow changes.** No autosave, image backgrounds, custom canvas sizes, or guided editing of saved templates.

## Alternatives considered

- **Mutate a draft `StripDesign` directly in each step** — format and photo-count changes regenerate slots and strand decorations; history semantics muddy. Rejected.
- **Separate `/designer/guided` route with today's editor as default** — lowest disruption, but most users never see the guided path. Rejected.
- **Store guided templates (config) for later re-editing** — schema and picker changes, out of scope. Deferred.
- **Full controls inline in the wizard** — recreates the density problem it is meant to solve. Rejected.

## Consequences

- **Positive:** first-time users get a short, reversible path with live preview; the advanced editor and deep links are untouched; builder geometry is unit-tested; no migration.
- **Negative:** `/designer` bookmarks now land on the wizard (advanced is one click away); the builder duplicates a small amount of starter-style positioning; drafts are not persisted (autosave is a later P1 item).
- **Guardrails:** the built design must pass `validateTemplate` when wrapped in a template, keep every element inside the canvas, and never overlap a photo slot; tests pin these.
