# Minimal (first starter) is the default booth template

> Bounded state change. Confirmed with user 2026-12-07. Arch sign-off: do not reorder starters, touch the picker, or alter storage.

**Goal:** A fresh store starts on `STARTER_TEMPLATES[0]` (Minimal, id `starter-minimal`), so Review's picker shows it Selected and the strip genuinely uses its layout/design from the first render.

## Decisions

- Initial `templateId`, `layout`, and `design` come from `STARTER_TEMPLATES[0]`; do not duplicate the template data.
- Initial `settings.photoCount` derives from that template's photo-slot count (keeps the photoCount === slot count invariant).
- The picker is unchanged: it already keys `selected`/`aria-pressed` off `templateId`.
- `loadInitial()` keeps syncing slots to the persisted photo count, so a saved count still wins after the template is applied.
- `templateId` remains session-only: reload returns to Minimal; choosing another template overrides it until reload.

## Files

1. `src/store/boothStore.ts`
   - Import `STARTER_TEMPLATES` from `../templates/starterTemplates.ts`.
   - Add `const DEFAULT_TEMPLATE = STARTER_TEMPLATES[0]` and derive `DEFAULT_PHOTO_COUNT` from its `photoSlot` elements.
   - `DEFAULT_SETTINGS.photoCount` uses `DEFAULT_PHOTO_COUNT`.
   - Initial state: `templateId: DEFAULT_TEMPLATE.id`, `layout: DEFAULT_TEMPLATE.layout`, `design: DEFAULT_TEMPLATE.design`.
   - Remove `DEFAULT_LAYOUT` and `defaultDesign` if no longer referenced.
2. `src/store/boothStore.test.ts`
   - Add the first test (before any mutating test): initial `templateId` is `STARTER_TEMPLATES[0].id`, `layout`/`design` reference that template, and `settings.photoCount` equals its slot count.

## Constraints

- Only these two files. Do not touch `BoothTemplatePicker.tsx`, `starterTemplates.ts`, storage, or other agents' modified files.
- No new dependencies, no persistence changes, no reset behavior on Start over.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- `git diff` shows only `boothStore.ts` and `boothStore.test.ts` (plus any plan docs).
- Manual: fresh load → `/booth` → Review → Minimal card is Selected, strip preview shows the MEMORIES title/rule and Minimal spacing; download matches. With a persisted photo count of 6, the Minimal design has 6 slots after load.
