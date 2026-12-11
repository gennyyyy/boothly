# Reduce ambient background floaters

Confirmed brief (user picked both recommended options):

- **What**: `src/components/AmbientDecor.tsx` renders 7 drifting shapes; too distracting. Cut to 3 and slow the remaining drift.
- **Keep** (one accent per band): big heart (header band, top-right), tilted polaroid (footer band, bottom-left), diamond sparkle (left gutter).
- **Delete**: mini camera, soft sparkle, film strip, confetti trio — the 4 whole `<svg>` blocks plus their comments.
- **Slow**: bump the 3 kept shapes' inline `animationDuration`: heart 13s → 20s, polaroid 14s → 21s, sparkle 9s → 14s. Keep their negative `animationDelay`s.
- **Update** the file's header comment: "Seven floating shapes" → "Three floating shapes".
- **Do not touch**: static wallpaper tile, `src/index.css` keyframes/base durations (inline styles override), reduced-motion handling (already in index.css:112), any other file.

Done when: `AmbientDecor.tsx` renders exactly 3 SVGs with the new durations, and `npm run build` passes.
