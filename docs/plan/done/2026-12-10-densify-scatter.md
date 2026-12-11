# Densify ambient scatter: 8 → 14 shapes

User: "make the elements more dense." Count, not strength (strength already restored; overlay was rejected). Add 6 shapes, same vocabulary/geometry, original-strength fills, staggered 13–16s phases, all `ambient-drift`/`ambient-drift-tilt`. Placement targets the bands/edges that actually show background (behind cards; never over content).

In `src/components/AmbientDecor.tsx` add (geometry verbatim from existing shapes in the file):
1. Heart, small — top band, center-right: `ambient-drift-tilt absolute top-[64px] right-[32%] w-8 fill-primary/50`, 15s / -9s
2. Diamond sparkle — top band, left-of-center: `ambient-drift absolute top-[72px] left-[30%] w-4 fill-accent/45`, 13s / -6s
3. Confetti trio — top band, center: `ambient-drift absolute top-[66px] left-1/2 -translate-x-1/2 w-5`, fills `/45,/50,/40`, 16s / -2s
4. Soft sparkle — left edge, mid: `ambient-drift absolute top-[64%] left-[2%] w-5 fill-primary/50`, 14s / -7s
5. Diamond sparkle — right edge, mid: `ambient-drift absolute top-[66%] right-[2%] w-4 fill-accent/45`, 15s / -12s
6. Heart — bottom band, center: `ambient-drift-tilt absolute bottom-[90px] left-1/2 -translate-x-1/2 w-8 fill-primary/50`, 13s / -5s

Doc comment: "eight floating shapes" → "fourteen floating shapes". Existing 8 shapes, container (`-z-10`, dark:opacity-40), index.css: untouched.

**Dev-server freshness**: curl served module; expect 14 durations; bump LastWriteTime if stale; never restart/kill the server.

Proof: `npm run build` passes; headless screenshot shows a denser top band and edge scatter, no shapes over cards.
