# Landing: "Use template" → "Preview"

> Bounded change. Confirmed with user 2026-12-11 (Q&A: "Large modal preview" + "All cards, Preview only"), then brief approved: "Yes, matches — build it".

**Goal:** On the `/` landing page (`HomePage` → `TemplateLibrary`), the card's primary button becomes **Preview**. It opens the template large in a modal; **Use template** moves inside the modal (applies + jumps to the booth). No other route changes.

## File

`src/features/designer/TemplateLibrary.tsx` (only this file).

1. Extend `DialogState` with `{ kind: 'preview'; template: Template }`; card button:
   - label `Preview`, `aria-label={\`Preview template: ${template.name}\`}` → `onPreview` → `setDialog({ kind: 'preview', template })`.
   - keep `Rename`/`Duplicate`/`Delete` on non-starter cards unchanged.
2. Add one `Modal` (`./dialogs.tsx`, already provides focus trap + Esc):
   - `open={dialog?.kind === 'preview'}`, `title={template name}`, `onClose={() => setDialog(null)}`,
     `panelClassName="w-[min(30rem,calc(100vw-2rem))]"`.
   - Preview box with a definite height (e.g. `h-[60vh] max-h-[36rem]`) containing
     `<TemplateThumbnail design={...} layout={...} />` — the parent needs a definite height for the
     thumbnail's measured render size.
   - Footer: `Close` (`buttonClass`) and `Use template` → `startWithTemplate(template)` (existing
     helper already applies, sets booth step, navigates) then `setDialog(null)`.
3. Remove the card's direct `onUse` apply path; the landing page no longer applies a template in one click.

## Constraints

- No store, route, schema, or dependency changes. No new components; reuse `Modal` + `TemplateThumbnail`.
- Keep existing aria labels, starter badge, dialog patterns, and Tailwind classes.
- Do not touch `src/pages/HomePage.tsx`, `src/features/booth/TemplateStep.tsx`, or other agents' uncommitted work in the tree.

## Verification

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` all green.
- Manual: `/` shows `Preview` on every card; opens a large modal; `Use template` applies and lands on `/booth`; Esc/Close dismiss.
- No new tests (UI-only, no new logic).
