# Remove ambient wallpaper tile

Follow-up to 2026-12-10-reduce-ambient-floaters (still too populated; the all-over repeat is the culprit). User confirmed: remove the tile, keep the 3 shapes.

- **Delete** in `src/components/AmbientDecor.tsx`: the `TILE` const (with its doc comment) and the static wallpaper `<div>` that paints it.
- **Update** the header doc comment: "Two ingredients" → one ingredient (the three floating shapes); drop TILE references, including the "painted under the floaters" sentence.
- **Untouched**: the 3 remaining SVGs and their durations, `src/index.css`, HomePage's `/hero-bg.svg` hero image (explicitly out of scope this round).

Done when: no `TILE`/`backgroundImage` remains in AmbientDecor.tsx, exactly 3 SVGs render, and `npm run build` passes.
