# Impeccable audit fixes — all pages

Confirmed with user 2026-12-10: scope **P1 + P2 + P3**, geometry **pills everywhere**.
Source of findings: `.impeccable/audit/2026-12-10T10-30-33Z__project.md` (15/20, 2 P1 / 6 P2 / 4 P3).

## Confirmed brief

- **What:** apply every audit finding to every page. Inter stays the body face (recorded brand choice); canvas selection blue stays (documented intentional in `index.css`).
- **How:** token-level fixes in `index.css` where the system owns the value; component-level fixes where the component owns the value. No new dependencies, no new abstractions, no DESIGN.md.
- **Done when:** `npm run lint`, `npm test`, `npm run build` pass; detector re-scan at 1280×800 and 390×844 reports no `undersized-ui-text` and no contrast findings; `/` and `/booth` still render.

## Out of scope

- Replacing Inter as the body font.
- Recoloring canvas selection/handles (sky) — deliberate editor chrome.
- Pixel-verifying dark mode or `/result` (theme is class-based, result needs in-memory photos).

## Exact tokens

| Token | Now | After | Reason |
|---|---|---|---|
| `--color-line-strong` light | `#b87c90` | `#b0738a` | 2.82 → **3.14** on `raised`; page 3.45, surface 3.71 |
| `--color-line-strong` dark | `#8a6373` | `#9a6a7c` | 2.86 → **3.29** on `raised`; page 4.02, surface 3.70 |
| `--color-danger-ink` | — | light `#ffffff`, dark `#2c1a21` | pressed/selected danger controls stay readable in both themes |

## Dispatch D1 — P1, tokens, geometry

Owner: `frontend`.

- `src/App.tsx` — reset window scroll to top when `pathname` changes (instant; no smooth), keep the existing focus move to `main`. Files: `App.tsx`.
- `src/index.css` — the two `line-strong` values above; add `--color-danger-ink` (both themes); **remove** `border-radius: 9999px` from `.bg-gray-900` (it also pill-ed pressed segmented tabs); add `@media (pointer: coarse) { input, select, textarea { font-size: 16px } }`.
- `src/features/camera/styles.ts` — `rounded-lg` → `rounded-full` on `primaryButton` and `secondaryButton` so camera buttons match the shell now that the bridge no longer forces radius.

Acceptance: hero "Design your own" border ≥3:1 against `raised`; camera primary+secondary both pills; pressed editor tabs keep `rounded-md`; mobile inputs 16px.

## Dispatch D2 — motion, type floor, touch, labels (depends on D1 tokens)

Owner: `frontend`.

- `src/features/booth/TemplateStep.tsx` — carousel glide becomes an instant scroll under `prefers-reduced-motion`; drop `motion-reduce:duration-300!` so the global 0.01ms kill applies to the card fade. Selection semantics and centring unchanged.
- `src/features/designer/TemplateLibrary.tsx` — `text-[10px]` "Starter" badge → `text-[11px]`.
- `src/features/booth/ReviewStep.tsx` — `text-[10px]` "Retake" chip → `text-[11px]`.
- `src/features/designer/EditorCanvas.tsx` — hit area of the 12–14px resize/rotate handles enlarged with a `before:` inset (visual size unchanged); `aria-label` humanized (`photoSlot` → `photo slot`).
- `src/features/designer/ui.ts` — `buttonClass` gains `pointer-coarse:min-h-9`; `focusRing` ring color `sky-600` → `focus`.
- `src/features/designer/fields.tsx`, `BackgroundPanel.tsx`, `PresetGallery.tsx` — `focus-visible:ring-sky-600` → `ring-focus` (form/inspector controls only; canvas chrome untouched).
- `src/features/designer/LayersPanel.tsx` — icon buttons `pointer-coarse:h-8 pointer-coarse:w-8`; ring `sky-600` → `focus`.
- `src/features/designer/YourDesignsDialog.tsx` — `bg-red-700` / `ring-red-600` / `aria-pressed:*-red-*` → `danger` tokens with `danger-ink` text (DQ1).

Acceptance: reduced-motion users get an instant selection with no scale/fade; no functional text under 11px; no Tailwind literal sky/red focus or selection colors left in designer form controls; handles keep visual size.

## Dispatch D3 — font payload, copy, meta

Owner: `frontend`.

- `index.html` — keep Inter + Fredoka blocking; move the six canvas faces to a second stylesheet loaded non-blocking (`media="print" onload="this.media='all'"` + `<noscript>` fallback). Trim Poppins to `wght@300..800` and Playfair to `wght@400..800` to match `WEIGHT_OPTIONS`.
- `src/pages/HomePage.tsx` — `text-pretty` on the hero paragraph (P3 straggler).
- `vite.config.ts` — add a second `theme-color` meta with `media="(prefers-color-scheme: dark)"` = `#221318`.

Acceptance: first paint no longer waits on the six display faces; canvas thumbnails still load faces on demand (`document.fonts.load` already handles this); hero paragraph has no one-word last line.

## Verification (architect)

1. `npm run lint` · `npm test` · `npm run build` — output seen.
2. Dev server, detector at 1280×800 and 390×844 on `/#/`, `/#/booth`, `/#/designer`, `/#/designer/advanced`.
3. Re-score; only the Inter slop warning should remain.
