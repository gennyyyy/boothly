# Template designer research — market trends and Boothly recommendations

**Date:** 2026-12-08
**Question:** how should Boothly make its template designer better by identifying the common trends in photo-booth software and template/design tools?
**Method:** four parallel research streams — photobooth product capabilities, editor UX patterns, 2024–2026 visual trends, and a read-only audit of the current designer. Detailed evidence lives in `01-photobooth-products.md`, `02-editor-ux-patterns.md`, and `03-visual-trends.md`.
**Status:** research and recommendations only. No code or product changes in this task.

---

## Answer in one page

1. **The market has converged on the model Boothly already uses**: a print-size canvas, N ordered photo slots, layered decorations, and a built-in visual editor. Every credible business platform does this; AI has not replaced it. Boothly's renderer and editor are structurally aligned with the market.
2. **The biggest gaps are not artistic — they are fit, lifecycle, and discovery.** Templates carry no metadata, cards do not say how many photos they use, the library has no edit/overwrite/draft flow, and there is no curated seasonal or trend rail. These are cheaper to fix than adding editor features, and they determine whether good templates actually get used.
3. **"Identifying trends" should be a curated, local system, not an algorithm.** Boothly has no backend and no telemetry by design. The practical answer is: metadata vocabulary (`tags`, `pack`, `season`, `recommendedFilter`), authored packs, fit badges, and a date-windowed seasonal rail. That is how trends become visible in the product.
4. **The strongest uncovered visual directions are Scrapbook, Monochrome Glam, and Editorial Print (newsprint/magazine cover)**, followed by Purikura Deco, Digicam 2002, and Seasonal Drops. Minimal, Retro Film, Kawaii, Wedding, Party, and Dark Mode cover moods; they do not cover formats, occasions, or scrapbook.
5. **Keep what already works**: own-photo previews, copy-on-apply, after-capture choosing, Review-as-constrained-chooser, Result read-only, Designer separate, print sheet as an export. Do not add a second canvas editor or AI-generated templates.

---

## 1. Three kinds of trend that matter

### 1.1 Product/feature patterns

Across 12 business-grade platforms, ranked by universality (detail in `01-photobooth-products.md`):

| Rank | Pattern | Status | Boothly |
|---|---|---|---|
| 1 | Layered print composition: canvas + photo slots + layers | Table stakes | Already |
| 2 | Built-in visual editor; Photoshop is the exception | Table stakes | Already |
| 3 | Ready-made library organised by occasion/season | Table stakes | Partly — six starters, no categories |
| 4 | Print formats as first-class dimensions (2×6, 4×6, square) | Table stakes | Partly — sizes exist, no authored variants |
| 5 | Template as a portable, reusable business asset | Expected | Weak — save-as only, no edit/export |
| 6 | Guest layout choice with live preview | Differentiator | Already in Review; no fit metadata |
| 7 | AI split: background removal table stakes; generative design emerging | Emerging | None; optional later |
| 8 | Browser/cloud design studio decoupled from the booth app | Emerging | Native advantage |

Two findings deserve emphasis:

- **Interchange is the industry's tell.** Breeze ships `.pblt`, LumaBooth ZIP, FotoMaster JSON, Darkroom a single-file bundle; where no native format exists, a transparent PNG overlay is the de-facto standard used by a 23,000-layout third-party market. Boothly currently has no import/export, which limits it to its own library.
- **AI is an effect layer, not a template model.** Background removal is now table stakes (Darkroom on-device, Touchpix offline, Breeze, Curator); generative design appears as a two-frame template or an overlay generator feeding the same model. No vendor has replaced templates with generation.

### 1.2 UX patterns

The detailed catalog is in `02-editor-ux-patterns.md`. Applied to Boothly:

| Pattern | Evidence | Boothly action |
|---|---|---|
| Preview every template with the user's own photos | CapCut, Snappic; Boothly already does it | Keep — strongest existing pattern |
| Card metadata answers "will this fit?" (photo count, format) | CapCut makes clip count a hard requirement | **Adopt — clearest gap** |
| Apply = independent copy, not live link | Figma, Breeze, CapCut | Already |
| Constrained chooser separate from full editor | CapCut, Figma, all booth vendors | Already — keep Result read-only |
| Authored variants via copy/resize, never auto-reflow | Canva, Adobe Express, Breeze | Adopt for strip/postcard/square |
| Local draft autosave and exit recovery | Canva, Figma | Adopt for Designer |
| Curated seasonal/new rails; curated not personalised | CapCut, PicCollage, Snappic | Adopt, date-windowed |
| Every drag has a keyboard/single-pointer equivalent | WCAG 2.2, Breeze | Audit; property fields already exist |
| Search/categories only when the corpus justifies it | Canva et al. | Wait until ~20–30 templates |

Key insight: Boothly's Review picker already does the hardest thing — showing the user's actual photos — but it shows every template regardless of how many photos were taken. Extra photos are silently unused; extra slots render empty. That undermines the preview's trustworthiness and costs nothing to fix.

### 1.3 Visual trends

Detailed catalog with dates and confidence in `03-visual-trends.md`. The directions with the strongest evidence and weakest current coverage:

| Direction | Evidence strength | Current coverage | Recommended pack |
|---|---|---|---|
| Scrapbook / collage / junk journal | High — NYT, LA Times, Canva +90% DIY/collage, Michaels +63%, Faire +317% | None | **Scrapbook** (strip + square) |
| Monochrome / B&W glam | Medium-high — operator booking data + wedding editorial | None; Dark Mode is nightlife, not studio mono | **Monochrome Glam** |
| Newsprint / editorial print | High search — Pinterest "newspaper photobooth" +420%; FotoMaster productised Nov 2026 | None | **Newsprint** |
| Magazine cover | Medium — sold as a premium corporate format; mature | None | **Magazine Cover** (generic mastheads only) |
| Purikura / dense kawaii deco | Medium — single operator + kawaii market growth; Kawaii starter covers palette, not density | Partial | **Purikura Deco** |
| Digicam 2002 (the camera, not McBling) | High — digicam searches at 10-year high; compact shipments +30% YoY | None; Party covers birthdays | **Digicam 2002** |
| Seasonal drops (Halloween/Holiday) | Medium-high — catalogue demand, annual repeat | None | **Seasonal Drops** |

The three best-supported bets are **Scrapbook** (best cultural evidence, zero coverage), **Monochrome Glam** (best booking evidence, cheapest to build), and **Editorial Print** (strong search signal plus a major vendor launch). Y2K is split: the photographic look (digicam/flash) is durable; the McBling/rhinestone half is tiring. Build the camera, not the velour.

**Hard constraints from the current renderer**, so packs stay buildable:

- `syncSlots` always regenerates photo slots at `rotation: 0`; scrapbook tilt must live in tape shapes and stickers (`src/lib/layouts.ts`).
- No text wrapping/auto-fit, no opacity/blend/masks, no per-slot borders. Recipes must use existing primitives.
- `dateStamp` is ISO `YYYY-MM-DD`; no custom date formats without code.
- Photos are session-only; templates persist locally; no network.

---

## 2. Where Boothly stands

**Strengths**

- Single canvas renderer shared by preview, editor, result, and export (ADR-0002) — the model the market converged on.
- Capable flat editor: elements, layers, snapping, rotation, numeric properties, 50-step undo, eight fonts, backgrounds, frames, quick-add presets.
- Own-photo template previews in Review — a top-tier pattern.
- Copy-on-apply, after-capture choosing, Review chooser vs. Designer separation.
- Filter on Review now bakes into photos from a raw original, so a template can safely recommend a filter.
- Minimal is the default starter, so the first experience is a real template rather than a bare canvas.

**Gaps that limit trend work**

1. **No template metadata** — no tags, pack, season, format, or recommended filter. Cards cannot be filtered, grouped, or trusted; trend discovery has nothing to stand on.
2. **No fit signal** — the picker shows all templates regardless of photo count; users silently lose photos or get empty slots.
3. **No template lifecycle** — no edit action from the library, no overwrite, no draft autosave or exit guard. Improving a template means recreating and saving a copy.
4. **No authored format families** — one canvas per template; strip/postcard/square variants are not modeled, and auto-reflow would be dishonest.
5. **Photo-blind designer** — gray placeholders in the editor; no way to test crop/fit with real photos before saving.
6. **Accessibility debt** — 12 px pointer-only resize/rotate handles; some canvas actions lack a single-pointer alternative.

---

## 3. Recommendations, prioritized

### P0 — do first (prerequisite for everything trend-related)

**A. Add optional template metadata.**
`tags: string[]`, `recommendedFilter: FilterId | null`, `pack: { id, name, order }`, `season?: { from, to }` (ISO MM-DD), and optionally `format` when families ship. Keep everything optional; derive `photoCount` from slots and do not store it. Old saved templates must validate without migration; unknown fields are ignored by current storage validation.

Why: one schema change unlocks fit badges, pack grouping, seasonal rails, filter hints, and trend vocabulary. It is the difference between a list of templates and a system that can express trends.

Success signal: every starter and user template can be described by tags/pack/season without touching layout or design; old localStorage payloads still load.

**B. Show fit and filter metadata on every picker card.**
Add a photo-count badge ("4 photos"), a mismatch state ("Uses 4 of 6" / "2 photos unused"), and warn before applying a template that would drop photos. Surface `recommendedFilter` as a chip ("shoot in B&W") and, if the user accepts, set the Review filter so the raw photos are re-baked. Do not apply it silently.

Why: highest-value, lowest-complexity UX fix; prevents silent photo loss; makes the own-photo preview honest. CapCut treats media count as a hard requirement; PicCollage lets frames adapt.

Success signal: applying a mismatched template never silently discards photos; the card and the preview agree on count and look.

**C. Author the first two packs with existing primitives.**
Monochrome Glam (600×1800, mono, Playfair/Inter, `recommendedFilter: bw`) and Scrapbook (1200×1800 + 1200×1200 variant, tape shapes, Caveat, `recommendedFilter: warm`). No new renderer features.

Why: the strongest evidence in the entire study with zero current coverage; both are buildable with today's elements. Scrapbook's tape tilt must be decorative shapes, not rotated slots.

Success signal: both packs load as starters, pass storage validation, and render correctly in Review with real photos.

### P1 — next

**D. Template lifecycle: edit, overwrite, draft autosave.**
Add an "Edit" action from Home/Review that loads a template into the Designer. Starters remain read-only (editing copies); user templates get explicit "Save changes" vs. "Save as new". Autosave the working draft (design + layout, never photos) and restore it on return; guard exit.

Why: today the only way to improve a template is to rebuild and duplicate it. The market treats templates as reusable business assets; Boothly cannot.

**E. Authored format families.**
Ship strip/postcard/square as separate authored variants with a "Duplicate for another size" action and shared `pack`/variant metadata. Do not auto-reflow; absolute positions make automatic reflow dishonest. Keep print sheets as export, not templates.

Why: the 2×6 strip is now the nostalgic choice, not the default. Multi-format is standard in the market; the report's visual packs already assume strip + square.

**F. Curated discovery rail.**
Once metadata exists, add pack rows, a small "New / Seasonal" rail with explicit dates, and category chips. Keep all starters visible; retire seasonal packs by date, never hide the base library. Do not add search or a filter panel until the library passes roughly 20–30 templates.

Why: users browse by occasion, not by trend name. Curated rails provide freshness without telemetry or fake popularity counts.

**G. Accessibility pass on the designer.**
Expand handle hit areas to at least 24×24 CSS px (44 px on touch), ensure every drag has a property-field or button equivalent, verify focus order and labels, and check contrast on canvas chrome. Property fields and layer buttons already provide most alternatives.

Why: WCAG 2.2 requires a single-pointer alternative; the current handles are pointer-only.

### P2 — later, only with a real need

**H. PNG overlay import/export and JSON template exchange.** The industry's lowest-common-denominator format; would open the third-party ecosystem. Needs asset handling and validation.
**I. Background removal / AI effects.** Table stakes in the market, but a privacy and technology decision, not a template-schema change. Prefer on-device if pursued; never send photos without explicit consent.
**J. Per-guest text tokens** (name, team, stats) for trading-card keepsakes. The visual research holds this format until the data model supports it.

### Do not build

- AI-generated templates as a v1 feature; the market uses AI as an effect layer feeding the same template.
- A second canvas editor in Review or Result.
- Auto-reflow across aspect ratios.
- Live-linked templates or starter mutation.
- Search/filter panels for a six-template library.
- Personalised "For You" ranking or fake usage/popularity counts (no backend, no telemetry).
- Packs that depend on trademarks: Vogue/Elle/TIME, Sanrio/Pokémon/Labubu, real newspaper mastheads, sports teams.

---

## 4. How to keep identifying trends

Turn trend discovery into a small, repeatable editorial process rather than an algorithm:

1. **Maintain a trend vocabulary in the metadata.** Tags use prefixed facets: `occasion:*`, `trend:*`, `format:*`, `palette:*`, `audience:*`. Rule: 1 occasion + 1 trend + 1–2 formats + 1 palette, max six tags. More than that and every filter matches everything.
2. **Quarterly scan with a fixed source list.** Pinterest Predicts (December), Etsy seasonal reports, Zola/Eventbrite wedding and event studies, vendor launches (FotoMaster, Darkroom, Sparkbooth, Breeze, Snappic), and template-market catalogues. Record date and evidence tier.
3. **Score every candidate before art is commissioned.** Evidence tier (platform data > operator/vendor observation > editorial), longevity (evergreen / seasonal / fad), primitive fit (buildable without renderer changes), IP risk, and effort. Ship only when evidence and buildability agree; hold when either is weak.
4. **Run the seasonal calendar, not the roadmap.** Halloween art final by mid-August; holiday by mid-October. Every seasonal pack gets a `season` window and a retirement date.
5. **Enforce brand safety as a test.** A denylist of trademarks and real mastheads on template names/tags is cheap and prevents the most likely mistake in the magazine/Y2K packs.
6. **Accept the data limit.** Boothly has no first-party pick data today. The visual report's trend claims are search growth or vendor booking mixes, not sales. If opt-in telemetry is ever added, log template ID + photo count only, never images; until then use small usability tests and manual pick counts, and say so when reporting trends.

---

## 5. Risks, unknowns, and source quality

- **Search growth is not demand.** Pinterest's +420% "newspaper photobooth" is search growth with no base volume; vendor booking mixes are biased to what they sell. Treat everything as directional.
- **No unit-sales evidence exists** for strip designs across the industry. The only first-party signal Boothly could own is its own template choices.
- **Trend timing.** Pinterest Predicts 2027 lands around December 2026 and may supersede several visual recommendations. Re-check the scrapbook, digicam, purikura, and seasonal bets before commissioning later packs.
- **IP risk is concentrated in three packs** — magazine cover (real mastheads), purikura/kawaii (characters), Y2K (McBling brands). Generic names and original shapes only.
- **Technical limits** — no auto-reflow, no rotated slots, no text wrap, no opacity/blend, one localStorage key, session-only photos. Recommendations above stay inside these limits.
- **Spot checks performed for this synthesis:** CapCut media requirements (verified), Zola 2026 First Look (verified: 11,500+ couples, sage green 30%), Booth.Events 1,000+ templates/browser editor/PDF import (verified), Canva 2026 "Imperfect by Design" +90% DIY/collage (verified), Touchpix 300+ designs/offline background removal (verified), Darkroom iPad template designer/background removal (verified), Pinterest 2026 wedding figures (verified through multiple partner and press reproductions; the newsroom URL itself returned a redirect loop in this environment), `syncSlots` rotation: 0 (verified in `src/lib/layouts.ts`).
- **Flagged in the detailed files:** Etsy 403s (figures are secondary-sourced), Adobe 403s, Darkroom KB article body unverified, Photo Booth Pro and LookBooth rows unverified/defunct, no WeddingWire 2026 report located.

---

## 6. Source files

- `docs/research/2026-12-08-template-designer-trends/01-photobooth-products.md` — 14-product matrix, 39 sources.
- `docs/research/2026-12-08-template-designer-trends/02-editor-ux-patterns.md` — lifecycle pattern catalog, 49 sources.
- `docs/research/2026-12-08-template-designer-trends/03-visual-trends.md` — 14-trend catalog, 7 pack recipes, 47 sources.
- Current-state audit was delivered in-session (not written to a file): designer capability inventory, data model, UX gaps, technical constraints.

---

## 7. Suggested next decision

The metadata and fit work (P0 A/B) is the prerequisite: it makes everything else measurable and makes the first packs trustworthy. Recommended sequence:

1. Approve an ADR/plan for optional template metadata + picker fit badges.
2. In parallel, commission the Monochrome Glam and Scrapbook designs against the current primitives.
3. Revisit later packs after Pinterest Predicts 2027 lands and the metadata is live.
