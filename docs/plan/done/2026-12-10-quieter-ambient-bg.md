# Quiet ambient background further: tile 25%, two shapes

Follow-up: tile at 50% + 3 shapes still too populated. User confirmed both cuts.

In `src/components/AmbientDecor.tsx`:
- Tile div: `opacity-50` → `opacity-25`. Update its inline comment/doc references to say faint (25%).
- Delete the diamond sparkle SVG (left gutter, `top-[38%] left-[3%] w-5`, animationDuration 14s) and its comment.
- Header doc comment: "Three floating shapes" → "Two floating shapes"; drop "and the thin side gutters" from the band description (no gutter shape remains); mention tile at 25%.
- **Untouched**: heart (20s/-2s) and polaroid (21s/-6s) SVGs, `TILE` data URI, `src/index.css`, `src/pages/HomePage.tsx`.

Done when: tile renders at opacity-25, exactly 2 SVGs remain (heart, polaroid), and `npm run build` passes.
