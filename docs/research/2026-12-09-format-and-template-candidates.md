# Format & template candidates for Lovelle

**Researched:** 2026-12-09, three parallel streams (market formats, repo research mining, print standards). Sources: DNP/Citizen/HiTi/Sinfonia media docs; Breeze, Sparkbooth, LumaBooth, FotoMaster, Photobooth Supply Co support docs; Etsy/Canva/CapCut template markets; Instagram size guides; the repo's own `docs/research/2026-12-08-*` and ADRs 0005–0008.

## 1. What is settled

- **2×6 strip (600×1800)** and **4×6 postcard (1200×1800)** are the two most popular booth prints; both already shipped.
- **4×6 is the base media sheet** (two 2×6 strips, 4-up 2×3, 2-up 4×3); **6×8 is the premium sheet** (two landscape 4×6, three 2×8, 6×6 + 2×6); **5×7 is the portrait/premium keepsake**.
- **Digital share shapes:** 9:16 story (1080×1920), 4:5 feed (1080×1350), 1:1 (1080×1080), 3:4 (1080×1440).
- The removed 1200×1200 is a real 4×4 print (DNP QW410), but the industry's common booth square is 6×6 (1800×1800). Removing 4×4 is consistent with the market.

## 2. Proposed guided format set

Square is removed from the guided designer (the `Scrapbook Square` starter stays). Proposed replacement set:

| Format | Canvas | Default layouts | Why it earns a slot |
| --- | --- | --- | --- |
| Strip 2×6 | 600×1800 | keep 4-up, 5-up, polaroid | Signature output; 2 per 4×6 sheet |
| Postcard 4×6 | 1200×1800 | keep 4-up, 6-up | Printer lingua franca; the print-sheet format |
| **5×7 Portrait** | 1500×2100 | 1-up portrait + 2-up | Most common consumer size after 4×6; frames well |
| **6×8 Large** | 1800×2400 | 4-up grid + 6-up grid | Native media on nearly every 6" printer; group shots |
| **Story 9:16** | 1080×1920 | 3-up vertical + 1-up | Digital share default; also matches 4.5×8 print |
| **Feed 4:5** | 1080×1350 | 2×2 grid + 1-up polaroid | Instagram/Facebook feed default; the square replacement |

Optional later: 2×8 jumbo (600×2400), 4.5×8 tall print (1350×2400), trading card (750×1050), 1:1 share (1080×1080).

Implementation note: because output is content-fitted (ADR 0008), a format is a reference canvas plus layouts that actually use its height; each new format needs layouts whose slots fill its aspect, not just a new width/height pair.

## 3. Template-kind backlog (starter templates)

All of these are config-only (new template data on existing primitives) unless marked. Ranked by demand ÷ cost from the repo mining.

| Rank | Template | Canvas | Source |
| --- | --- | --- | --- |
| 1 | Graduation "Class Of" | 600×1800, 4-up | $7.2B market, no starter, year is plain text |
| 2 | Corporate "Brand Band" | 1200×1800, 2×2 | Highest median booking ($899), blank logo band |
| 3 | Quinceañera "Mis Quince" | 600×1800, 4-up | 715 reviews on one listing, zero software coverage |
| 4 | Prom Night | 600×1800, 4-up | Fastest-growing school category |
| 5 | Baby Shower "Oh Baby" | 600×1800 or 1200×1800 | Year-round, $350–975 |
| 6 | Valentine's "Be Mine" | 600×1800, 4-up | February deadline |
| 7 | Lunar New Year | 600×1800, 4-up | 6 Feb 2027; Latin transliteration only |
| 8 | Ramadan / Eid (2 designs) | 600×1800, 4-up | Feb 2027; Latin only, no figures |
| 9 | Newsprint | 1200×1800, 1×3 | Pinterest +420%; FotoMaster shipped 2026 |
| 10 | Magazine Cover | 1200×1800, polaroid | Premium corporate format |
| 11 | Purikura Deco | 600×1800, 4-up | Kawaii as behaviour, emoji stickers |
| 12 | Digicam 2002 | 600×1800, 4-up | Digicam demand 10-year high |
| 13 | Halloween drop | 600×1800, 4-up | 1,100+ templates in one catalogue |
| 14 | Holiday drop | 600×1800, 4-up | Annual repeat demand |
| 15 | NYE "Cheers to ____" | 600×1800, 4-up | December 12% of events |
| 16 | Diwali | 600×1800 or 1200×1200 | Thinnest measured supply (27 Etsy results) |
| 17 | Thanksgiving "Gather" | 600×1800, 1×3 | Autumn uncovered |
| 18 | Pride "Proud" | 600×1800, 4-up | June |
| 19 | Sage Vows (wedding 4×6) | 1200×1800, 2×2 | Top Etsy wedding style |
| 20 | Sweet 16 | 600×1800, 4-up | Dense Etsy category |

Also cheap gaps, no cultural risk: 3-up vertical strip, 4×6 2-up stacked, 2×6 horizontal 3-up, classic Polaroid, Instax mini, 4×6 six-up, 5×7 1-up.

## 4. What the model cannot express yet

Non-uniform slots (1 large + 3 small), per-side padding, instant-film image window, rotated slots, per-guest text fields, front/back designs, opacity/blend/masks, text wrapping, custom date formats, non-Latin fonts, image processing (AR/face filters, aura), >8 photos, canvas >4000 px, template import/export, GIF/video output.

## 5. Recommendation

Ship the six-format set in §2 now (one code change: `GuidedFormat` union + `GUIDED_FORMATS` + `GUIDED_LAYOUTS` + defaults/tests). Then fill the starter library from §3 in deadline order: graduation/corporate/quinceañera first, the February cluster before 4 Jan 2027.
