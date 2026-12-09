# Template-first booth flow with a carousel picker

> **Confirmed with user 2026-12-09:** template selection is step 1; Review loses the picker; the picker becomes a horizontal snap-row carousel with both tabs.
> **Status:** ready to build.

**Goal:** choose the template before shooting so the photo count always comes from the design, and remove the post-capture template switch.

**Architecture:** booth step machine gains a `template` state; a new `TemplateStep` renders the carousel; Review becomes preview + filter + photos + actions only. No new dependencies, no routing changes, no storage changes.

**ADR:** `docs/adr/0008-template-first-booth-flow.md`.

## Confirmed brief

- **What:** new first booth step with a horizontal snap-row carousel of templates (tabs: In-app templates / Your designs). Tapping a card selects it; a primary button advances to Capture. Capture shoots exactly that template's slots. Review keeps no template picker.
- **How:** `BoothStep` gains `'template'`; `BOOTH_STEPS` = Template, Capture, Review; delete `BoothTemplatePicker.tsx`, `templateFit.ts` and its test; Review preview centres where the picker was.
- **Done when:** opening `/booth` lands on Template; choosing Five Up then shooting requests 5 photos; Review has no template UI; `npm test`, `build`, `lint`, `check:brand` pass; carousel verified by screenshot at desktop and mobile widths.
- **Out of scope:** back navigation between steps, persisting the last template, changing Capture/Result internals, filter-suggestion chips outside the carousel.

## Contract

### `src/store/boothStore.ts`
```ts
export type BoothStep = 'template' | 'capture' | 'review'
// initial state: boothStep: 'template'
```
No other store change. `applyTemplate` already adopts authored slots.

### `src/components/stepperSteps.ts`
```ts
export const BOOTH_STEPS = [
  { id: 'template', label: 'Template' },
  { id: 'capture', label: 'Capture' },
  { id: 'review', label: 'Review' },
] as const
```

### New `src/features/booth/TemplateStep.tsx`
- Reads `templateId`, `templates`, `applyTemplate`, `setBoothStep` from the store.
- Tabs reuse the picker's pattern (`role="tablist"`, Arrow/Home/End keyboard, `hidden` panels). TABS = `In-app templates` / `Your designs`.
- Each panel is one snap carousel:
  ```
  <ul role="list" className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-contain p-2 pb-3">
    <li className="w-56 shrink-0 snap-start"> <button ...> ... </li>
  </ul>
  ```
  Card: fixed-height thumbnail area (`h-40`), `TemplateThumbnail design layout` with **no photos**, name, `{slotCount} photos`, `Suggests {FILTER_LABELS[x]}` when set. Selected card: `border-accent bg-raised ring-2 ring-accent` + `aria-pressed` and a "Selected" pill. Unselected: `border-line bg-surface`.
- Card click calls `applyTemplate(template)` (no navigation). Below the carousel: primary button `Use {selectedName}` calling `setBoothStep('capture')`; disabled only when nothing is selected (it never is, the store always has a design).
- Empty "Your designs" state: reuse the existing dashed card + `Design your own` link to `/designer`.
- Hint under the heading: "Every template decides how many photos you'll take."

### `src/pages/BoothPage.tsx`
- Render `<TemplateStep />` when `boothStep === 'template'`.
- Camera stop/re-request effects already key off `boothStep !== 'capture'`; no change needed.
- `startFresh` (Retake all) still goes to Capture with the same template.

### `src/features/booth/ReviewStep.tsx`
- Remove the `BoothTemplatePicker` import and render.
- Replace the two-column grid with the preview centred (`mx-auto w-full max-w-[320px]`); keep FilterPicker, photos, retake buttons, Continue, UploadFallback, statuses, privacy note.

### Deletions (dead code after the above)
- `src/features/booth/BoothTemplatePicker.tsx`
- `src/features/booth/templateFit.ts`
- `src/features/booth/templateFit.test.ts`

### Tests
- `src/components/stepperSteps.test.ts`: pin `['template', 'capture', 'review']` and update the test name.
- `src/store/boothStore.test.ts`: a fresh store starts on `boothStep: 'template'` (add if not pinned).
- No DOM tests exist; carousel gets manual acceptance.

## Verification

1. `npm test` (report counts), `npm run build`, `npm run lint`, `npm run check:brand` — all pass.
2. Screenshots at 1440×900 and 390×844 of `/booth` (Template step, light and dark): snap row scrolls horizontally, peek of the next card, tabs switch, selected ring visible, primary button label matches selection, no horizontal page overflow (only the carousel scrolls).
3. Keyboard: tabs arrow keys, cards reachable with Tab, Enter selects, focus ring visible inside the snap container.
4. Flow check: select Five Up → Capture asks for 5 shots (counter/label) → Review shows the 5-up strip and **no** template picker → Result still requires photos.
5. `git diff --stat`; other agents' dirty files untouched.

## Files

- Modify: `src/store/boothStore.ts`, `src/components/stepperSteps.ts`, `src/components/stepperSteps.test.ts`, `src/pages/BoothPage.tsx`, `src/features/booth/ReviewStep.tsx`, `src/store/boothStore.test.ts`
- Create: `src/features/booth/TemplateStep.tsx`
- Delete: `src/features/booth/BoothTemplatePicker.tsx`, `src/features/booth/templateFit.ts`, `src/features/booth/templateFit.test.ts`
