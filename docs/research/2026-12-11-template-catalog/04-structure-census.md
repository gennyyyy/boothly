# Stream 4 — Print Template Structure Census

**Question:** among photo-booth print templates that are actually sold and shipped, how often does each **photo-slot count** appear? Secondary: how often does each **canvas** appear?

**Denominator: N = 60 template SKUs.** Full tally below.

---

## Method

**Observation unit** = one purchasable template SKU (one layout file set for one canvas + slot-count combination). A design sold as three separate "3-up / 4-up / square" SKUs counts as three observations, because that is three shipped artifacts a booth owner actually deploys. Counting per *design family* instead would collapse the variable under study.

**Slot count was read only from a stated signal** — product title ("3-up Strips", "4-up Strips", "3-pose Postcard"), layout code ("1+3", "1x1", "2x2"), or an explicit sentence in the preview/description ("three photo placeholders", "3 Windows", "four photo frames"). Where a title named only the canvas — e.g. *"4x6 Newspaper Photobooth Template"* — the slot count was recorded **unstated** and left alone. No inference from file contents, no guessing from thumbnail counts. 23 of 60 came out unstated, and that is itself the most useful number in this file.

Sources, all read as search-result summaries and product pages (no deep crawling, small fetches):

| # | Source | Type | Observations |
|---|--------|------|--------------|
| A | **photoboothtemplates.com** — catalogue listings and product pages (Fiesta, Digital Camo, Vertical Stripes, Floral Division, Par-Tee Time, Ever Elegant theme, Geometric Birthday theme, Botanical / Cherry / Holiday Cookies series) | Dedicated template vendor; explicit `N-up` / `N-pose` in SKU titles | **27** |
| B | **Etsy** marketplace — search results and listing titles/descriptions (graduation, newspaper, quinceañera, baby shower, wedding, LumaBooth welcome-screen queries) | Marketplace, long-tail indie sellers | **20** |
| C | **templatesbooth.com** — wedding + graduation collections, `2x6-strips` and `2x6-horizontal` browse pages | Dedicated template vendor; **canvas-first** naming | 0 slot observations — see below |
| D | **Breeze Systems / SMOVE** — DSLR Remote Pro Photobooth Setup Wizard preset layouts + SMOVE 6x4 template catalogue | Software vendor shipping layouts to operators | **13** |

### Why source C contributed no slot counts

TemplatesBooth does **not** name templates by slot count. Its browse taxonomy is canvas-first: `2x6 Photo Strip`, `2x6 Horizontal`, `4x6 Postcard (Portrait)`, `4x6 Postcard (Landscape)`, `4x6 Half & Half`, `Square Overlay` — plus non-print categories (welcome screens, animated overlays, mirror booth start screens). Slot count survives only as a **filter facet** ("Photo Quantity: 1 Image / 2 Images / 3 Images / 4 Images") and as prose:

> "Every set comes as 2x6 wedding photo strips with **two, three or four photos**, so you can print two strips on one 4x6 sheet, plus 4x6 prints in portrait and landscape and square layouts." — templatesbooth.com/collection/wedding

> "2, 3 & 4-photo strip layouts" — templatesbooth.com/browse/2x6-strips

A TemplatesBooth product is a **set spanning several slot counts**, not a slot-count SKU. Counting it would mean guessing which of 2/3/4 the buyer prints, so it is excluded from the slot tally rather than guessed. It remains the best canvas evidence, and one catalogue fact is worth recording: the 2x6-strips browse view reports **"Showing 4,283 out of 23,841 items"** — the whole catalogue is ~23.8k items across all layout types.

### The cut-stage problem (a real trap in this data)

A "2x6 photo strip" and a "4x6 portrait print" are frequently **the same physical print at different cut stages**. Breeze document it directly:

> "if you printing a double strip of 3 or double strip of 4 photos and are using a dyesub printer which can cut a 4"x6" sheet into two 2"x6" strips you need to select this option in the printer driver"

Consequence for this census: **slot count is per strip, not per sheet.** A "4-up strip" prints 8 photos on one 4x6 sheet (two strips side by side); a "3-up strip" prints 6. Any product decision that reads "4-up" as "4 photos per guest" is off by a factor of two. This is why canvas below keeps *strip* and *4x6 sheet* as separate categories rather than merging them.

---

## Table 1 — Photo-slot count frequency

Denominator N = 60 (A 27 + B 20 + D 13).

| Slot count | n | % of 60 | % of stated (n=37) | Where it comes from |
|---|---:|---:|---:|---|
| 1-up | 2 | 3.3% | 5.4% | Breeze "Single photo" wizard preset; SMOVE `1x1`. **Only from software vendor, never a marketplace SKU.** |
| 2-up | 0 | 0.0% | 0.0% | Documented as supported (TemplatesBooth "two, three or four photos"; `2 Images` facet) but **no SKU in this sample leads with it** |
| 3-up | 17 | 28.3% | 45.9% | A: 11, B: 4, D: 2 |
| 4-up | 18 | 30.0% | 48.6% | A: 8, B: 1, D: 9 |
| 5-up | 0 | 0.0% | 0.0% | — |
| 6-up | 0 | 0.0% | 0.0% | — |
| 8-up | 0 | 0.0% | 0.0% | — |
| **unstated** | **23** | **38.3%** | — | A: 8, B: 15, D: 0 |
| **Total** | **60** | 100% | | |

**Reading it:** 4-up leads but only barely — 18 vs 17 for 3-up, a difference of one SKU, well inside sampling noise. Treat 3-up and 4-up as **co-dominant**, not as a ranked pair. The genuinely solid facts are the tails: 1-up is a software preset rather than a bought product, 2-up never appears as a title despite being universally supported, and 5/6/8-up have **zero** cells in this sample.

Unstated rate splits hard by source and that split is the finding: **0/13 at the software vendor** (layout codes are unambiguous by necessity — the wizard has to build a specific grid), **8/27 (30%) at the vendor with `N-up` naming**, **15/20 (75%) on Etsy**. Marketplace titles optimise for occasion + canvas keywords, not structural specs. A slot-count census built only from Etsy would return 75% unstated and be useless.

---

## Table 2 — Canvas frequency

Denominator N = 60. Categories kept separate where the cut stage or orientation differs.

| Canvas | n | % of 60 | Notes |
|---|---:|---:|---|
| 4x6 portrait (incl. strips printed on a 4x6 sheet) | **23** | 38.3% | Default at both vendors: photoboothtemplates.com strip listings carry `print-size: 4" x 6" Portrait (1240 x 1844 px) @ 300 dpi` |
| 4x6, orientation unstated | 10 | 16.7% | "Postcard" / "4x6" titles that don't say which way |
| 2x6 strip only | 8 | 13.3% | Marketplace standard |
| Other / non-standard (1x1, 2x2 grid, 1+3 composite, multi-format bundles) | 9 | 15.0% | Bundle SKUs nest several canvases — logged once as "other" |
| Multi-canvas bundle (2x6 + 4x6 sold together) | 5 | 8.3% | Etsy norm: "4x6 & 2x6" in one listing |
| Square | 3 | 5.0% | "Square overlay for Snappic/iPad apps" |
| 4x6 landscape | 1 | 1.7% | Explicitly stated once |
| Canvas unstated | 1 | 1.7% | — |
| **Total** | **60** | 100% | |

**Merged view:** all 4x6 variants together = **34/60 (57%)**. All 2x6-bearing SKUs (2x6-only plus multi-canvas bundles) = **13/60 (22%)**. Square is a rounding error at 3/60.

### Not observed at all

`2x6 Horizontal` is a named category at TemplatesBooth (a strip rotated 90°, printed two-up on a 4x6) and has a dedicated browse page, but **zero** SKUs in this 60 use it. Same for `4x6 Half & Half`, which TemplatesBooth lists as a distinct type. These are vendor-defined categories with no evidence of marketplace adoption in this sample — a gap, not a refutation.

---

## Top 5 slot / canvas combinations

| Rank | Combo | n | % of 60 |
|---:|---|---:|---:|
| 1 | **4-up × 4x6 portrait** | **14** | 23.3% |
| 2 | 3-up × 4x6 portrait | 8 | 13.3% |
| 3 | unstated × other (1x1, 2x2, 1+3, multi-format bundle) | 6 | 10.0% |
| 4= | unstated × multi-canvas bundle (2x6 + 4x6) | 5 | 8.3% |
| 4= | 3-up × 4x6 postcard (orientation unstated) | 5 | 8.3% |
| — | *tied at 5:* unstated × 4x6 (orientation unstated) | 5 | 8.3% |

Three combos tie at n=5, so "top 5" is really a top 3 plus a tie cluster. The single dominant structural product is **a 4-up layout on a 4x6 portrait sheet** — which in practice is printed as two 2x6 strips of four, i.e. the classic double strip of 4 that Breeze ships as its first wizard preset and calls "Classic double strip of 4 photos".

The 3-up offering exists mainly to give *more room for branding* — Breeze describes its double/single strip of 3 as "Similar to the Classic double strip of 4 photos but with only three photos and **more space for logos etc.**" 3-up is a logo-real-estate variant of the same canvas, not a different product class.

---

## Limitations

- **The sample is not random.** Three of four sources are template vendors/catalogues selected for cheap readability, and source A alone supplies 27 of 60. Source A's house convention (`N-up` in every title) inflates its contribution to *stated* counts, while Etsy's convention (canvas+occasion in every title) inflates unstated. Source mix therefore drives the stated/unstated ratio directly. Do not read the stated-share as a market-level property.
- **Counts are SKUs, not sales.** No revenue, download, or ranking data was collected. A 4-up at 18/60 says nothing about whether 4-up templates sell more.
- **TemplatesBooth contributes zero slot observations** because its products are multi-slot sets. This is a deliberate exclusion, but it removes the largest catalogue (~23.8k items) from the slot tally — the slot distribution of that catalogue is genuinely unknown from this work.
- **Empty cells are not zeros.** 5/6/8-up show n=0, but this sample had no opportunity to encounter them: I queried strip/postcard/wedding/graduation contexts, where 4x6 and 2x6 media dominate. Larger-format grids (8x10, 4x4) were never in scope. Absence here means "not in sample", not "not sold".
- **2-up at 0/60 is probably wrong as a market claim.** TemplatesBooth ships a `2 Images` filter facet and states "two, three or four photos" for its strips; Breeze's wizard has no 2-up preset. So 2-up is likely supported-but-unmarketed rather than absent — a titling behaviour this method cannot distinguish from genuine rarity.
- **Slot count is per strip, not per sheet.** Every 4x6 strip-based figure above represents double the printed photos per guest. Anyone reusing these numbers for a product decision must apply the ×2.
- **Orientation was frequently unstated** even when canvas size was clear (10 SKUs, "4x6" with no orientation). Portrait/landscape split is therefore soft.
- Time-sensitive: vendor catalogues and their `N-up` naming conventions change. TemplatesBooth browse counts (4,283 / 23,841) and photoboothtemplates.com product titles were read on 2026-12-11 and should be re-checked before being quoted.
