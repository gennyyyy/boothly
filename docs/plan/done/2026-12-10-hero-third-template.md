# Hero banner: third template in the collage

User: the hero's template collage has two; add another.

In `src/pages/HomePage.tsx` (current state: `HERO_PREVIEWS = ['starter-retro-film', 'starter-kawaii']` mapped over `STARTER_TEMPLATES`, fan classes chosen by an index ternary):
- Append `'starter-four-cut'` to `HERO_PREVIEWS` (clean white strip; contrasts with the dark film + pink kawaii).
- Replace the binary index ternary with a 3-step fan constant, e.g.:
  ```ts
  /** Staircase fan for the hero previews, one entry per slot. */
  const FAN_CLASSES = ['origin-top rotate-[4deg]', '-ml-10 mt-3 origin-top rotate-[7deg]', '-ml-10 mt-6 origin-top rotate-[10deg]']
  ```
  and use `FAN_CLASSES[index] ?? FAN_CLASSES[FAN_CLASSES.length - 1]` in the card className.
- Update the HERO_PREVIEWS comment: "tilted into a fanned pair" → trio (three templates).

**Untouched**: hero-bg.svg, TemplateThumbnail, grid column widths (3 overlapped cards fit the 20–28rem column, incl. mobile).

Proof: `npm run build` passes; headless screenshot of `/` shows three overlapping template cards on the hero's right, no layout overflow.
