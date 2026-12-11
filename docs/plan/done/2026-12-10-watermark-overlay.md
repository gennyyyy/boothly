# Ambient layer becomes a watermark overlay

User confirmed: center must be populated, and the ambient layer sits behind opaque cards, so it can't show. Move the layer ABOVE content at ~20% overall opacity (faint watermark) while keeping it below the sticky header (z-40) and non-interactive.

Changes:
1. `src/components/AmbientDecor.tsx`
   - Container className: `pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none dark:opacity-40` → `pointer-events-none fixed inset-0 z-10 overflow-hidden select-none opacity-20` (drop `-z-10`, `dark:opacity-40`; single 20% opacity both themes).
   - Doc comment: describe the watermark overlay (above page content, below the z-40 sticky header; faint at 20%; still aria-hidden/pointer-events-none). Remove "negative z-index keeps it under all content" wording.
   - Per-shape classes unchanged (original strength is correct now that the container is 20%).
2. `src/App.tsx` — update the stale comment above the root div (currently says the div has no bg so as not to paint over the fixed -z-10 layer). New wording: the div keeps no background; AmbientDecor is a fixed 20% watermark overlay (z-10, under the z-40 header), so the page color comes only from html/body.

**Untouched**: shapes, positions, durations, `src/index.css`, no tile.

**Dev-server freshness**: curl the served modules after editing; expect 8 durations and `z-10`. Bump LastWriteTime if stale; never restart/kill the server.

Proof: `npm run build` passes; served AmbientDecor has `z-10` + `opacity-20` and 8 durations; headless screenshot shows faint motifs over the hero card.
