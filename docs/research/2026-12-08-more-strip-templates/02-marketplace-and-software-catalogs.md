# What separates a template pack that sells from one that doesn't

**Question:** what makes a photo-booth template pack sell, and which gaps can Boothly fill with its existing `LayoutConfig` + `StripDesign` primitives? Sources accessed **2026-12-08**; `[S#]` maps to the table below. Confidence: **high** = two independent sources, **medium** = one strong source, **low** = single vendor claim.

**Scope.** Catalogue censuses, not sales data — no vendor publishes unit sales. Measurable: what ships, at what price, in what pack shape.

## Method

Four read-only passes: nine software galleries (Snappic, LumaBooth/dslrBooth, Darkroom, Foto Master, Simple Booth, Curator, Touchpix, Breeze, Pixi) [S1–S10]; marketplaces — TemplatesBooth (23,841 layouts, 44-category facet) [S11–S13], PhotoBoothTemplates [S14], PhotoBoothGraphics [S15], BoothKits [S16], SnapTemplate [S17], Creative Market [S18], Etsy via snippets (direct fetch 403s) [S19]; operator voice [S16][S20–S23] (Reddit 403s); negative check — "Photobooth Outlet" is a mall booth chain, not a template store [S24].

## (a) Taxonomy, by frequency

Six catalogues censused for whether they stock each category; TemplatesBooth's 44-category facet anchors the names [S11].

| Category | Stores | Notes |
|---|---|---|
| Wedding (incl. Indian) | 6/6 | "Most searched style" [S20]; Etsy shops at 8.6k / 5.9k sales on 2×6 wedding templates [S19] (**medium**) |
| Birthday · Christmas · NYE | 6/6 | December front pages are all Christmas + NYE [S12] |
| Halloween | 5/6 | 1,100+ at one shop — "most designs of any occasion" [S11][S20] (**high**) |
| Retro / Vintage | 5/6 | Film, newspaper |
| Corporate · Graduation | 4/6 | Logo-safe [S25]; "Class of 20XX", year must stay editable [S26] |
| Prom · Sweet 16 · Quinceañera | 3/6 each | **715 reviews** on one Quinceañera 2×6 — highest count found [S19] |
| Baby/Family · Valentine's · Autumn · Sports · Trading card · Korean 4-cut | 3/6 each | Sports: 250 templates in one drop [S4] (**high**); 4-cut has 636-review listings [S19] |
| Magazine · Art Deco · Nightlife · Tropical | 2/6 each | Art Deco is a trending collection [S12] |
| Diwali · Lunar NY · Día de los Muertos · Mardi Gras · Oktoberfest · Bar Mitzvah · Military · LGBT | 1/6 each | Thin supply — only the largest shop carries them |

**Formats:** 2×6 (6/6) → 4×6 portrait (6/6) → square (5/6) → mirror/iPad (4/6) → **4×6 landscape (3/6)** → 2×6 horizontal (2/6) → **IG Story 9:16 (2/6)** → trading card (2/6).

**The unit is a set, not a file.** LumaBooth's 820 designs are each "a full matched set: ten print layouts from 2×6 strips to 4×6 landscape and square, a custom welcome screen, plus portrait and square overlays" [S3][S27]. TemplatesBooth's 23,841 layouts span ~900 sets — about 26 files each [S11]. The 2015 baseline was already 3 [S29].

## (b) Best-seller and price bands

| Source | Unit | Price | Pack |
|---|---|---|---|
| TemplatesBooth | sub | $12/mo · $144/yr | 23,841 layouts; **1,140 free** (~5%) [S11][S13] |
| PhotoBoothTemplates.com | theme | $29 | ~8 layouts [S14] |
| PhotoBoothGraphics | design | $24.99 | 188 2×6 alone [S15] |
| BoothKits | bundle | $29–39 | 1 print + 7 screens [S16] |
| SnapTemplate / Creative Market | design | $15–25 / $9 | [S17][S18] |
| Etsy bulk Canva | 12–50 strips | **$1.39–3.43** | |
| Etsy single / custom / "choose 50" | each | $8–11 / $15–26 / **$198** (~$4 each) [S19] |
| Operator spend | per year | **$500–3,000** [S16] (**medium**) | |

Price collapses with volume ($25 → $4 → $0.12 in "1000+" bundles): competing on count is unwinnable. Reviews are the demand proxy — 715 (quinceañera) > 636 (4-cut) > 80 (sage wedding) > 7–49 (tail) [S19]: occasion-specific beats aesthetic-generic. Usage is tiny — **3–4 downloads/month** in season — and "most operators run a handful of designs over and over" [S16][S28] (**high**); free is a funnel-sized window (~5%). Seasonal art must land early: Halloween by August, holiday by October.

## (c) Operator pain points

1. **Choice paralysis.** "5–10 curated options per event type is usually enough. Too many choices slow down decisions" [S20]; "we made 15 templates and used 3" [S21].
2. **Management is its own product category.** A vendor sells a Templates Manager on the pitch "waste time searching through scattered folders or re-downloading designs you already own" [S30]; LumaBooth caps saves at 5 per type [S27].
3. **Size/aspect mismatch is the #1 failure.** "A 4×6 template (1200×1800) loaded into a 2×6 setting (600×1800) will be distorted" [S22]; a Facebook post reads "how to print 4×6 photos… this is how it's coming out" [S23]; templates assume 3:2 capture, so 4:3 cameras lose tops of heads [S29].
4. **Borders eat faces.** Photos should be 60–70% of the area [S17]; thin script "disappears" at print size [S20].
5. **Editing time.** 15–30 min/template × 40 events ≈ 10–20 h/yr ≈ $750–3,000 billable [S16]; "there is no Cut tool in Canva" [S31].
6. **The set is never complete** — a print template with a default welcome screen "looks jarring" [S16].

## (d) Gap analysis

Starters cover moods, miss **occasions and formats** [S32]:

| Gap | Evidence | Expressible? |
|---|---|---|
| **Occasions** — graduation, sweet 16/quince, baby, corporate, autumn, Diwali | 44-category facet; 715-review quinceañera; corporate is what clients pay for [S11][S19][S25] | Yes — palette + text |
| **Landscape 4×6 (1800×1200)** | Stocked by every large shop; used by **no** starter or P1–P7 [S11][S15] | Yes — `horizontal` preset |
| **9:16 Story** | Own category at two shops [S20][S33] | Yes — canvas 200–4000px |
| **A set, not a file** | 26 files/set is the norm [S11] | Yes — strip + square together |

Taken: mono glam, scrapbook, newsprint, magazine, purikura, digicam, Halloween, holiday (P1–P7); nightlife; kawaii.

## (e) Eleven recipes

`W×H·c×r·padding/gap·slot aspect`. `st` = `slotTop`; `f` = filter. No tilted slots — `syncSlots` writes `rotation: 0`. `dateStamp` renders `YYYY-MM-DD` only.

**1. Brand Band — corporate.** 1200×1800·2×2·72/12·4:3. bg `#FFFFFF`, frame `solid` `#1E293B` w4; 96px logo-safe band y≈1420. "EVENT NAME" Inter 34 w600 ls10 `#0F172A` st−150. f`none`. IP: placeholder text only, no client mark.

**2. Class Of — graduation.** 600×1800·1×4·64/10·3:2. bg `#14213D`, frame `double` `#C9A227` w12. "CLASS OF" Bebas 40 ls8 `#F5EBD0`; year editable Bebas 64 `#C9A227`; two `star` 18px. f`highContrast`. IP: no crests or league marks; the year is text, so it never expires [S26].

**3. Sage Vows — wedding 4×6.** 1200×1800·2×2·88/16·1:1. bg `#F4F1EA`, slot border `#C7CDBF` 1px. Names Playfair 76 `#4A5240` st−190; "the beginning" Caveat 40 `#6B7A5E`; `heart` `#A3B18A`; dateStamp. f`warm`. *Top Etsy wedding style; the starter is gold-brass and strip-only.* IP: none.

**4. Story — 9:16.** 1080×1920·1×2·72/14·3:2. Gradient 200° `#FFF1E6`→`#FFE4E6`. "@YOURBOOTH" Poppins 30 ls6 y≈90; date Poppins 22 `#57534E`. f`none`. *No 9:16 in the library.*

**5. Wide Room — landscape 4×6.** 1800×1200·3×1·64/14·4:5. bg `#EDE7DD`, slot border `#FFFFFF` 4px. "THE EVENING" Inter 30 w600 ls12 y≈86; rule 220×1 `#8A6D3B`; dateStamp. f`warm`.

**6. Sweet 16.** 600×1800·1×4·56/8·3:2. bg `#1A0B14`, frame `solid` `#E8B4B8` w6. "SWEET 16" Playfair 66 `#F7D9DC` st−150; three 14px `star` `#E8B4B8`. f`highContrast`. IP: no age- or doll-brand language.

**7. Oh Baby.** 1200×1800·2×2·96/18·1:1. Gradient 180° `#FFFBF5`→`#EAF2EC`, frame `dashed` `#A7C4B5` w10 r32, slot radius 20. "oh, baby" Caveat 96 `#4B6B5A` st−250; two `circle` `#FFFFFF` 60% clouds; 🌿☁️. f`warm`. IP: no sonograms, no branded characters.

**8. Harvest Table — autumn.** 600×1800·1×3·64/12·1:1. bg `#F3E7D3`, slot border `#B08968` 1px. "GATHER" Playfair 54 ls6 `#5C3D2E` st−140; "& GIVE THANKS" Inter 18 ls4 `#8A5A3B`; 🍂🌾. f`warm`. *Autumn sells Sept–Nov; Halloween doesn't cover it.*

**9. Deco Midnight — NYE.** 600×1800·1×4·60/10·3:2. bg `#0B0B10`, frame `double` `#C9A227` w16. "MIDNIGHT" Bebas 58 ls14 `#E9D8A6`; five 2px `line` fan strokes top-centre. f`highContrast`. IP: Art Deco, not "Gatsby"-branded; no film stills.

**10. Diwali Lights.** 1200×1200·2×2·56/14·1:1. Pattern `dots` fg `#E8A33D` bg `#1B0B1F` size 26, frame `solid` `#C9873A` w8. "LIGHTS" Playfair 56 `#F6E3B4`; five `circle` 14px `#F2B632` as a diya row. f`warm`. IP: lamps and geometry only — no deity imagery, no Om, no flags.

**11. Four-Cut — Korean 4-cut.** 600×1800·1×4·110/8·1:1. bg `#FFFFFF`, slot border `#E5E5E5` 1px; 110px margins (the Life4Cuts proportion). "FOUR CUT" Inter 18 ls8 top-centre; name band 380×54 `rect` `#F5F5F5`. f`none`. IP: do not name it "Life4Cuts".

## Sources (accessed 2026-12-08)

S1–S10 software galleries: snappic.com/blog · dslrbooth.com/compare + blog · fotomaster.com/pages/premium-out-of-the-box-content · simplebooth.com help · curatorlive.com/features · touchpix.com knowledge-base · breezesoftware.com/templates-6x4 · pixi.cloud/design-templates.

S11 templatesbooth.com/browse/2x6-strips/ · S12 templatesbooth.com/collections/ · S13 templatesbooth.com/free/ · S14 photoboothtemplates.com/photo-booth-overlays-screen-templates-for-snappic-breeze-darkroom-360-booths · S15 photoboothgraphics.com/product-category/2x6-templates/ · S16 boothkits.app/blog/bundles-vs-individual-templates · S17 snaptemplateco.com/blog/photo-booth-template-design-mistakes · S18 creativemarket.com/craighickey/2071283 · S19 etsy.com/market/photo_booth_template (snippets; 403) · S20 photobooth-online.com/blog/photo-booth-templates · S21 reddit.com/r/shook/comments/1p2s8eh · S22 snaptemplateco.com/blog/how-to-set-up-templates-in-dslr-booth · S23 facebook.com/groups/1364986328211059/posts/1809190503790637 · S24 lemon8-app.com/@ray._.cherrr/7505011675981824528 · S25 photoboothpremium.com/blog/photo-booth-templates · S26 zillabooth.com/tag/photo-strip-design · S27 dslrbooth.com/blog/my-templates-lumabooth-dashboard · S28 dslrbooth.com/compare/lumabooth-vs-darkroom-booth · S29 photoboothtalk.com/aspect-ratios-and-why-they-matter/ · S30 photoboothtemplates.com/templates-manager/ (403; snippet) · S31 reddit.com/r/photobooth/comments/1tk2oa7 · S32 ../2026-12-08-template-designer-trends/03-visual-trends.md · S33 photoboothtalk.com/market/

**Bottom line.** The pack that sells is one occasion, named in the title, shipped as a matched set across 3–5 formats, priced $15–29, with the photo area dominating. Boothly's cheapest wins: corporate, graduation, sweet 16/quince, baby, autumn, Diwali — plus landscape 4×6 and 9:16.
