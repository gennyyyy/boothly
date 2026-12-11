# Cormorant Garamond Italic — All App Text

**Status:** brief confirmed by user, 2026-12-11 (supersedes the display-only scope)
**Agent:** frontend

## Brief

The whole app chrome — body copy, headings, nav bar, buttons, inputs — uses
Cormorant Garamond **italic**. Inter is no longer an app font; it stays available to the
strip designer (`GOOGLE_FONTS`, default design font) and keeps loading for canvas use.

**Out of scope:** canvas/design font list, starter templates, brand config, colors,
layout.

## Changes

### 1. `src/index.css`

- `--font-sans: "Cormorant Garamond", "Playfair Display", serif;`
- Add `font-style: italic;` to the `body` rule so every descendant (nav, buttons,
  inputs, placeholders) inherits italic. Keep the existing `h1, h2` and `.font-display`
  italic rules as they are.

### 2. `index.html`

- Blocking (chrome) stylesheet: Cormorant Garamond only
  (`family=Cormorant+Garamond:ital,wght@0,400..700;1,400..700`); drop Inter.
- Deferred canvas stylesheet + `<noscript>` copy: add `family=Inter:wght@300..800`
  (Inter is still a design font — it must keep loading for the canvas).
- Update the comment: chrome face = Cormorant Garamond; canvas/design faces (Inter,
  Fredoka, …) are deferred.

### 3. Upright design-font previews (2 small inline-style additions)

These previews must keep showing the design face as it actually renders (upright);
without the override they inherit italic and get a synthetic oblique for fonts such as
Bebas Neue:

- `src/features/designer/PresetGallery.tsx` — `PresetSwatch` paper-chip span:
  add `fontStyle: 'normal'` to the inline `style` object.
- `src/features/designer/guided/steps.tsx` — title-style `ChoiceCard` label span:
  add `fontStyle: 'normal'` to the inline `style` object.

## Acceptance

- `npm run build`, `npm test`, `npm run lint` all pass.
- Built CSS contains `--font-sans:"Cormorant Garamond"` and a `body` rule with
  `font-style: italic`.
- Built `dist/index.html`: blocking stylesheet lists only Cormorant Garamond; Inter is
  in the deferred stylesheet and its `<noscript>` copy.
- Dev spot check: nav bar, headings, body copy, buttons, and inputs render italic
  Cormorant Garamond in light and dark; designer font previews stay upright.
