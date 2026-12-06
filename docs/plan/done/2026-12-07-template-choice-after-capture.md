# Template choice after capture — implementation plan

> Bounded change. Confirmed with user 2026-12-07.

**Goal:** Let users take photos first, then choose a strip template in Review with each template card previewing their actual photos.

**Architecture:** Client-only React/Vite app. The booth step machine (`settings → capture → review`) is unchanged. Only component placement and the thumbnail renderer change; the Zustand store, types, storage, and compositor stay untouched.

**Spec / brief:** See "Confirmed decisions" below. No separate design spec exists (bounded change).

## Confirmed decisions

- Template picker removed from the setup step entirely; setup keeps camera + photo settings only.
- Template picker lives in Review, after capture.
- Every template is shown regardless of slot count vs photo count. Card previews composite the taken photos into the template's slots: extra slots render as empty placeholders, extra photos are not used. What the card shows is what Continue produces.
- `applyTemplate` behavior stays as-is: it adopts the template's authored slot geometry and derives `photoCount` from its slot count. It does not touch the captured photos array.
- Home's "Use this template" entry, Result page, capture sequence, and persistence are out of scope.

## Files

- Modify: `src/features/booth/SettingsStep.tsx` — remove `BoothTemplatePicker` usage + import.
- Modify: `src/features/booth/ReviewStep.tsx` — render `BoothTemplatePicker` between the big strip preview and the retake list; update intro copy.
- Modify: `src/features/booth/BoothTemplatePicker.tsx` — copy changes ("Choose a template", "Each preview shows your photos in it."); pass captured photos into card thumbnails.
- Modify: `src/features/designer/TemplateThumbnail.tsx` — optional `photos?: readonly (ImageBitmap | null)[]` prop. With photos: `render(design, layout, photos, { scale })`, bypass the `WeakMap` cache (session photos change). Without photos: current cached behavior unchanged (designer library depends on it).

No store, type, storage, compositor, or dependency changes.

## Acceptance

- `npm test` passes.
- `npm run build` passes.
- `npm run lint` passes.
- `npm run check:brand` passes.
- Manual (dev server): take 4 photos → Review shows template cards composited with those photos → selecting a card updates the card's selected state and the big preview → Continue carries the chosen design to `/result`. Setup step no longer shows the picker.

## Notes

- No new test infrastructure exists for DOM/canvas components; existing gates plus the manual pass are the verification.
- `TemplateThumbnail` must not regress caching for the designer's `TemplateLibrary` when `photos` is omitted.
