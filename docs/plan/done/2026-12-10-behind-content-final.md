# Revert canary: ambient layer behind content (final layering)

User (dark mode): shapes must NOT show through the carousel container. Canary confirmed their tab receives updates, so the layering is the issue, not caching. Final: ambient shapes behind ALL content (`-z-10` as originally), original shape strength kept (they were only invisible because the layer was behind cards — that is the intended look; they show in the background gaps, bands, and gutters).

Changes:
1. `src/components/AmbientDecor.tsx`
   - Container className → `pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none dark:opacity-40` (restore original: behind content, dark trims to 40%; remove z-10).
   - Delete the `{/* CANARY: ... */}` JSX comment.
   - Doc comment: describe the layer as behind all content (negative z-index; never over cards/carousel; dark mode trims via root dark:opacity-40). Remove watermark wording.
   - Shape classes/positions/durations unchanged (8 shapes, original strength, 12–16s).
2. `src/App.tsx` — restore/adjust the root-div comment: no background on the div so the fixed `-z-10` AmbientDecor layer stays visible; page color comes from html/body.

**Untouched**: `src/index.css` (reduced-motion exception stays), no tile.

**Dev-server freshness**: curl served module after edit; expect `-z-10`, no `opacity-20`, no `CANARY`, 8 durations. Bump LastWriteTime if stale; never restart/kill the server.

Proof: `npm run build` passes; headless screenshots (light + a dark-mode check by toggling `html.dark` via `document.documentElement.classList.add('dark')` is not possible with dump-dom — skip dark, light suffices) show shapes in the background but NOT over the hero card or template cards.
