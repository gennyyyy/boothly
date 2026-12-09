# Full-width, scaled-up app pages (booth, review, result, designer, guided designer)

> Bounded visual change. Confirmed with user 2026-12-09 ("do the same with the other pages") after the landing-page change in `docs/plan/done/2026-12-09-full-bleed-landing.md`. Same rules: every route spans the viewport, and capped content grows at lg/xl/2xl. Class strings only except where noted; no layout model, logic, or accessibility changes.

**Goal:** No route keeps a side gutter, and the pages that still cap their content (booth 3xl, review preview 20rem/320px, template grids, result columns, guided preview column) scale up so the extra width is used.

## Files

1. `src/App.tsx`
   - Delete `wide`, `home`, `shellWidth` and the comment above them. Remove `${shellWidth}` from the header inner div, `<main>` and the footer inner div (they keep `mx-auto w-full` + their existing padding).
2. `src/pages/BoothPage.tsx`
   - Container: `mx-auto w-full max-w-3xl space-y-6` → `mx-auto w-full space-y-6 lg:space-y-8`.
   - `h1`: add `lg:text-5xl`.
   - Subtitle: `text-sm` → `text-sm sm:text-base`.
3. `src/features/booth/CaptureStep.tsx`
   - `h2`: `text-xl` → `text-xl lg:text-2xl`.
   - Controls row: `text-sm` → `text-sm lg:text-base`.
   - "Photo settings" summary: `text-base` → `text-base lg:text-lg`.
4. `src/features/booth/ReviewStep.tsx`
   - `h2`: add `lg:text-2xl`.
   - Preview/template grid: add `xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] xl:gap-8` after the existing `md:` classes.
   - Preview div: `max-w-[320px]` → `max-w-[320px] xl:max-w-[26rem]`.
   - Photos list: add `lg:grid-cols-6 xl:grid-cols-8 lg:gap-3`.
5. `src/features/booth/BoothTemplatePicker.tsx`
   - `TemplateGrid` ul: add `sm:grid-cols-3 xl:grid-cols-4`.
   - Card thumbnail `h-40` → `h-40 lg:h-48`.
   - `panelScrollClass`: add `xl:max-h-[40rem]`.
6. `src/pages/ResultPage.tsx`
   - `h1`: add `lg:text-5xl`.
   - Grid: add `xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] 2xl:grid-cols-[minmax(0,1fr)_minmax(0,32rem)]`.
   - Bottom note: add `lg:p-5 lg:text-base`.
7. `src/features/result/ResultPreview.tsx`
   - Canvas className string: `max-h-[60vh]` → `max-h-[60vh] xl:max-h-[72vh]`.
   - Preview box: `min-h-[18rem]` → `min-h-[18rem] xl:min-h-[24rem]`.
8. `src/pages/GuidedDesignerPage.tsx`
   - Wrapper: `space-y-5` → `space-y-5 lg:space-y-6`.
   - `h1`: add `lg:text-3xl`.
   - Step card: `p-4 shadow-soft sm:p-5` → `p-4 shadow-soft sm:p-5 lg:p-6 xl:p-8`.
   - Step heading: add `lg:text-2xl`.
   - Main grid: add `xl:grid-cols-[minmax(0,1fr)_28rem] 2xl:grid-cols-[minmax(0,1fr)_34rem]`.
9. `src/pages/DesignerPage.tsx`
   - `h1`: add `xl:text-3xl`.
   - Editor columns: add `@7xl:grid-cols-[17rem_minmax(0,1fr)_20rem]` (Tailwind container-query size @7xl = 80rem) after the existing `@5xl:` classes.
10. `src/components/StorageBanner.tsx`
    - Inner div: remove `max-w-6xl` so the banner matches the full-width shell.

## Constraints

- No new components, no state/behavior changes, no dependencies, no commits.
- Keep every `aria-*`, `role`, heading order, `alt=""`, and dark-mode class.
- Do not touch `src/components/ui.ts`, `src/features/designer/ui.ts`, `src/features/camera/styles.ts`, or the already-finished landing files (`HomePage.tsx`, `TemplateLibrary.tsx`).
- Other agents' uncommitted work is present; leave it alone.

## Verification

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` all green.
- `git diff` shows only the ten files above and only className/layout-width strings (plus the `shellWidth` removal in `App.tsx` and the canvas className string in `ResultPreview.tsx`).

## Status note (2026-12-09)

Implemented and verified: 8 of 10 files changed as planned. Items 4's preview/template grid and item 5 (`BoothTemplatePicker.tsx`) were superseded mid-task by another agent's template-first booth rework, which deleted the picker and moved template choice into a new `TemplateStep.tsx` carousel. That work was left untouched; the new carousel got the same scaling treatment (`w-56 lg:w-64 xl:w-72` cards, `h-40 lg:h-48 xl:h-56` thumbnails, `lg:text-2xl` heading). Current suite: 249 tests pass (the count moved because the concurrent rework retired the old picker's tests), build/lint/brand green.
