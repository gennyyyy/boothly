# Populate screen center: +3 faint shapes

User confirmed: 5 → 8 shapes, adding center presence. Keep all new shapes very small + faint (content sits above them; layer is -z-10).

In `src/components/AmbientDecor.tsx`, add (geometry verbatim from `git show HEAD:src/components/AmbientDecor.tsx`):

1. **Confetti trio** — just above center: `ambient-drift absolute top-[42%] left-1/2 -translate-x-1/2 w-5`, duration **13s**, delay **-5s**; soften the three circles' fills from original (`/55,/60,/50`) to **`fill-primary/35`, `/40`, `/30`**.
2. **Soft sparkle** (heart-path sparkle, right gutter mid): `ambient-drift absolute top-[52%] right-[3%] w-4 fill-primary/40`, duration **15s**, delay **-11s**.
3. **Tiny diamond sparkle** — left-of-center: same diamond geometry as the left-gutter one, `ambient-drift absolute top-[45%] left-[30%] w-3 fill-accent/30`, duration **16s**, delay **-3s**.

Header doc comment: "five floating shapes" → "eight floating shapes". Existing 5 untouched, no tile, index.css untouched.

**Dev-server freshness**: after editing, `curl http://localhost:5173/src/components/AmbientDecor.tsx` must show 8 `animationDuration` values (12s,15s,14s,13s,16s,13s,15s,16s). If stale, bump LastWriteTime, wait 2s, re-curl. Never restart/kill the dev server.

Done when: 8 SVGs, served module shows 8 durations, `npm run build` passes.
