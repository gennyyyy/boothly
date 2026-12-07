# Plan: remove "Save current design as template" from the landing page

**Status:** done 2026-12-07 — implemented by `frontend` agent, verified by architect.

## Confirmed brief

- **What:** remove the `Save current design as template` button from `TemplateLibrary`, which only renders on the landing page (`HomePage`).
- **How (`src/features/designer/TemplateLibrary.tsx`):**
  - Remove the toolbar button and its now-empty flex wrapper.
  - Remove the `{ kind: 'save' }` dialog state, the `confirmSave` handler, the `saveTemplate` store selector, and the save `NameDialog` block.
  - Update the empty-state copy to not reference the removed save action ("No saved templates yet — design one from scratch.").
  - Keep: template grid, use/rename/duplicate/delete, rename/delete dialogs, notices, and the store's `saveTemplate` action (used by `DesignerPage`'s `Save as template`).
- **Out of scope:** designer page save flow, store actions, template persistence, other agents' in-flight edits (do not revert anything).
- **Done when:** no `Save current design` string in `src`; `npm test`, `npm run lint`, `npm run build` pass.

## Dispatch

- Agent: `frontend`
- Acceptance check: run `npm test`, `npm run lint`, `npm run build` and report actual output.

## Verification (architect, 2026-12-07)

- `npm test` → 172 pass, 0 fail (exit 0).
- `npm run lint` → exit 0; only 3 pre-existing warnings in `ReviewStep.tsx` (another agent's in-flight file).
- `npm run build` → `tsc -b` clean, vite build succeeded.
- Grep `src` for `Save current design|kind: 'save'` → 0 matches.
- Diff reviewed: only the specified removals in `TemplateLibrary.tsx`; `DesignerPage`, store, and concurrent edits untouched.
