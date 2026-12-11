# Restore ambient wallpaper tile, faint

Follow-up: removing the tile left the background flat. User confirmed: bring the tile back at ~50% strength.

- In `src/components/AmbientDecor.tsx`:
  - Restore the `TILE` const and its doc comment exactly as they were before the removal commit (`git log -p -- src/components/AmbientDecor.tsx` has them; the pre-removal version is the parent of the tile-removal change).
  - Restore the wallpaper `<div>` (first child of the fixed container, before the 3 SVGs), with one addition: `opacity-50` added to its className (className becomes `absolute inset-0 opacity-50`). This single class is the strength knob — do not edit fill opacities inside the data URI.
  - Update the header doc comment back to two ingredients: the faint static tile (mention `opacity-50`) + the three floating shapes.
- **Untouched**: the 3 SVGs (heart 20s/-2s, sparkle 14s/-5s, polaroid 21s/-6s), `src/index.css`, `src/pages/HomePage.tsx`, root `dark:opacity-40`.

Done when: tile div renders as first child with `opacity-50`, 3 SVGs unchanged after it, and `npm run build` passes.
