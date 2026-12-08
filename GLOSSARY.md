# Glossary

- **Brand token** — the literal string `{{brand}}` in template footer/text values; resolved by `resolveBrandTokens()` before anything is drawn or exported. Must never reach pixels.
- **Strip** — the final composed image (background + frame + photos + elements + footer + date stamp).
- **Slot** — a `photoSlot` design element: a placeholder showing where a captured photo is drawn (cover-cropped, repositionable via its `offsetX/offsetY/zoom`).
- **Layout** — how slots are arranged: one of the six `LayoutType` presets or a custom `columns/rows/gap/padding/shape` config.
- **Design** — everything visual about the strip that isn't the photos: canvas size, background, frame, elements, footer, date stamp.
- **Template** — a named, saved `{ layout, design, thumbnail }` bundle, optionally carrying discovery metadata (`tags`, `recommendedFilter`, `pack`, `season`); starter templates ship with the app, user templates persist in `storageKey('templates')`.
- **Session photos** — captured `ImageBitmap`s held in memory only; never written to storage; cleared on refresh.
- **Compositor** — the pure `render(design, layout, photos)` function in `src/lib/compositor.ts`; the single drawing path shared by preview, editor, and export.
- **Design space** — the coordinate system of `canvasWidth/canvasHeight` that all element x/y/width/height use; export scales it by `scale`.
- **Reference canvas** — the stored `canvasWidth/canvasHeight` design space used by slot generation and element coordinates.
- **Fitted canvas** — the content-bounding-box output produced by `render()`; what previews and downloads show.
- **Booth step** — one of `settings → capture → review` inside `/booth`; tracked in store state, not the URL.
