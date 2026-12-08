# Batch delete from the Your designs gallery

> Bounded change. Confirmed with user 2026-12-08. Reworks the per-card Delete buttons
> added earlier the same day.
> **Status: implemented and verified 2026-12-08.**

**Goal:** One trash-can button at the top right of the Your designs modal. Pressing it
enters selection mode; the user ticks saved designs, then confirms a batch delete. No
redundant per-card Delete buttons.

## Confirmed decisions

- Trash icon top right of the modal (only when at least one saved design exists).
- Pressing it toggles selection mode. In selection mode, clicking a card toggles its
  selection instead of opening it; a bottom bar shows `Cancel` and
  `Delete selected (N)` (disabled at 0).
- `Delete selected (N)` opens the existing `ConfirmDialog`:
  "Delete N design(s)? They will be removed from this device."
- Confirm deletes every selected id through the existing `deleteTemplate(id)` action,
  clears the selection, exits selection mode, and the grid updates. Cancel leaves the
  selection intact so the user can adjust.
- Trash button hidden when the library is empty; selecting hides nothing else.

## Contract

### `src/features/designer/dialogs.tsx`

- Add optional `action?: ReactNode` to `Modal`; render the title and action in a
  `flex items-start justify-between gap-3` header row:
  ```tsx
  <div className="flex items-start justify-between gap-3">
    <h2 id={titleId} ...>{title}</h2>
    {action}
  </div>
  <div className="mt-3">{children}</div>
  ```
- `NameDialog` / `ConfirmDialog` pass no action and stay visually identical.

### `src/features/designer/YourDesignsDialog.tsx`

- State: `selecting: boolean`, `selectedIds: string[]`, `pendingDeleteIds: string[] | null`.
- Trash action (passed to `Modal` `action`):
  - Rendered only when `templates.length > 0`.
  - `<button type="button">` with an inline 16px trash SVG (`aria-hidden`), no icon
    dependency.
  - `aria-label={selecting ? 'Cancel design selection' : 'Select designs to delete'}` and
    `aria-pressed={selecting}`; pressed state uses the danger styling from
    `dangerButtonClass`-adjacent tokens.
  - Clicking toggles `selecting` and clears `selectedIds` when turning off.
- Card body:
  - Not selecting: the existing open button (thumbnail + name, `aria-label Open <name>`)
    navigates to `/designer/<id>` and closes the modal.
  - Selecting: the same card markup becomes a toggle button with
    `aria-pressed={selectedIds.includes(id)}` and `aria-label={`${selected ? 'Deselect' : 'Select'} ${name} for deletion`}`;
    clicking toggles the id. Selected cards get a visible ring and a small `Selected`
    pill. No navigation in selection mode.
  - Remove the per-card Delete button entirely.
- Bottom controls:
  - Selection mode adds a row above the existing Close row: `Cancel` (clears the
    selection and exits selection mode) and `Delete selected (N)`
    (`dangerButtonClass`, disabled at 0) which sets
    `pendingDeleteIds = [...selectedIds]`.
  - The existing `Close` button stays; closing also resets selection state.
- Confirmation:
  - One `ConfirmDialog`, `open={open && pendingDeleteIds !== null}`,
    `title="Delete designs"`,
    message = `Delete ${n} design${n === 1 ? '' : 's'}? They will be removed from this device.`
  - `onConfirm`: delete every id via `deleteTemplate`, clear selection, exit selection
    mode. `onClose`: clear `pendingDeleteIds` only (keep the checkboxes).
- Empty state unchanged; after deleting the last design the hint appears and the trash
  button disappears.
- No store, storage, type, page, or dependency changes.

## Files

- Modify: `src/features/designer/dialogs.tsx` (Modal action slot)
- Modify: `src/features/designer/YourDesignsDialog.tsx`

Shared worktree: preserve other agents' uncommitted work; targeted edits only.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- Manual (browser):
  - Trash button sits top right; absent when no saved designs.
  - Clicking it enters selection mode; cards toggle checks; clicking a card no longer
    navigates while selecting.
  - Delete selected is disabled at 0; with N selected the confirmation names the count;
    Confirm removes them all and exits selection mode.
  - Cancel exits selection without deleting; Esc elsewhere still closes the modal.
  - Trash toggled off clears selections.
  - Usable at 375px: icon fits the header, selection bar wraps cleanly, 2-column grid.

## Risks / notes

- Batch delete issues one `deleteTemplate` per id; N is bounded to the saved library
  (small), so no new store action.
- Deletion is permanent after confirm, same as before.

## Verification (Lead Architect, 2026-12-08)

- `npm test`: 236 tests, 236 pass, 0 fail.
- `npm run build`: pass (103 modules).
- `npm run lint`: exit 0.
- `npm run check:brand`: OK.
- Only the two planned files changed; concurrent work preserved.
- Browser-only checks remain owed: trash placement, selection toggling, open vs select,
  disabled count, batch confirm/cancel, empty state, 375px layout.
