# Denser ambient shapes: restore original element strength

User: "still not noticeable — make the elements denser." The over-faint sizes/opacities were the mistake; the original element strength (pre-session) was fine — what made it noisy then was the wallpaper tile (stays removed) and faster timing (stays 12–16s).

In `src/components/AmbientDecor.tsx`, bump all 8 shapes to original strength (values from `git show HEAD:src/components/AmbientDecor.tsx`), positions and durations unchanged:

- Heart (top-right): `w-12 fill-primary/50` → **`w-16 fill-primary/70`**
- Camera (top-left): `w-9 opacity-50` → **`w-12 opacity-70`**
- Left diamond sparkle: `w-4 fill-accent/40` → **`w-5 fill-accent/50`**
- Confetti trio (center): `w-5` → **`w-6`**; fills `/35,/40,/30` → **`/55,/60,/50`**
- Center diamond: `w-3 fill-accent/30` → **`w-4 fill-accent/40`** (one notch under the gutter copy)
- Right soft sparkle: `w-4 fill-primary/40` → **`w-[18px] fill-primary/70`**
- Polaroid (bottom-left): `w-9 opacity-60` → **`w-11 opacity-80`**
- Film strip (bottom-right): `w-12 opacity-40` → **`w-16 opacity-60`**

**Untouched**: positions, durations/delays, no tile, `src/index.css`, doc comment stays "eight floating shapes".

**Dev-server freshness**: curl the served module after editing; expect 8 `animationDuration` values; bump LastWriteTime if stale; never restart/kill the server.

Done when: all 8 shapes show the new classes, `npm run build` passes, served module has 8 durations.
