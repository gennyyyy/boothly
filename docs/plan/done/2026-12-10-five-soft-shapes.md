# Background density: five soft drifting shapes

User confirmed: 5 floating shapes (we overshot the reduction). Keep the clean background (no repeating tile) and the soft/faint styling; added shapes are smaller + fainter than their originals.

Current 2 (keep as-is): heart (top-right, w-12, fill-primary/50, 12s/-2s), polaroid (bottom-left, w-9, opacity-60, 13s/-6s).

Add 3 back in `src/components/AmbientDecor.tsx` (SVG geometry verbatim from `git show HEAD:src/components/AmbientDecor.tsx`), with softened classes + staggered phases:
- Mini camera — header band, top-left: original `w-12 opacity-70` → **`w-9 opacity-50`**; duration **15s**, delay **-4s**; class `ambient-drift`.
- Diamond sparkle — left gutter, mid (`top-[38%] left-[3%]`): original `w-5 fill-accent/50` → **`w-4 fill-accent/40`**; duration **14s**, delay **-9s**; class `ambient-drift`.
- Film strip — footer band, bottom-right: original `w-16 opacity-60` → **`w-12 opacity-40`**; duration **16s**, delay **-7s**; class `ambient-drift`.

Positions/geometry/comment text recovered from HEAD (they were deleted earlier this session; working tree has 2 shapes only).

Update the header doc comment: "Two floating shapes" → "Five floating shapes".

**Untouched**: existing heart/polaroid, no tile pattern, index.css.

**Dev-server caveat (bit us twice)**: the Vite watcher on this machine misses some writes. After editing, check `curl http://localhost:5173/src/components/AmbientDecor.tsx` — if the served module doesn't show all 5 `animationDuration` values (12s/13s/15s/14s/16s), bump the file's LastWriteTime and re-check. Do not restart or kill the dev server.

Done when: 5 SVGs render, served module shows 5 durations, `npm run build` passes.
