# Strip layouts and print formats: canonical set + Boothly pixel geometry

Research date **2026-12-08**. Media cut sizes are taken from manufacturer datasheets/driver manuals (DNP, Citizen, HiTi, Sinfonia). Template-vendor and software sources are marked **(secondary)** where they describe convention rather than a spec. Boothly geometry was computed by re-running the actual `slotRects` / `footerMetrics` arithmetic from `src/lib/layouts.ts` and `src/lib/geometry.ts` (read-only, not modified).

Pixel canvases assume **300 DPI**, the resolution every dye-sub photo printer in this class prints at (DNP 300×300/300×600, Citizen 300/600, HiTi 300×300, Sinfonia 300). 300 DPI is also what the template ecosystem standardised on: 2×6 = 600×1800, 4×6 = 1200×1800 (Curator, TemplatesBooth).

---

## 1. Standard formats

| # | Format | Physical (in / mm) | Canvas @300 DPI | Photos | Slot AR | Print constraint (source) |
|---|---|---|---|---|---|---|
| 1 | **2×6 strip, 4-up vertical** | 2×6 / 51×152 | 600×1800 | 4 | 4:3 | Cut from 4×6 media, 2″ cut mode; 2 strips per 4×6, 4 per 6×8 (DNP DS-RX1HS). RX1HS driver raster is 1240×1844 for the 4×6 sheet. |
| 2 | **2×6 strip, 3-up vertical** | 2×6 / 51×152 | 600×1800 | 3 | 4:3 or 1:1 | Same media path as #1. Real 3-up strips carry a large header band (see §2). |
| 3 | **2×6 strip, 5-up** | 2×6 / 51×152 | 600×1800 | 5 | 16:9 | Same media path. 4:3 at 5-up wastes 14 % of width; 16:9 fills. |
| 4 | **4×6 postcard, 2×2 grid** | 4×6 / 102×152 | 1200×1800 | 4 | 1:1 | No cut. DNP/Citizen/Sinfonia/HiTi all support 4×6 natively. |
| 5 | **4×6 postcard, 2-up stacked (1+1)** | 4×6 / 102×152 | 1200×1800 | 2 | 4:3 | No cut. |
| 6 | **4×6 postcard, 1 large + 3 small** | 4×6 / 102×152 | 1200×1800 | 4 | mixed | **Not expressible in Boothly today** (§6). |
| 7 | **6×8 print** | 6×8 / 152×203 | 1800×2400 | 4 or 6 | 4:3 | DNP RX1HS, Citizen CY-02, HiTi P750L, Sinfonia CS2. Cuts: 2× 6×4 or 4× 6×2. |
| 8 | **6×8 cut sheet, 2-up 6×4** | 6×8 / 152×203 | 1800×2400 | 2 | 3:2 | Requires zero margin/gap: 2×1200 = 2400 exactly. |
| 9 | **2×2 mini** | 2×2 / 51×51 | 600×600 | 1 | 1:1 | Not a native cut. Printed 6-up on 4×6 (2×3 tiling) then cut — a magnet/mini-print product. |
| 10 | **4×4 square** | 4×4 / 102×102 | 1200×1200 | 1 or 4 | 1:1 | DNP QW410 native "Instagram" size; HiTi 6×6/5×5 on other kits. |
| 11 | **2×6 horizontal strip (6×2)** | 6×2 / 152×51 | 1800×600 | 2–3 | 4:3 | Two per 4×6 landscape sheet via 2″ cut. |
| 12 | **Polaroid classic** | 3.5×4.2 / 88×107 | 1039×1264 | 1 | 1:1 image, 79×79 mm | Instant film, not dye-sub. Image window is 79×79 mm inside a card with a deep bottom border. |
| 13 | **Instax mini** | 2.13×3.39 / 54×86 | 638×1016 | 1 | 46:62 = 0.742 | Image area 46×62 mm (1.81×2.44 in). |
| 14 | **5×7** | 5×7 / 127×178 | 1500×2100 | 1–2 | 1:1 / 1.43 | DNP RX1HS, Citizen, HiTi, Sinfonia. |

**Explicitly excluded:** DNP QW410 "2-inch cut" is *not* a 2×6 strip — because the QW410 prints along the long axis, a 4×6 becomes **three 2×4 strips**, and 4.5×8 becomes four 2×4.5 strips (DNP brochure). DNP's own workaround for 2×6 on a QW410 is 4×6 *centre-perforated* media.

---

## 2. Safe-area math

| Quantity | Value @300 DPI | Basis |
|---|---|---|
| Bleed beyond trim | 1/8 in = 38 px (3.2 mm) per side | Template-vendor convention **(secondary)**; Darkroom Booth defaults to a 30 px bleed |
| Printer overscan on 4×6 | 1240×1844 driver raster vs 1200×1800 trim → **20 px (1.7 mm) per side, 22 px (1.9 mm) per edge** | DNP DS-RX1HS driver manual, §2.5 |
| Measured edge loss on RX1HS | ~3.4 mm total short side, ~5 mm total long side (**1.7–2.5 mm per edge**) | Independent measurement **(secondary)** |
| Text/logo safety inset | **≥ 3 mm = 36–38 px** inside every edge, and ≥ 3 mm from the centre cut line | Both sources agree |
| Centre cut (2-up strips) | Cut at x = 600 of 1200. Keep 36 px clear each side → 72 px gutter | Cutter position is not published; ±1 mm assumed |
| Area lost on a 2×6 | 3 mm inset on all sides removes **~12 % of the strip**; driver overscan alone removes ~7 % | Arithmetic on the rows above |
| Footer band (Boothly) | `padding + 2.59 × fontSize` with font+date; `padding + 0.8 × fontSize` with footer only; `fontSize = 0.035 × canvasWidth` | `footerMetrics()` |
| → 600 px wide, footer + date | 90 px = **7.6 mm** (at padding 36) | idem |
| → 1200 px wide, footer + date | 157 px = **13.3 mm** (at padding 48) | idem |
| Logo / QR | Logo ≥ 8 mm wide; QR ≥ 15 mm (180 px) with a 4-module quiet zone in the bottom 8–12 % band | Practitioner convention, **not vendor-published** |
| 2-up cut sheet | margin 0, gap 0, no footer — any margin makes the halves not 2×6 | Arithmetic |

**Practical reading:** a 2×6 design has ~1.79 in of usable width, not 2 in. Text that sits at `padding: 16` (1.35 mm) — the current `LAYOUT_PRESETS.vertical` default — lands inside the trim zone and will be shaved on a DNP.

---

## 3. Slot aspect vs capture

| Format | Camera is 4:3 (webcam/phone 4:3) | Camera is 3:4 (portrait phone) | Verdict |
|---|---|---|---|
| 2×6 4-up | 544×408, side margin 2.4 mm — **ideal** | height-bound to 307×409, **146 px (24 %) wasted per side** | Use 4:3. Never 3:4 in a 4-up strip. |
| 2×6 3-up | 528×396 + 460 px of header/footer space | same, height-bound | 4:3 with a designed header, or 1:1 (528×528) if there is no header art. |
| 2×6 5-up | 433×325, 83 px (7 mm) wasted per side | unusable | Use 16:9 (544×306) — this is a filmstrip, not a portrait format. |
| 4×6 2-up stacked | 1047×786 — matches a real 4×2.6 in print | — | 4:3. |
| 4×6 2×2 | 554×554; a 4:3 source into a square loses 25 % of its width | — | Square is canonical here; warn in the UI. |
| 4×4 / 2×2 | square | square | Square is the point of the format. |
| Polaroid / Instax | 1:1 / 0.742 | — | Fixed by the film, not a choice. |

Rule for the template library: **4:3 and 3:4 sources both crop cleanly only where the slot is between 1:1 and 4:3.** Outside that band (5-up, 2×2) the slot forces a visible crop, so the format name must say so.

---

## 4. Layout families

**One design language, separate templates** — five families cover all 14 formats:

| Family | Covers | Shares | Must be separate because |
|---|---|---|---|
| **A. Vertical strip** | #1, #2, #3 | Same `LayoutConfig` type (`vertical`, 1 column, gap 10, AR 4:3); same decoration motif | Photo count changes `slotTop`, so absolute-positioned headers land on a photo after a count switch |
| **B. Page grid** | #4, #5, #7, #10 | `custom`/`grid-2x2`, 2 columns, same footer position | Canvas size and row count differ; `canvasWidth/Height` is per-`StripDesign` |
| **C. Horizontal strip** | #11 | Art can be the A-series motif rotated | Different canvas (1800×600) and 3 columns |
| **D. Instant frame** | #12, #13 | 1 slot + caption band | Only `type: 'polaroid'` reserves `POLAROID_CAPTION_SPACE` (96 px) |
| **E. Cut sheet** | #8 | Nothing decorative | Requires padding 0 / gap 0 / no footer; incompatible with a margin-based design |

Do **not** multiply families by "portrait/landscape variant" — rotation of a page print is a separate canvas, not a variant. The count of templates is `Σ(family × canvas × photoCount)`; families A–E are the only axis that can be collapsed, and the collapse is exactly 5.

---

## 5. Conversion table — exact Boothly values

`slotRects` fits width-first, shrinks on height, centres the grid, and reserves the footer band. Values below are the measured output of that arithmetic (`slot` = rendered slot px).

| Format | canvasW×H | type | cols | rows | gap | padding | slotAspectRatio | photos | Resulting slot | Footer band | Slack |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2×6 4-up | 600×1800 | vertical | 1 | 4 | 10 | 28 | 1.3333 | 4 | 544×408 | 82 | 14 |
| 2×6 4-up (airier) | 600×1800 | vertical | 1 | 4 | 12 | 36 | 1.3333 | 4 | 528×396 | 90 | 27 |
| 2×6 3-up + header | 600×1800 | vertical | 1 | 3 | 12 | 36 | 1.3333 | 3 | 528×396 | 90 | **460** (header/footer art) |
| 2×6 3-up, no header | 600×1800 | vertical | 1 | 3 | 12 | 36 | 1 | 3 | 528×528 | 90 | 33 |
| 2×6 5-up | 600×1800 | vertical | 1 | 5 | 10 | 28 | 1.7778 | 5 | 544×306 | 45 | 79 |
| 4×6 2×2 | 1200×1800 | grid-2x2 | 2 | 2 | 20 | 36 | 1 | 4 | 554×554 | 145 | 246 (caption) |
| 4×6 2-up stacked | 1200×1800 | custom | 1 | 2 | 24 | 48 | 1.3333 | 2 | 1047×786 | 157 | 0 |
| 4×6 six-up | 1200×1800 | custom | 2 | 3 | 16 | 36 | 1.5 | 6 | 556×371 | 145 | 238 |
| 6×8 six-up | 1800×2400 | custom | 2 | 3 | 30 | 60 | 1.3333 | 6 | 825×619 | 223 | 100 |
| 6×8 four-up | 1800×2400 | custom | 2 | 2 | 30 | 60 | 1.3333 | 4 | 825×619 | 223 | 425 |
| 6×8 cut sheet (2× 6×4) | 1800×2400 | custom | 1 | 2 | 0 | 0 | 1.5 | 2 | 1800×1200 | 0 | 0 |
| 4×4 square | 1200×1200 | grid-2x2 | 2 | 2 | 20 | 36 | 1 | 4 | 500×500 | 145 | 0 |
| 2×2 mini | 600×600 | custom | 1 | 1 | 0 | 30 | 1 | 1 | 523×523 | 47 | 0 |
| 6×2 horizontal 3-up | 1800×600 | horizontal | 3 | 1 | 12 | 36 | 1.3333 | 3 | 568×426 | 86 | 26 |
| 2×6 ×2 on one 4×6 | 1200×1800 | custom | 2 | 4 | 12 | 24 | 1.3333 | 8 | 536×402 | 133 | 0 |
| Polaroid classic | 1039×1264 | polaroid | 1 | 1 | 0 | 24 | 1 | 1 | 991×991 | 53 | 161 + caption |
| Instax mini | 638×1016 | polaroid | 1 | 1 | 0 | 24 | 0.742 | 1 | 590×795 | 42 | 134 + caption |
| 5×7 | 1500×2100 | custom | 1 | 1 | 0 | 48 | 1 | 1 | 1404×1404 | 184 | 232 |

`rows` is only advisory inside `slotRects` (rows are derived from `photoCount`), but set it to match so the designer overlay and `suggestedPhotoCount` agree.

**Two current mismatches worth fixing:**

1. `LAYOUT_PRESETS.vertical` uses `padding: 16` → 1.35 mm, inside the 3 mm print-safe zone for text and inside the 1.7 mm overscan.
2. `printSheetLayout` hardcodes `SHEET_MARGIN = 60` and `SHEET_GAP = 60`, so a 600×1800 strip renders at **510×1530** on the sheet. That is a home-printer sheet, not a dye-sub 2-up: a 2″ cut then yields a 1.7″-wide image with a 5 mm gutter. A dye-sub imposition needs margin 0 / gap 0 / scale 1, which is `1200/600 = 2` copies exactly.

---

## 6. What Boothly's model cannot express

| Missing format | Why the current model fails | Minimal schema addition |
|---|---|---|
| 1 large + 3 small (§1 #6) | `slotRects` produces a uniform grid; there is no per-slot size | `LayoutConfig.slotPattern?: Rect[]` (design-space, relative 0–1) — falls back to the grid when absent |
| Full-bleed collage | Same: one uniform AR for every slot | same `slotPattern` |
| Per-side padding (header vs footer) | `padding` is one number | `padding: number \| {top,right,bottom,left}` |
| Instant-film image window (Polaroid/Instax) | `polaroid` only reserves a *bottom* caption; the image window is symmetric and cannot be offset | `captionSpace` + `imageInset` on `LayoutConfig` instead of the module constant `POLAROID_CAPTION_SPACE` |
| Dye-sub 2-up imposition | `printSheetLayout` is fixed 60/60 margins | `sheetImposition: {margin, gap, copies}` on the export options |
| Rotated slots | `ElementBase.rotation` exists, but `syncSlots` writes `rotation: 0` and there is no layout-level rotation | already expressible at the element level — only `syncSlots` needs a `rotation` passthrough; no schema change |

---

## Sources

All URLs fetched **2026-12-08**.

1. DNP Imagingcomm America. "DS-RX1HS." Print sizes 2×6/4×6/5×7/6×6/6×8, 2 strips on 4×6 and 4 on 6×8, 300 dpi. https://dnpphoto.com/en-us/Products/Printers/ds-rx1hs
2. DNP. *DS-RX1/DS-RX1HS Printer Driver Instruction Manual (Windows 11)*, v1.23, 2025 — print-area tables (1844×1240 for 6×4), "2inch cut" behaviour. https://dnpphoto.com/en-us/RX1-DS-RX1HS-Drivers-and-Firmware (PDF mirrored: http://www.kodak.ansystem.com/GlobDownloads/DNP/Drivers/RX1_RX1HS/RX1_RX1HS_Driver_V1.23_Instruction_Win_11_En.pdf)
3. DNP Photo Imaging Europe. "RX1HS Print Sizes" (09/2016). https://dnpphoto.eu/wp-content/uploads/2025/08/RX1HS_PrintSizes-3.pdf
4. DNP. "QW410." 4×4 / 4.5×4.5 / 4×6 / 4.5×8, 300×300 dpi. https://dnpphoto.com/en-us/Products/Printers/QW410
5. DNP. *DP-QW410 Printer Driver Instruction Manual (Windows 11)*, v1.0.1.2, 2023 — print-area tables (1266×1836 for 4×6). https://new.dnpphoto.com/Portals/0/Resources/QW410_Printer_Driver_Guide_v1.0.1.2_Win11.pdf
6. DNP. *Mac Printer Driver v5.2 Instruction Manual*, rev. 10.01.2023 — QW410 2-inch cut re-cuts along the long axis, so 2×6 requires centre-perforated 4×6 media. https://ansystem.com/GlobDownloads/DNP/Drivers/Mac/DNP_Mac_Driver_v5.2_Instruction_Manual_EN_rev10.01.2023.pdf
6b. DNP Photo Imaging Europe. *QW410 brochure*, 2020-03-23 — QW410 strip cuts are 2×4 in and 2×4.5 in. https://dnp-newprod-wp-content.cellar-c2.services.clever-cloud.com/uploads/2025/08/QW410_brochure_230320_EN-1.pdf
7. DNP. "DNP's Hot Folder" — per-printer print-size list (QW410 4×4, 4×6, 4.5×4.5, 4×8). https://new.dnpphoto.com/en-us/Software/DNPs-Hot-Folder
8. Citizen Systems Europe. "CY-02" — 4×6 and 6×8, 300/600 dpi, 700/350 prints per roll. https://www.citizen-systems.com/en/products/printer/photo/cy-02
9. HiTi Digital. "P750L" — print sizes incl. 2×6, 2×3, 3×4, 3×6, 3×8, 5×5, 6×6, and the print-kit mapping. https://www.hiti.com/Product/Product.aspx?MenuID=3&lang=EN
10. HiTi Digital. FAQ "What paper size printer supports?" — 4×6-2 split, 6×8-2 split, 6×8-2UP. https://www.hiti.com/Support/FAQ_detail.aspx?ID=3&QID=70&lang=EN
11. Sinfonia Technology. "Color Stream CS2 / CHC-S6145" — 4×6, 5×7, 6×8, (6×4)×2, 300 dpi. https://www.sinfo-t.com/printer/chc-s6145
12. Curator Live. "Design Dimensions" (updated 2026-06-19) — 2×6 = 600×1800, 4×6 = 1200×1800. https://help.curatorlive.com/en/articles/3222639-design-dimensions
13. TemplatesBooth. "Photo Booth Template Sizes" (updated 2026-10-03) — 300 DPI rationale, 1/8 in bleed = 38 px, safe area, DNP 6×4 print area 1844×1240, Darkroom 30 px bleed. **(secondary, template vendor)** https://templatesbooth.com/blog/photo-booth-template-sizes/
14. LumaBooth. "Creating a Photo Layout." https://support.lumasoft.co/en/articles/12831735-creating-a-print-layout
15. Polaroid. "What are Polaroid photo dimensions?" — 4.233×3.483 in card, 3.108×3.024 in image. https://support.polaroid.com/hc/en-us/articles/115012363647-What-are-Polaroid-photo-dimensions
16. Fujifilm. "instax mini 12 — Films" — film 54×86 mm (2.13×3.39 in), picture 46×62 mm (1.81×2.44 in). https://www.fujifilm.com/us/en/consumer/instax/cameras/mini12/films
17. Wikipedia. "135 film" — 24×36 mm frame, 2 mm inter-frame gap, 8-perf / 38 mm pitch. https://en.wikipedia.org/wiki/35mm_format
18. Daylabooth. "DNP RX1HS photo booth guide" (2026-10-22, updated 2026-11-19) — measured edge trim 5 mm long side / 3.4 mm short side; keep 3 mm clear. **(secondary, measured)** https://daylabooth.com/blog/dnp-rx1hs-2x6
19. Boothly. `src/lib/layouts.ts`, `src/lib/geometry.ts`, `src/lib/export.ts` (read-only) — `slotRects`, `footerMetrics`, `printSheetLayout`.
