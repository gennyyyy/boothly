# Remove Quick edits from Your strip

> Bounded change. Confirmed with user 2026-12-08.

**Goal:** The `/result` page ("Your strip") offers only the strip preview and download
controls. The Quick edits panel (layout, background, frame, footer text, date stamp,
undo/redo) is gone from this page.

## Confirmed decisions

- Remove `QuickEditPanel` from `ResultPage`; delete `src/features/result/QuickEditPanel.tsx`
  (no other module imports it).
- Keep the header `Retake photos` / `Start over` buttons and the full `ExportPanel`
  (PNG/JPEG, quality, size, 1×/2×/3×, print sheet). Neither changes.
- Intro copy: drop "Adjust the look"; state the download intent plus the existing
  `BRAND.privacyNote`.
- Keep the bottom "session is temporary" note.
- Update the README tree line that advertises "quick edits" for the result feature.
- Designer-only editors (`BackgroundPanel`, `FramePanel`, `fields`, store actions,
  undo/redo) stay; they remain in use by the Design Maker.

## Files

- Modify: `src/pages/ResultPage.tsx` — remove the import/usage, update the intro copy,
  collapse the right column to the export panel alone if the wrapper is now pointless.
- Delete: `src/features/result/QuickEditPanel.tsx`.
- Modify: `README.md` — result/ description becomes "preview, download panel".

No store, type, compositor, export, or test-logic changes.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- `grep -r "QuickEditPanel" src` returns nothing.
- Manual: `/result` shows preview + Retake/Start over + Download; no "Quick edits"
  heading, no editing fields; PNG/JPEG and print-sheet downloads still work.

## Verification (Lead Architect, 2026-12-08)

- `npm test`: 180 tests, 180 pass, 0 fail.
- `npm run build`: pass (93 modules, bundle 388.67 kB).
- `npm run lint`: exit 0.
- `npm run check:brand`: OK.
- `rg "QuickEditPanel" src`: no matches; `QuickEditPanel.tsx` deleted.
- Browser download click-through remains owed.
