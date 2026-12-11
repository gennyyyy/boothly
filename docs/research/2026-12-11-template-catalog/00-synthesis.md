# Synthesis — the competitor template catalogue, ranked by use

**Date:** 2026-12-11 · **Inputs:** `01-software-library-catalogs.md` (8 vendors), `02-marketplace-bestsellers.md` (Etsy + 5 specialist stores, 23,841-layout census), `03-aesthetic-trends-2026.md` (14 trends, dated sources), `04-structure-census.md` (60 SKUs).
**Question:** which photobooth print templates do similar products actually ship and sell, in what order, and which can we add without code?

---

## 0. How the ranking was built

Four signals, in this priority. A design ranks higher when it scores on more of them:

| Signal | What it measures | Weight | Source of truth |
|---|---|---|---|
| **R — recurrence** | how many independent products ship the same archetype | highest | 8 vendor libraries (stream 1) |
| **V — supply volume** | how many catalogue items exist for it | high | templatesbooth/photoboothtemplates counts (stream 2) |
| **D — realised demand** | reviews / sold counts on individual listings | medium | Etsy listing counts (stream 2) |
| **T — search growth** | platform trend data | ordering only | Pinterest/Canva/Zola (stream 3) |

Rules applied:
- **Structural archetypes are ranked separately from skins.** Every vendor ships ~8 structures × N skins (Breeze: 145 templates = 8 grid codes × 10 occasions). Ranking skins above structures would produce a catalogue that looks different but prints the same.
- **D alone never outranks R+V.** One 2.7k-review listing is one seller's win; an archetype in 6 stores is the market's expectation.
- **A design already shipped is not a gap**, even if it scores #1 (see §2).

**Known ranking ceiling:** Etsy blocks direct fetch (403) and never publishes sold counts, so `order=highest_reviews` was unreachable. Demand figures are review counts as a lower bound. The true #1 Etsy listing may not be in this set.

---

## 1. The compiled master list — ranked

`Status`: **gap** = not in our library · **partial** = an adjacent starter exists · **shipped** = covered.
`Now?`: whether it is expressible as template data with today's schema (no code change).

### Tier A — ship first (high recurrence or high demand, buildable now)

| # | Template | Structure | Recipe (primitives) | Evidence | Status | Now? |
|---|---|---|---|---|---|---|
| 1 | **Blush Floral Gold Quinceañera** | 2×6 · 4-up (or 4×6 · 3-up) | Blush `#FDE7EF` ground; `double` frame gold `#C9A227` 10 px; Playfair title "Mis Quince"; gold `rect` filigree corners; 🌸/🦋 emoji; name + date footer | **D:** 2.7k reviews on one Etsy listing (highest seen). **V:** 464 quinceañera layouts. **R:** every store sells it, no browser booth has it | gap | ✅ |
| 2 | **Black & Gold Art Deco / Gatsby** | 2×6 · 4-up + 4×6 · 1-up | Noir `#0B0F19`; `solid` frame gold 8 px; Bebas caps title; gold `line` fan rules at corners; gold `rect` rule under title; `dateStamp` | **R:** widest spread of any design — 6 Etsy sellers, 6 specialist stores, dslrBooth store. **V:** 786 art-deco + 1,554 black-gold layouts | gap | ✅ |
| 3 | **Newsprint / Retro Newspaper** | 4×6 · 3-up | Paper `#E9E1CE`; masthead Playfair 120 px caps; 3 × `line` column rules; small-caps dateline; caption block; 1 hero + 2 small slot grid | **T:** Pinterest +420% (strongest search figure). **D:** 428 + 51 + 50 reviews across three listings. **R:** FotoMaster sells a dedicated newspaper booth; sold in ≥4 countries | gap | ✅ (halftone not) |
| 4 | **Sage Eucalyptus Wedding** | 4×6 · 2×2 + 2×6 · 3-up | Sage `#DDE3D5`; hairline `double` frame olive; Playfair names; one sprig image sticker; date footer | **D:** 363 reviews. **T:** Zola: sage = #1 2026 hue, 30% of couples. **R:** 3 stores + free lead magnet at a 4th | gap (Wedding is gold/cream, not sage) | ✅ |
| 5 | **Single Portrait Postcard** | 4×6 · 1-up | Cream ground; 48 px ornamental `double` frame; full-bleed slot; names + date cartouche at foot | **R:** 6+ vendors; Breeze's `1x1` is its largest layout family (v1–v7 per occasion). **V:** 4×6 = 57% of the 60-SKU census | gap | ✅ |
| 6 | **Magazine Cover** | 4×6 · 1-up | White; masthead Playfair 140 px; 2–3 rotated cover lines; `rect` barcode; 1 accent `#B91C1C`; head-overlap only as a `rect` cheat | **R:** Snappic first-class product; FotoMaster; Peek-A-Booth "Magazine" format. **V:** 117 layouts. Ops charge $1–2.5k for it | gap | ✅ (cheat) |
| 7 | **Graduation "Class Of"** | 2×6 · 4-up | Noir; gold confetti `circle`s; 🎓 sticker; "CLASS OF 2027" plain text (editable year); gold ribbon `rect`; `dateStamp` | **V:** 581 layouts, deepest category after wedding/birthday. **R:** Peek-A-Booth only; $7.2B market | gap | ✅ |
| 8 | **Butterfly Quinceañera (green / champagne)** | 2×6 · 3-up + 4×6 | White or sage ground; gold glitter `pattern:dots`; 🦋 stickers; 3 windows; editable name | **D:** 716 reviews × two colourways (same seller) | gap | ✅ |
| 9 | **Christmas Formal** | 2×6 · 4-up | Deep green or black-gold; `double` frame; snow ❄️/⭐; "Merry & Bright" script; date | **V:** 2,108 layouts — largest seasonal. **R:** all 7 vendors | gap | ✅ |
| 10 | **NYE "Cheers" / Midnight** | 2×6 · 4-up | Noir + gold; `film` or `double` frame; "CHEERS TO ____" text; star bursts; `dateStamp` | **V:** 1,305 layouts. **R:** 4 vendors | gap | ✅ |
| 11 | **Y2K Digicam** | 4×6 · 2×2 | Silver gradient `#E5E7EB`→`#9CA3AF`; `solid` frame; condensed numerals; LED-orange `#F97316` HUD line; ⭐ lens flare | **T:** "digicam" at a ten-year high. No vendor ships it as a print skin | gap | ✅ |
| 12 | **Purikura Deco Sheet** | 4×6 · 2×4 (8 frames) | Pastel gradient; `dashed` pink frame; dense emoji (≤8, our cap); rounded slots; handwriting text with white outline | **R:** Japan/Korea mechanics; LA Glam's #2 format. **T:** purikura aesthetic exporting | partial (Kawaii is 4-up) | ✅ capped at 8 |
| 13 | **Pink Gold Marble** | 4×6 · 4-up | Marble-ish gradient (2 stops, no texture map); thin gold frame; geometric `line` diamond behind title; caps | **D:** 82 reviews. **R:** 4 stores, 2 canvases each | gap | ✅ |
| 14 | **Gingham / Picnic** | 2×6 · 4-up | `pattern:checkers` red/white 24 px; white rounded photo windows; badge `circle`; slab sans | **R:** catalogue standard since 2014; 12 colourways sold as a bundle | gap | ✅ |
| 15 | **Film Sprocket Strip (edge-numbered)** | 2×6 · 4-up | Cream; `film` frame 46 px; per-frame `text` numerals in the margin; "27 EXP" micro-caption; `dateStamp` | **R:** 8/8 vendors ship a strip; `film` frame exists. **T:** analog +155%, PBX floor report | partial (Retro Film = same frame, no edge numbers) | ✅ |
| 16 | **Trading Card** | 750×1050 · 1-up | Thick coloured border; portrait window; name banner; 3 stat rows; rarity gem `shape`; corner symbol | **R:** Snappic first-class product + pack. **V:** 398 layouts | gap | ✅ |
| 17 | **Retro Polaroid** | 2×6 · 1-up (polaroid) | White; `polaroid` layout 96 px caption band; Caveat caption; `dateStamp`; warm filter | **T:** Instax 100 M units, 5th record year. **R:** operator print menus list "pocket/polaroid 4×3" | gap (guided has polaroid, starters do not) | ✅ |
| 18 | **Two-Up Portrait** | 2×6 · 2-up | Two large frames; large title in remaining space; couple names | **R:** dslrBooth "two pose"; Breeze `1x2` wedding v1–v3. Zero title-level SKUs in census → supported-but-unmarketed | partial (Story is 2-up 9:16) | ✅ |
| 19 | **6×8 Large Format Grid** | 1800×2400 · 4-up | Same grids, bigger margins; logo band; title + sub-line | **R:** Breeze 52 layouts, FotoMaster, Darkroom. **V:** none in census | gap | ✅ |
| 20 | **3-Up Logo Strip** | 2×6 · 3-up | 3 frames + a wide logo band; brand-safe, no ornament | **R:** Breeze: "similar to double strip of 4 but with more space for logos". 17/60 census SKUs | partial (Four Cut is 4-up) | ✅ |
| 21 | **Modern White Editorial Wedding** | 4×6 · 1-up or 2×2 | White; hairline rules; wide-tracked Didot/sans; names + date only | **D:** 80 + 50 reviews. **R:** 4 stores. Adjacent to Minimal/Mono Glam | partial | ✅ |
| 22 | **Coquette Bows** | 2×6 · 4-up | Blush gradient; `double`/`dashed` pink frame; ribbon from 2 rotated `rect`s + `circle` knot; hearts; script | **T:** past peak (2024 spike, absent from 2027 forecast) — decoration only | gap | ✅ |
| 23 | **Disposable Flash** | 4×6 · 4-up | Cream border; LED-orange date text; "27 EXP" caption; `vintage` recommendation only | **T:** analog +155%, but 2026 is correcting *away* from heavy colour cast | gap | ✅ |
| 24 | **2×6 Horizontal** | 1800×600 · 3-up | Landscape strip; wide title band | **V:** named TemplatesBooth category; **0/60** marketplace adoption | gap | ✅ — defer |

### Tier B — blocked by the template model (not a design decision)

These are real, common, and cannot be built as template data. Each needs a schema change, which needs an ADR first.

| Template | Evidence | Missing capability |
|---|---|---|
| **1+3 hero layout** | Breeze ships `1+3` in 4 occasions; dslrBooth lists "one large, three small" | Non-uniform slots — `slotRects` only builds equal cells |
| **Torn / tilted collage** | Canva +90%, Pinterest journaling +250% | Per-slot rotation (`syncSlots` pins `rotation: 0`) + masks |
| **Aura halo portrait** | ≥8 US operators sell it; FotoMaster preset | Subject cutout + radial glow behind silhouette |
| **Liquid chrome** | design-tool density only, no print evidence | Texture map + lighting; ship as flat gradient accent instead |
| **Halftone photo** | newsprint adjacent | Image processing on the photo, not a layer |
| **Silhouette masthead overlap** | magazine cover canon | Mask, or a rectangle cheat (used above) |
| **Green-screen backdrop** | 4 vendors ship it | Background keying in the capture pipeline |
| **360 video overlay** | 441 reviews; separate product line | Video pipeline, not print templates |

### Tier C — explicitly rejected

- **Bundles ("1000 templates for $45")** — product form, not a design; we cannot compete on volume and should not try.
- **Custom made-to-order** — a service, not a template class.
- **Puikura 8–12 frames** — our 8-photo clamp truncates it; ship the 8-frame version or nothing.
- **Cultural packs without a reader** — Lunar New Year / Ramadan / Diwali need non-Latin fonts and a native check before customer-facing copy (per `2026-12-08` research, unchanged).

---

## 2. Dedupe — what we already ship (do not rebuild)

| Shipped starter | Archetype it covers | Overlap with this research |
|---|---|---|
| Minimal | 2×6 · 4-up, white | Classic strip (#1 recurrence) |
| Retro Film | 2×6 · 4-up, `film` frame | Film sprocket — missing only edge numbering |
| Kawaii | 2×6 · 4-up, pastel/dashed/emoji | Purikura family, at 4 frames |
| Wedding | 2×6 · 4-up, cream + gold double | Ceremony strip — **not** sage |
| Party | 1200×1200 · 2×2, gradient | Square social card |
| Dark Mode | 2×6 · 4-up, noir | Nightlife strip |
| Twin Strip | 4×6 · 8 slots, two 4-up strips | **Doubled strip** — the single most common structural product (Breeze/Sparkbooth/dslrBooth/LumaBooth) |
| Five Up | 2×6 · 5-up | The gap nobody ships (every vendor caps at 4) |
| Contact Sheet | 4×6 · 8-up | 8-up ceiling |
| Wide Room | 1800×1200 · 3-up | 4×6 landscape (57% of census, merged) |
| Story | 9:16 · 2-up | Digital share |
| Four Cut | 2×6 · 4-up hairline (Korean) | Korean 4-cut — strongest international format |
| Monochrome Glam | 2×6 · 4-up B&W editorial | Mono glam — cheapest high-confidence pack |
| Scrapbook | 4×6 · 2×2 flat-lay | Collage approximation (tilt blocked) |

**14 starters cover 9 of the top structural archetypes.** The library's real gap is *skins and occasions*, not structures — with the two exceptions in Tier A #5 (1-up postcard) and #19 (6×8).

---

## 3. What this means for the build

1. **Most of Tier A is template data only** — new entries in `src/templates/`, no schema change, no new layout type, no new renderer path. Canvas and photo count are already dynamic.
2. **Two model gaps block real market archetypes**: non-uniform slots (1+3) and per-slot rotation (collage). Both are schema + ADR work, not template work. Separate decisions.
3. **Square needs a guided-format decision**: the model and the Party starter support 1200×1200, but `GUIDED_FORMATS` omits square. That is a product decision, not a blocker.
4. **Every design is content-fitted** (ADR 0008), so a new canvas alone is not a template — each candidate above specifies a layout whose slots fill that canvas's aspect.

### Suggested release waves

| Wave | Contents | Rationale | Deadline |
|---|---|---|---|
| **1 — Structural gaps** | #5 Single Postcard, #6 Magazine Cover, #16 Trading Card, #19 6×8, #20 3-up Logo Strip, #18 Two-Up | Covers structures no browser booth ships; zero cultural risk; no art assets | none |
| **2 — Highest-demand skins** | #1 & #8 Quinceañera, #2 Art Deco, #3 Newsprint, #4 Sage Wedding, #7 Graduation | The six designs with the strongest combined R+V+D evidence | graduation by 15 Mar 2027 |
| **3 — Seasonal** | #9 Christmas, #10 NYE, then Valentine's / Lunar NY / Ramadan from the 2026-12-09 backlog | Hard calendar dates drive operator buying | Sep 2027 (2026 window already tight) |
| **4 — Trend skins** | #11 Digicam, #12 Purikura-8, #13 Marble, #14 Gingham, #15 Film edge-numbered, #17 Polaroid, #21 White Editorial | Cheap, differentiating, low IP risk | none |
| **5 — Decoration layers** | #22 Coquette, #23 Disposable Flash | Past peak / low intensity — ship as variants, not packs | none |

---

## 4. Caveats carried forward

- **Etsy is not measurable directly** (403, no sold counts). Ranks 1, 8, 13 rest on review counts as a lower bound.
- **Supply ≠ demand.** Collection counts (464 quinceañera, 2,108 Christmas) measure what sellers stock. Corroborated by reviews and cross-store spread where possible; percentages are not demand share.
- **Pinterest figures have no denominator** (+420%, +155%, +90%). Direction only; use to order, never to forecast.
- **Selection bias in the structure census** (not random; 27/60 from one vendor; Etsy hides slot counts 75% of the time). 3-up vs 4-up is a tie, not a ranking.
- **Slot count is per strip, not per sheet.** A 4-up 4×6 print = 8 photos per guest. Any capacity maths must apply ×2.
- **4×6 pixel conventions disagree** (1200×1800 trim vs 1240×1844 bleed). Pick one and store it explicitly; we already use 1200×1800.
- **Contradiction on film look**: analog texture is durable, heavy colour cast is being rejected in 2026. Keep `vintage` a recommendation, never baked.

---

## 5. Decision needed before any template is added

Adding templates is implementation. Required sign-off:

1. **Scope**: Wave 1 only (6 structural) · Waves 1–2 (12) · all buildable (24).
2. **Model gaps**: park 1+3 and tilted collage as separate ADRs, or scope them now.
3. **Square format**: add to `GUIDED_FORMATS`, or keep it as a starter-only canvas.

Implementation then goes to `fullstack-developer` against a plan in `docs/plan/`, with `starterTemplates.test.ts` extended for every new entry.

---

## 6. Outcome (2026-12-11)

Confirmed scope: **Waves 1–2 (12 templates)**; model gaps parked; square stays starter-only.

Shipped in `dec8da1..ce41a0b`: six structural + six occasion templates, 26 starters total. Gates: 250/250 tests, brand check, `tsc -b`, oxlint. Plan archived at `docs/plan/done/2026-12-11-twelve-starter-templates.md`.

Two corrections came out of implementation, both measured rather than guessed:

- **Layout engine:** `slotRect` now floors vertical edges. Fitted grids sit flush against the reserved footer band, and rounding up could paint the last slot <1px into it. Horizontal centering unchanged; every slot moves ≤1px.
- **Newsprint** was re-specified from portrait to 1800×1200 landscape three-column: in portrait the masthead (48–173) sat on a first slot starting at 72, and the caption block had ~52px before the date band. It is still a 4×6.

Remaining backlog: waves 3–5 in §3, plus the two parked schema decisions (non-uniform slots, per-slot rotation) and the moon-shot of aura/chrome if the model ever gets masks.

