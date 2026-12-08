# "Your designs" gallery in both designer pages

> Bounded change. Confirmed with user 2026-12-08.
> **Status: implemented and verified 2026-12-08.**

**Goal:** Add a "Your designs" option to the guided designer (`/designer`) and the
advanced editor (`/designer/advanced`, `/designer/:templateId`). It opens a shared
dialog listing only the user's saved templates; clicking one opens it in the advanced
editor through the existing `/designer/:templateId` route.

## Confirmed decisions

- Entry point in **both** designer page headers, one shared dialog component.
- The gallery lists **saved user templates only** — no starters.
- Cards are read-only: thumbnail + name + "Open". Clicking navigates to the design in
  the advanced editor. No rename/duplicate/delete here; Home's template library keeps
  those.
- Empty state: no saved designs yet, with a one-line hint to save a design as a template.
- No new route, no store/type/storage/compositor changes, no starter changes.

## Contract

### `src/features/designer/dialogs.tsx`

- Export the existing `Modal` (currently module-private) and add an optional
  `panelClassName?: string` prop, appended to the dialog's class string. The default
  stays `w-[min(24rem,calc(100vw-2rem))]`, so `NameDialog`/`ConfirmDialog` are visually
  unchanged.

### `src/features/designer/YourDesignsDialog.tsx` (new)

```tsx
export function YourDesignsDialog({ open, onClose }: { open: boolean; onClose: () => void })
```

- Reads `templates` from `useBoothStore`.
- Uses `Modal` with a wider panel: `w-[min(44rem,calc(100vw-2rem))] max-h-[80vh]
  overflow-y-auto`, title `Your designs`.
- Empty state when `templates.length === 0`: text only ("No saved designs yet — finish a
  design and choose Save as template.").
- Otherwise a `grid grid-cols-2 gap-3 sm:grid-cols-3` of cards. Each card is a
  `<button type="button">` with `aria-label={`Open ${template.name}`}`, containing:
  - the existing `TemplateThumbnail` (`design`, `layout`, no `photos`) inside a fixed
    height (`h-40`) rounded surface, same treatment as the Home library card;
  - the template name, truncated with a `title`.
- Clicking a card: `onClose()` then `navigate(`/designer/${template.id}`)`. The existing
  `DesignerPage` deep-link effect applies that template (user templates win over
  starters).
- A visible `Close` button at the end of the dialog body (Esc already works through the
  native dialog `cancel`/`close` handling in `Modal`).
- Uses `buttonClass`/`hintClass` from `features/designer/ui.ts`; no new dependencies.

### `src/pages/GuidedDesignerPage.tsx`

- Add `const [designsOpen, setDesignsOpen] = useState(false)`.
- Header right side becomes a flex row: a `Your designs` button (`secondaryButtonClass`)
  next to the existing `Advanced editor` link.
- Mount `<YourDesignsDialog open={designsOpen} onClose={() => setDesignsOpen(false)} />`
  once near the existing `NameDialog`.

### `src/pages/DesignerPage.tsx`

- Same `designsOpen` state and `Your designs` button in the header action row (next to
  `Guided setup` / `Save as template`), using `buttonClass`.
- Mount the dialog next to the existing `NameDialog`.

## Files

- Create: `src/features/designer/YourDesignsDialog.tsx`
- Modify: `src/features/designer/dialogs.tsx` (export `Modal`, optional panel class)
- Modify: `src/pages/GuidedDesignerPage.tsx`
- Modify: `src/pages/DesignerPage.tsx`

No other files. Other agents' uncommitted work (guided designer, template metadata,
wave templates, export/fit changes) must be preserved; use targeted edits only.

## Acceptance

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` pass.
- Manual (browser):
  - Both designer headers show `Your designs`.
  - With no saved templates: dialog opens and shows the empty hint; Esc and Close work.
  - With saved templates: only user templates appear, with correct live thumbnails and
    names; starters are absent.
  - Clicking a design navigates to `/designer/<id>`, the advanced editor loads that
    design, and the dialog closes.
  - Usable at 375px: dialog fits, grid is 2 columns, content scrolls inside the dialog.

## Risks / notes

- The dialog reads the same store templates the Home library manages; no persistence
  changes.
- Opening a saved design from the guided page abandons the local guided draft, matching
  any other navigation away from the wizard.
- If a stored template is deleted while the dialog is open (not possible from this UI),
  the next render simply drops it.

## Verification (Lead Architect, 2026-12-08)

- `npm test`: 228 tests, 228 pass, 0 fail.
- `npm run build`: pass (103 modules).
- `npm run lint`: exit 0.
- `npm run check:brand`: OK.
- Concurrent guided-designer/template work preserved.
- Browser-only checks remain owed: both headers, empty state, saved-only grid,
  open-in-editor navigation, Esc/Close, 375px dialog.
