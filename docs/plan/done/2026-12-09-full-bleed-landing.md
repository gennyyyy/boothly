# Full-bleed, scaled-up landing page

> Bounded visual change. Confirmed with user 2026-12-09 ("remove the side margins ... scale up everything so that there is no empty space"). Assumptions: "landing page" = the `/` route including its header/footer chrome (they share one shell width); the `px-4 sm:px-6` edge padding stays so text never touches the viewport edge; other routes keep their current widths.

**Goal:** `/` uses the full viewport width, and the hero, typography and template grid grow with the screen so no dead gutters or empty card space remain.

## Files

1. `src/App.tsx`
   - Add `const home = pathname === '/'` and set `shellWidth` to `'max-w-none'` for home: `wide ? 'max-w-[104rem]' : home ? 'max-w-none' : 'max-w-6xl'`.
   - Header, main and footer already share `shellWidth`, so all three go full width on `/` and nothing else changes.
2. `src/pages/HomePage.tsx`
   - Wrapper: `space-y-10` → `space-y-10 lg:space-y-14`.
   - Hero section: add `lg:px-16 lg:py-16 2xl:px-24 2xl:py-24` to the existing `px-5 py-8 sm:px-10 sm:py-12`.
   - Hero grid: add `xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-16` after the existing `lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:gap-12`.
   - Logo: add `lg:text-lg`.
   - `h1`: add `lg:text-6xl xl:text-7xl 2xl:text-8xl`.
   - Paragraph: `mt-4 max-w-xl text-base` → `mt-5 max-w-xl text-base sm:text-lg xl:max-w-3xl xl:text-xl`.
   - Button column: `gap-2` → `gap-3 xl:gap-4`; both links add `xl:min-h-14 xl:text-base` after `w-full`.
3. `src/features/designer/TemplateLibrary.tsx` (only used on HomePage, safe to scale)
   - Section `space-y-4` → `space-y-4 lg:space-y-6`; heading `text-xl` → `text-xl lg:text-2xl`.
   - Grid `grid grid-cols-2 gap-3 sm:grid-cols-3` → `grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5 2xl:grid-cols-6`.
   - Card `p-2` → `p-2 lg:p-3`; thumbnail box `h-40` → `h-40 lg:h-48 xl:h-56 2xl:h-64`; name `text-sm` → `text-sm lg:text-base`.

## Constraints

- Class-only edits in those three files. No new components, no JS, no dependencies, no layout model changes.
- Keep all existing accessibility markup (aria labels, alt="", heading order) and the dark-mode classes.
- Do not touch `src/components/ui.ts` (its button size is shared by every page).
- No commits.

## Verification

- `npm test`, `npm run build`, `npm run lint`, `npm run check:brand` all green.
- `git diff` shows only the three files and only className strings changed.
