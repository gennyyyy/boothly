# Ambient float visible even under OS reduced-motion

Root cause of "never saw the floating animation": user's Windows animation setting is off → `prefers-reduced-motion: reduce` → global kill freezes all animation to one frame. User confirmed: opt only the ambient decoration out, and make the drift visible (12–13s cycles, ~12px lift).

Changes:

1. `src/index.css`
   - Global reduced-motion kill (line ~112): exclude the two ambient classes from the `*` selector: `*:not(.ambient-drift):not(.ambient-drift-tilt), *::before, *::after { ... }` (pseudo-elements stay killed). Keeps honoring the preference everywhere else.
   - Keyframes: `ambient-drift` 50% translateY -10px → **-12px**; `ambient-drift-tilt` 50% translateY -8px → **-10px** (rotate values unchanged).
   - Update the two comments: the ambient comment must state these animate regardless of reduced-motion by explicit product choice; note the `:not()` exclusion.

2. `src/components/AmbientDecor.tsx`
   - Heart inline `animationDuration` 20s → **12s** (delay -2s kept).
   - Polaroid inline `animationDuration` 21s → **13s** (delay -6s kept).
   - Doc comment: add one line that motion intentionally ignores reduced-motion (pure decoration, product decision).

**Untouched**: sizes/opacities/positions, TILE (gone), HomePage, all other reduced-motion behavior.

Done when: `npm run build` passes; grep confirms `:not(.ambient-drift)` in the kill rule; inline durations are 12s/13s.
