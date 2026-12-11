# No pattern + softer shapes

User confirmed: the repeating wallpaper is removed for good; the two drifting shapes shrink and fade a notch so the background stays clean without going flat.

In `src/components/AmbientDecor.tsx`:
- Delete the `TILE` const and its 88×88 doc comment, and the wallpaper `<div>` (the `opacity-25` one).
- Heart SVG: `w-16` → `w-12`, `fill-primary/70` → `fill-primary/50`. Duration/delay unchanged (20s/-2s).
- Polaroid SVG: `w-11` → `w-9`, `opacity-80` → `opacity-60`. Duration/delay unchanged (21s/-6s).
- Header doc comment: single ingredient — two floating shapes; remove all TILE sentences and the `dark:opacity-40`-on-tile note (root class stays, it still dims everything in dark mode).
- **Untouched**: `src/index.css`, `src/pages/HomePage.tsx`.

Done when: no `TILE`/wallpaper div remains, 2 SVGs render with the new sizes/opacity, and `npm run build` passes.
