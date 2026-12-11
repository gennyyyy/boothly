# Hero art: move camera + polaroid to the left

User: the pink camera and polaroid in the landing hero banner should sit on the left side instead of the right.

In `public/hero-bg.svg` (1200×520 canvas, used as the HomePage hero backdrop):
- `#camera` group: `transform="translate(854 102) rotate(-3 75 32)"` → `transform="translate(120 102) rotate(-3 75 32)"` (same y, same rotation).
- `#polaroid` group: `transform="translate(1012 98) rotate(7)"` → `transform="translate(292 98) rotate(7)"` (keeps the polaroid to the right of the camera, same spacing/relative arrangement, same rotation).
- Nothing else in the file changes (film strips, hearts, confetti stay).

Done when: the two groups sit in the left third of the canvas, `npm run build` passes, and a headless screenshot of `/` shows the camera + polaroid at the hero's left side.
