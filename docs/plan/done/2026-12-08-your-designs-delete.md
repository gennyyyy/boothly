# Delete a saved design from the designer gallery

> Bounded change. Confirmed with user 2026-12-08.
> **Status: implemented and verified 2026-12-08.**

**Goal:** Let users delete their own saved designs from the designer's "Your designs"
dialog. Home's template library already has delete; the gallery added on 2026-12-08 was
read-only. This adds the missing action where users browse their designs.

## Confirmed decisions

- Delete lives on each card in `YourDesignsDialog` (both designer pages share it).
- Confirmation uses the existing `ConfirmDialog`: "Delete “<name>”? It will be removed
  from this device."
- Delete calls the existing store action `deleteTemplate(id)`; no store, storage, or
  type changes.
- If the deleted design is currently loaded in the advanced editor, the in-memory design
  stays and the existing "Template not found — editing current design" note appears.
- Home's template library keeps its existing delete/rename/duplicate actions. No new
  delete in the editor header.

## Contract

`src/features/designer/YourDesignsDialog.tsx` only:

- Add local state `pendingDelete: Template | null`.
- Select `deleteTemplate` from the booth store alongside `templates`.
- Restructure each grid item to avoid nested buttons:
  - `<li>` becomes the card surface (`flex flex-col gap-2 rounded-lg border ... p-2`).
  - The existing open action stays a `<button type="button" aria-label={`Open ${name}`}>`
    containing the `h-40` thumbnail surface and the truncated name (same visuals/hover
    and focus ring).
  - A sibling `Delete` button below the open button uses `dangerButtonClass` from
    `features/designer/ui.ts`, with `aria-label={`Delete ${name}`}` and
    `onClick={() => setPendingDelete(template)}`.
- Render `ConfirmDialog` once:
  - `open={open && pendingDelete !== null}` so it can never outlive the gallery dialog.
  - `title="Delete design"`.
  - message `Delete “${pendingDelete?.name ?? ''}”? It will be removed from this device.`
  - `confirmLabel="Delete"`.
  - `onConfirm`: `if (pendingDelete) deleteTemplate(pendingDelete.id)`, then clear state.
  - `onClose`: clear state.
- Empty state still appears when the last design is deleted.

No other files. No new dependencies, no page changes, no store changes.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- Manual (browser):
  - Each card in Your designs has a Delete button; the open-card click still works and
    does not trigger delete.
  - Delete opens the confirmation; Cancel/Esc keeps the design; Confirm removes the card
    immediately and the list updates.
  - Deleting the last saved design shows the empty-state hint.
  - Deleting the design currently open in the advanced editor leaves the design in the
    editor and shows the existing "Template not found — editing current design" note.
  - Works at 375px (buttons do not overlap the thumbnail or name).

## Risks / notes

- Deleting is immediate on confirm and cannot be undone (same as Home's existing delete).
- Two native dialogs stack while confirmation is open; the confirmation is topmost, Esc
  closes it first, and the gallery remains open underneath.

## Verification (Lead Architect, 2026-12-08)

- `npm test`: 236 tests, 236 pass, 0 fail.
- `npm run build`: pass (103 modules).
- `npm run lint`: exit 0.
- `npm run check:brand`: OK.
- Only `YourDesignsDialog.tsx` changed for this task; concurrent work preserved.
- Browser-only checks remain owed: delete/confirm/cancel, last-design empty state,
  deleted-current-design note, 375px layout.
