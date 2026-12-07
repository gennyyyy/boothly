# Plan: remove template JSON import/export

**Status:** done 2026-12-07 — implemented by `frontend` agent, verified by architect.

## Confirmed brief

- **What:** remove the template JSON import/export feature end-to-end.
- **How:**
  - `src/features/designer/TemplateLibrary.tsx`: delete `Import JSON` (`FileButton`) and `Export all` toolbar controls, the per-card `Export JSON` button and its `onExport` prop/handler, `exportAll` / `exportOne` / `handleImport`, and the `importTemplates` / `exportTemplates` store selections. Keeps: use/rename/duplicate/delete, save-as-template, notices for those actions.
  - `src/store/boothStore.ts`: remove `importTemplates` / `exportTemplates` from `BoothActions` and the implementation; drop now-unused `validateTemplate` and `type Result` imports (validateTemplate stays exported from `lib/storage.ts` and keeps its tests).
  - Delete `src/features/designer/templateLibrary.ts` and `src/features/designer/templateLibrary.test.ts`.
  - Keep `FileButton` in `fields.tsx` (still used by `ImageUploadField`).
- **Out of scope:** saved/starter templates, localStorage persistence and `Template` validation, PNG/JPEG + print-sheet export (`lib/export.ts`, `ExportPanel.tsx`), image upload, `docs/plan/done` history.
- **Done when:** no `Import JSON` / `Export JSON` / `Export all` occurrence in `src`; `npm test`, `npm run lint`, `npm run build` pass.

## Verification (architect, 2026-12-07)

- `npm test` → 172 pass, 0 fail.
- `npm run lint` → no diagnostics.
- `npm run build` → `tsc -b` clean, vite build succeeded.
- Grep in `src` for `Import JSON|Export JSON|Export all|importTemplates|exportTemplates|downloadJson|templatesFilename` → no matches.
- Diff reviewed: only the intended deletions; concurrent agent edits (`setBoothStep('capture')`, settings-step removal) left untouched.
