# Hero: replace logo + CTAs with two rotated template previews

> Bounded UI change. Confirmed with user 2026-12-10. One file: `src/pages/HomePage.tsx`. No new components, no behavior change, no data/schema/API impact.

## Confirmed brief

- **What:** In the landing hero only, remove the logo + "Lovelle" label and both CTA buttons (`Start photo booth`, `Design your own`). Put two live template previews in their place, in the right-hand column, each slightly rotated to the right, stacked on top of each other (overlapping fan).
- **How:** Reuse existing pieces — `TemplateThumbnail` and `STARTER_TEMPLATES`. Chosen pair: **Retro Film** (`starter-retro-film`, warm cream + film border) and **Kawaii** (`starter-kawaii`, pink pastel) for contrast against the white page. Pure decoration: `aria-hidden`, `pointer-events-none`, no links.
- **Stays:** the `<h1>` `{BRAND.tagline}` and the supporting paragraph. Header nav (Home/Booth/Designer) still reaches every route; template cards below still launch the booth — so nothing becomes unreachable.
- **Done when:** `npm run build` green; hero shows copy left, two slightly tilted overlapping strips right, no logo and no buttons.
- **Out of scope:** the global header (`App.tsx`), `Logo.tsx` itself, `TemplateLibrary`, the CTA removal anywhere except this hero.

## Implementation notes (architect)

- Drop the now-unused imports: `Link`, `Logo`, `primaryButtonClass`, `secondaryButtonClass`. Keep `BRAND`.
- Overlap the two strips with a negative top margin on the second; ring/border so they read as separate cards on `bg-raised`.
- Mobile: stack under the copy, smaller, same tilt. Keep the existing responsive column breakpoints.
- Do not add a component or props to `TemplateThumbnail`.
