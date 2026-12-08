# Template browsing and template/design editor UX patterns

**Date:** 2026-12-08
**Scope:** UX patterns a photo-booth web app should adopt for template discovery, selection, application, customization, and saving.
**Status:** Research only. No code or product changes.
**Evidence rule:** Patterns below are grounded in first-party help/docs or established UX guidance. Claims that could not be verified are marked **[unverified]**. Product names are examples, not endorsements.

---

## 1. Method and Boothly baseline

### Method

- Reviewed official help/docs for Canva, Adobe Express, Figma Community, CapCut, PicCollage, PicsArt, Sparkbooth, Breeze Booth, Darkroom Booth, and Snappic.
- Used Nielsen Norman Group (NN/g) for customization, recognition, empty states, drag-and-drop, undo, progressive disclosure, defaults, and touch targets.
- Used W3C WCAG 2.2 Understanding docs for keyboard, dragging alternatives, and target size.
- Cross-checked each product claim against a first-party page where one was reachable. Pages that blocked access or rendered only via JavaScript are flagged.
- Access date for all sources: **2026-12-08**.

### Boothly baseline (what the recommendations must fit)

Boothly is a client-only React/Vite app. Photos are session-only `ImageBitmap`s; templates and settings persist in `localStorage`; there is no backend and no telemetry.

Current flow, from the repo:

- **Home:** hero + `TemplateLibrary` grid of six starters and saved templates. “Use template” applies the design and jumps into the booth.
- **Booth:** settings → capture → review. The template picker lives in **Review, after capture**, and every card renders the user's actual photos through `TemplateThumbnail`.
- **Result:** preview + download/print only. Quick edits were deliberately removed (2026-12-08 plan).
- **Designer:** full canvas editor with toolbox, layers, properties, 12 px visible handles, 50-snapshot undo, and save-as-template. It has exact X/Y/width/height/rotation fields and move-up/down layer buttons.
- **Templates:** `Template` currently stores `id`, `name`, `layout`, `design`, `thumbnail`, `createdAt` — no category, tags, output format, photo count, or version.
- **Known ceiling:** applying a template derives `photoCount` from its slot count. In Review, every template is shown regardless of how many photos were taken; extra slots render empty and extra photos are unused.
- **Known gap:** leaving the Designer with unsaved changes is unguarded; the store resets undo history on layout/photo-count changes.

Relevant local files (not external evidence): `README.md`, `GLOSSARY.md`, `src/features/booth/BoothTemplatePicker.tsx`, `src/features/designer/TemplateLibrary.tsx`, `src/features/designer/PropertiesPanel.tsx`, `src/features/designer/EditorCanvas.tsx`, `docs/plan/2026-12-08-remove-result-quick-edits.md`, `docs/plan/done/2026-12-07-template-choice-after-capture.md`.

### Fit labels

- **Adopt** — directly applicable, low distortion.
- **Adapt** — useful, but Boothly's session-only/privacy constraints change the implementation.
- **Already** — Boothly already does this; keep it.
- **Avoid** — evidence or fit argues against it.

---

## 2. Pattern catalog

The catalog follows the user lifecycle: **discover → choose → apply → customize → save**. Patterns are numbered for reference; they are not a build order.

---

## Stage 1 — Discover

### D1. Visual-first gallery with category browse and keyword search

**What:** Templates are shown as large visual thumbnails, grouped into categories, with a search field for known names/keywords.
**Example:** Canva lets users browse Templates from the side navigation, browse categories, or search by keyword; Adobe Express exposes template categories and search; CapCut has a search bar plus category rows; PicCollage's Photocards web editor has a left-hand category/sub-category list.
**Why it works:** Recognition beats recall. Users can compare visible options instead of remembering a template name, and search handles the “I know what I want” case. NN/g's recognition/recall guidance recommends making options visible rather than forcing recall.
**Evidence:** https://www.canva.com/help/use-templates/ · https://www.adobe.com/express/templates/ · https://www.capcut.com/create/capcut-web-editor-template-guide · https://support.piccollage.com/hc/en-us/articles/13000580482836-Guide-to-Photocards-AI-Web-Editor · https://www.nngroup.com/articles/recognition-and-recall
**Boothly fit:** **Adapt.** With six starters and a small local library, full search is premature. Keep the visual grid; add category chips only when the library grows past roughly 20–30 templates. Do not add search before there is a corpus that makes search useful.

### D2. Curated rows for trends, seasons, and “new”

**What:** The gallery leads with editorial collections (“For You”, “Hot”, “Editor's Picks”, seasonal, new packs) rather than one undifferentiated list.
**Example:** CapCut's template explorer uses category rows including For You, Hot, and Editor's Picks; PicCollage organizes content by occasion (Christmas, Halloween, Summer, Wedding, etc.) and says VIP content is updated weekly; Snappic advertises themed event templates (Halloween, Thanksgiving, weddings).
**Why it works:** Users who do not know the trend name can browse a small, timely set; returning users get a reason to look again. It also lets the product team package new designs without changing the core library.
**Evidence:** https://www.capcut.com/create/capcut-web-editor-template-guide · https://support.piccollage.com/hc/en-us/articles/360035634991-Benefits-of-an-iOS-VIP-Subscription · https://support.piccollage.com/hc/en-us/articles/43338972196244--Guide-to-Video-Collages · https://www.snappic.com/blog/unleashing-creativity
**Boothly fit:** **Adapt.** Boothly is local-only and privacy-first, so it cannot personalize or rank by usage. Ship a small curated “New / Seasonal” row with explicit dates and keep the full starter grid visible. Avoid fake popularity counts; they would be invented data.

### D3. Favorites and saved templates as a first-class destination

**What:** Users can save a template to a personal favorites/saved area and return without searching again.
**Example:** Figma Community has Save plus a Saved tab and follows creators; PicCollage has a heart on templates and a “My Favorites” collection; Canva supports tags/starring for designs.
**Why it works:** It separates “browse” from “reuse” and gives repeat users a short path. Figma also shows the social/provenance side (creator, likes/duplicates), which supports trust.
**Evidence:** https://help.figma.com/hc/en-us/articles/360052033434-Follow-creators-and-save-resources · https://support.piccollage.com/hc/en-us/articles/38567104282388-Guide-to-the-feature-Collect · https://www.canva.com/help/organize-your-designs
**Boothly fit:** **Adopt, lightly.** Boothly already has “Your designs.” Add a local “Favorites” flag or a pinned row only if the saved library grows. Do not add creator/social metadata: there is no community or backend.

### D4. Card metadata that answers “will this fit my output?”

**What:** Each template card states the practical constraints before opening it: photo/clip count, output aspect/size, duration, and sometimes popularity.
**Example:** CapCut's card shows clip count, duration, aspect ratio, and use count; the help center says templates specify how many photos/clips are needed and media must meet that requirement. Figma resource pages show file information and previews; publishing includes title, description, and tags.
**Why it works:** It prevents the common mismatch failure: a beautiful template that cannot use the photos the user just took. It also makes comparison possible without opening every template.
**Evidence:** https://www.capcut.com/create/capcut-web-editor-template-guide · https://www.capcut.com/help/what-is-a-remake · https://help.figma.com/hc/en-us/articles/360040035974-Publish-files-to-the-Figma-Community
**Boothly fit:** **Adopt.** This is Boothly's clearest gap. Add derived metadata to cards: slot count (photo count), output format/aspect, and optionally tags. No stored thumbnail is needed; metadata can be derived from `layout`/`design` until templates gain explicit fields.

### D5. Empty states that teach and route, not blank panels

**What:** When a list has no content, the UI says why, what belongs there, and gives a direct action to populate it.
**Example:** NN/g's three guidelines: communicate system status, provide learning cues, and provide direct pathways. Boothly's “Your designs” empty state already says no designs exist and links to “Design your own.”
**Why it works:** A blank panel is ambiguous (loading? error? empty?). A designed empty state turns a dead end into onboarding.
**Evidence:** https://www.nngroup.com/articles/empty-state-interface-design
**Boothly fit:** **Already.** Keep the current Review empty state. Add the same treatment to any future filtered/searched view (“No templates match 6 photos” with a clear-filter action), not just the first-run case.

---

## Stage 2 — Choose

### C1. Preview the template with the user's own photo(s)

**What:** The thumbnail is not a stock mockup; it composites the user's captured photos into the template's slots, so the choice is WYSIWYG.
**Example:** CapCut's slot editor rebuilds the preview immediately with the user's image; its own guide warns that a popular template “can look quite different with your own footage.” Snappic's “Show Overlay Preview” displays overlays in real time so guests can position themselves. Boothly already does this in Review via `TemplateThumbnail` with `photos`.
**Why it works:** It removes the imagination step and the biggest source of disappointment (“the sample looked better”). It also exposes crop/framing problems before the user commits.
**Evidence:** https://www.capcut.com/create/capcut-web-editor-template-guide · https://www.capcut.com/resource/how-to-use-capcut-templates-and-edit-them · https://help.snappic.com/en/articles/10669704-how-to-use-template-designer
**Boothly fit:** **Already — strongest existing pattern.** Keep it. Do not cache thumbnails when photos are present (Boothly already bypasses the cache). Extend it by showing the photo count on the card, so the preview and the count agree.

### C2. Filter or badge by photo count and output format

**What:** The chooser lets users narrow to templates that fit the number of photos they have and the output they want (strip, 4×6, square).
**Example:** CapCut treats media count as a hard requirement (“5 clips required”) and states it before “Use template.” PicCollage lets users change canvas size among 1:1, 4×6, 8×10, etc., and its frame tool lets users add/edit frames “to match the number of photos you have.” PicCollage's older FAQ notes excess photos are set aside and not used.
**Why it works:** It prevents silent data loss. If a user takes six photos and applies a four-slot template, two photos disappear from the output with no warning. The count is a hard constraint, not a preference.
**Evidence:** https://www.capcut.com/help/what-is-a-remake · https://support.piccollage.com/hc/en-us/articles/360030814231-Adjust-the-Grid-and-Size-of-a-Collage · https://support.piccollage.com/hc/en-us/articles/37552254178068-Get-Creative-with-the-Frame-Picker · https://www.photocollage.com/faq
**Boothly fit:** **Adopt.** Add a “4 photos” badge and a “Fits your 6” / “Uses 4 of 6” state. With only a handful of templates, filtering can be a sort or chip row rather than a full filter panel. Warn before applying a template that would leave photos unused; do not silently drop them.

### C3. Clear source split: in-app starters vs. your designs

**What:** The chooser separates curated starters from user-created templates, usually with tabs, and marks the current selection.
**Example:** Boothly's Review picker has “In-app templates” and “Your designs” tabs with `aria-pressed` selection. Canva/Adobe/CapCut separate curated libraries from user files/projects.
**Why it works:** It answers “where did this come from?” and keeps the small starter set from being diluted by personal saves. Tabs also give a stable place for empty states (“No saved designs yet”).
**Evidence:** Boothly `BoothTemplatePicker.tsx`; https://www.canva.com/help/use-templates/ · https://www.adobe.com/express/templates/
**Boothly fit:** **Already.** Keep the tabs. If a “Favorites” or “Seasonal” source is added, make it a third tab or a row inside starters, not a replacement for “Your designs.”

### C4. Preview-then-apply, with one obvious primary action

**What:** Selecting a card previews it; a single clear button applies it. The user is not dropped into a full editor just to see the result.
**Example:** Canva: select a template to preview, then “Customize this template.” Adobe Express: select, then “Customize template.” CapCut: “Use this template.” Figma Community: “Open in Figma” creates a copy in drafts.
**Why it works:** It separates inspection from commitment and keeps the primary action unambiguous. It also avoids the “I clicked a thumbnail and now I'm in a complex editor” surprise.
**Evidence:** https://www.canva.com/help/use-templates/ · https://www.adobe.com/express/templates/ · https://www.capcut.com/help/use-template · https://help.figma.com/hc/en-us/articles/360038510873-Duplicate-Community-files
**Boothly fit:** **Already.** Boothly's card selection updates the big preview and the card state; Continue carries the design forward. Keep this. Do not make the card itself open the Designer.

### C5. Template families: authored variants instead of auto-reflow

**What:** The same design exists as explicit variants for different outputs (strip / 4×6 / square / portrait / landscape), often created by “copy and resize” and then adjusted.
**Example:** Canva Magic Resize lets users pick multiple sizes, “Copy & resize” or “Resize this design”; Adobe Express “Duplicate & Resize” keeps the original and creates a new version; Breeze provides portrait and landscape versions where appropriate and locks orientation at import; Sparkbooth supports 2×6 strips, 4×6 prints, and duplicate-strip templates.
**Why it works:** Different aspect ratios change composition. Explicit variants preserve intentional layout; naive stretching or automatic reflow breaks text, slots, and print margins. Copy semantics also protect the original.
**Evidence:** https://www.canva.com/help/resize/ · https://helpx.adobe.com/express/web/arrange-layers-and-pages/change-page-size.html · https://www.breezesoftware.com/help/breeze-booth/demo-events-templates · https://sparkbooth.com/en/layout-editor
**Boothly fit:** **Adapt.** Boothly's canvas resize keeps absolute element positions (documented assumption in the editor plan), so automatic reflow would be dishonest. Treat strip/postcard/square as a **template family** with separate authored variants and a “Duplicate for another size” action. Do not stretch one design into three.

### C6. Seasonal packs rotate without hiding the base library

**What:** Seasonal/personalized variants appear as an additional collection, while the evergreen starters remain available.
**Example:** PicCollage organizes by occasion and keeps a broad template library; Snappic offers themed event templates; CapCut exposes holiday categories alongside general categories.
**Why it works:** Seasonal content creates freshness, but hiding the base library makes the product feel empty off-season and breaks returning users' expectations.
**Evidence:** https://support.piccollage.com/hc/en-us/articles/360030814231-Adjust-the-Grid-and-Size-of-a-Collage · https://www.snappic.com/blog/unleashing-creativity · https://www.capcut.com/create/capcut-web-editor-template-guide
**Boothly fit:** **Adopt, small.** Add a seasonal row/pack with a date window; keep all six starters visible. Boothly cannot personalize by locale/weather without network or location data, so seasonality must be curated, not inferred. Mark pack dates in metadata so stale packs can be retired.

---

## Stage 3 — Apply

### A1. Choose before capture, after capture, or both

**What:** Some products choose a template first and then fill it; others let users capture first and choose after seeing their content. The best flow depends on whether the content changes the choice.
**Example:** Canva/CapCut/Figma choose a template before editing; Sparkbooth/Breeze choose a layout before the event; Snappic shows a live overlay so guests see the template while posing. Boothly deliberately moved the picker to Review after capture so every card can use the actual photos.
**Why it works:** Before-capture is efficient when the template defines the shoot (slot count, orientation, overlay position). After-capture is better when the user's photos determine which design works (crop, expressions, group size). The evidence for “after” is indirect: CapCut and Snappic both invest in previewing with real content, which implies the choice benefits from seeing real content.
**Evidence:** https://www.canva.com/help/use-templates/ · https://www.capcut.com/help/use-template · https://sparkbooth.com/en/layout-editor · https://www.breezesoftware.com/help/breeze-booth/demo-events-templates · https://help.snappic.com/en/articles/10669704-how-to-use-template-designer · `docs/plan/done/2026-12-07-template-choice-after-capture.md`
**Boothly fit:** **Already, with a second entry point.** Keep after-capture as the default (own-photo previews). Keep Home's “Use template → capture” for users who want the template to define the shoot. This is an inference from preview behavior, not a controlled study — mark it as a product judgment.

### A2. Apply = copy a snapshot, not link to a live original

**What:** Using a template creates an independent copy. Later edits to the original template do not silently change the user's strip.
**Example:** Figma explicitly says a duplicated Community file is “an entirely new file”; changes to the original are not reflected. Breeze copies a demo/template into the user's event library so the original is unaffected. CapCut's remake is a new project.
**Why it works:** It makes the user's work stable and avoids surprise mutations. It also simplifies versioning: the saved template is a snapshot with its own identity.
**Evidence:** https://help.figma.com/hc/en-us/articles/360038510873-Duplicate-Community-files · https://www.breezesoftware.com/help/breeze-booth/demo-events-templates · https://www.capcut.com/help/what-is-a-remake
**Boothly fit:** **Already.** `applyTemplate` copies layout/design into the current session; starters are object-identity based. Keep this. If starter packs are updated later, do not mutate existing saved templates.

### A3. Preserve user tweaks; make replacement explicit

**What:** Changing templates after editing does not silently discard the user's work. The product either preserves compatible edits or asks how to proceed.
**Example:** Canva's “Change templates” keeps edits for certain template categories; otherwise it asks “Replace current page” vs. “Add as new page,” and Undo is available. Boothly's picker treats re-selecting the already-applied template as a no-op so a stray click does not reset a changed photo count.
**Why it works:** Template switching is a high-regret action. Explicit choices and undo protect user effort; silent replacement is the failure mode.
**Evidence:** https://www.canva.com/help/change-template/ · Boothly `BoothTemplatePicker.tsx`
**Boothly fit:** **Already partially.** Keep the no-op re-select. Add a lightweight confirmation only when applying a different template would discard post-apply tweaks (e.g., changed photo count or slot crop). Prefer an undo toast over a modal if the change is easily reversible.

### A4. Constrained “apply” editor, separate full editor

**What:** Applying a template opens a purpose-built slot-filling view, not the full canvas editor. Advanced editing is a separate mode.
**Example:** CapCut's “Use this template” opens a slot editor with a numbered media row, preview, and upload panel; the full timeline is elsewhere. Figma duplicates to drafts and then opens the full editor. Photobooth vendors (Breeze, Sparkbooth, Darkroom, Snappic) put template design in operator-facing editors, not in the guest capture flow.
**Why it works:** Progressive disclosure. The apply step shows only what is needed to fill the template; the full editor's layers, blend modes, and transforms would overwhelm a guest who just wants a strip.
**Evidence:** https://www.capcut.com/create/capcut-web-editor-template-guide · https://help.figma.com/hc/en-us/articles/360038510873-Duplicate-Community-files · https://www.breezesoftware.com/help/remote-pro/printing-layouts · https://help.snappic.com/en/articles/10669704-how-to-use-template-designer · https://www.nngroup.com/articles/progressive-disclosure
**Boothly fit:** **Already.** Review is the constrained chooser; Result is read-only; Designer is the full editor. This validates removing quick edits from Result. Do not add canvas editing to Review or Result.

### A5. Smart slots with fill-all and replace-one

**What:** Photo slots are typed placeholders, not generic rectangles. The UI tracks how many are filled and lets users replace one or fill the rest in a batch.
**Example:** CapCut's batch replace reports “five of six slots filled” and pulls the remainder in one import; its replaceable-clip docs describe marking placeholders and restricting media type. PicCollage lets users drag a photo from one frame to another to swap places.
**Why it works:** It makes the template's structure legible and prevents the “forgot one slot” failure. It also gives a natural place to show progress and mismatches.
**Evidence:** https://www.capcut.com/create/capcut-web-editor-template-guide · https://www.capcut.com/help/how-to-set-replaceable-material-clips · https://support.piccollage.com/hc/en-us/articles/37552254178068-Get-Creative-with-the-Frame-Picker
**Boothly fit:** **Adapt.** Boothly's `photoSlot` is already a smart slot (cover crop + offset/zoom), and photos map by reading order. Add a “2 slots empty” / “2 photos unused” summary and a “Fill all” action only if the flow supports partial fills. Do not add batch import complexity before users can hit the mismatch.

### A6. Print output is a separate variant, not a template the guest designs

**What:** The on-screen strip and the printed sheet can differ. The product handles duplication/margins for print instead of asking the user to design a print sheet.
**Example:** Sparkbooth's “Strip layout printed double” shows one strip in the booth but prints two identical strips on one sheet; Breeze has a “Print as Double Strip” concept and print-layout presets; Boothly's `buildPrintSheet` already duplicates 2×6 strips.
**Why it works:** Guests think in strips, not printer impositions. Separating display from print avoids duplicate text/artwork and margin mistakes.
**Evidence:** https://help.sparkbooth.com/kb/how-to/configure-printing-of-strips · https://www.breezesoftware.com/help/remote-pro/printing-layouts · `src/lib/export.ts` (local implementation)
**Boothly fit:** **Already.** Keep print sheet as an export option, not a template variant. If “4×6 print” is offered as a template format, make it a separate authored variant (C5), not a re-layout of the strip at print time.

---

## Stage 4 — Customize

### E1. Photobooth-first customization, not a full canvas editor for everyone

**What:** The default customization surface is small and task-shaped (template, photo count, a few style choices). Full canvas editing is a separate, advanced mode.
**Example:** Snappic's Template Designer is a full operator tool (layers, properties, blend modes, undo/redo) and is explicitly for building event templates, not for guests. Breeze/Darkroom/Sparkbooth editors are similarly operator-facing. CapCut gives template users a slot editor, not the full timeline.
**Why it works:** Customization has a real interaction cost; most users do not want to configure everything. NN/g warns that customization is work and should enhance an already good base experience, not compensate for a weak one.
**Evidence:** https://help.snappic.com/en/articles/10669704-how-to-use-template-designer · https://www.breezesoftware.com/help/remote-pro/printing-layouts · https://www.capcut.com/create/capcut-web-editor-template-guide · https://www.nngroup.com/articles/customization-personalization
**Boothly fit:** **Already.** The guest path is template-first; the Designer is separate. Keep Result read-only. If a “quick customize” need appears, add a small preset row (filter/background/frame) to Review, not a second canvas editor.

### E2. Direct manipulation plus a property panel for precision

**What:** Users can drag/resize/rotate on canvas, and also type exact values in a side panel.
**Example:** Breeze lets users drag, resize, and rotate, and also opens a dialog for exact position/size/rotation; Snappic has a Properties section for size, position, rotation, blend modes, and text alignment; Canva exposes Position → Advanced width/height; Darkroom's screen editor documents a layers list plus Edit Item properties.
**Why it works:** Direct manipulation is fast but imprecise; numeric fields are precise and accessible. NN/g notes that dragging can get an object to the general area and arrow keys can then position it precisely.
**Evidence:** https://www.breezesoftware.com/help/remote-pro/printing-layouts · https://help.snappic.com/en/articles/10669704-how-to-use-template-designer · https://www.canva.com/help/resize-and-crop/ · https://www.nngroup.com/articles/drag-drop
**Boothly fit:** **Already.** `PropertiesPanel` has X, Y, Width, Height, Rotation, Offset X/Y, and Zoom. Keep the fields; they are also the accessible alternative to canvas gestures.

### E3. Layers panel as the structural view

**What:** A list shows every element in z-order with select, reorder, lock, and delete actions.
**Example:** Darkroom's screen editor describes a Photoshop-like items list; Snappic's left panel manages layers, reorder, edit, delete; Boothly's `LayersPanel` lists z-desc with move up/down, lock, and delete.
**Why it works:** The canvas shows appearance; the layer list shows structure. It is essential when elements overlap or are off-canvas, and it provides a non-drag way to reorder.
**Evidence:** https://support.darkroomsoftware.com/portal/en/kb/articles/screens-tab-choose-screen **[unverified: article body did not render; excerpt from official search index]** · https://help.snappic.com/en/articles/10669704-how-to-use-template-designer · Boothly `LayersPanel.tsx`
**Boothly fit:** **Already.** Keep the layer list. It already satisfies the “move up/down” alternative for z-order reordering.

### E4. Constraints that protect composition: aspect lock, cover crop, slot bounds

**What:** Resizing preserves aspect ratio by default; photos fill slots with cover crop rather than stretching; slots define the crop window.
**Example:** Canva's resize/crop tools preserve image aspect ratio and offer an explicit ratio lock; Breeze preserves photo aspect ratio by default and requires Shift for free resize; Boothly's compositor uses cover-fit plus per-slot offset/zoom.
**Why it works:** Stretching faces is the most visible quality failure in a photo product. Constraints prevent it without requiring the user to understand aspect ratios.
**Evidence:** https://www.canva.com/help/resize-and-crop/ · https://www.breezesoftware.com/help/remote-pro/printing-layouts · Boothly `src/lib/geometry.ts` / `compositor.ts`
**Boothly fit:** **Already.** Keep cover crop and the slot aspect ratio. If manual slot resize is added, preserve the slot's aspect ratio unless the user explicitly unlocks it.

### E5. Visible, multi-step undo with honest scope

**What:** Undo/redo is visible, supports multiple steps, uses standard shortcuts, and does not pretend to cover actions it cannot reverse.
**Example:** NN/g says support undo/redo, make it discoverable, and support multiple steps when actions happen in quick succession. Breeze documents Ctrl+Z/Ctrl+Y and explicitly lists what cannot be undone (printer setup, import background/overlay/layout). Snappic added undo/redo to its template designer.
**Why it works:** Undo encourages experimentation and reduces the cost of mistakes. Honest scope prevents false confidence.
**Evidence:** https://www.nngroup.com/articles/user-control-and-freedom · https://www.breezesoftware.com/help/hotfolder/print-layout-editor-overview · https://help.snappic.com/en/articles/10669704-how-to-use-template-designer
**Boothly fit:** **Already, with a caveat.** 50 snapshots and Ctrl+Z/Y exist. But layout/photo-count changes reset history; that is a surprising boundary. Either surface it (“Layout changes start a new history”) or separate layout changes from design history. This is a real product gap, not a cosmetic one.

### E6. Keyboard and single-pointer alternatives for every drag

**What:** Anything done by dragging can also be done by keyboard and by a single pointer without dragging (buttons, menus, numeric fields).
**Example:** Breeze supports arrow-key nudging and exact position fields; Boothly supports arrow nudge, exact X/Y/W/H/rotation fields, and move-up/down layer buttons. WCAG 2.2 SC 2.5.7 requires a single-pointer alternative, and explicitly says keyboard equivalence alone does not satisfy it unless the keyboard operation also has clickable/tappable controls.
**Why it works:** It serves keyboard-only users, switch/head-pointer users, and touch users who cannot hold-and-drag precisely. It also makes the editor more precise for everyone.
**Evidence:** https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html · https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html · https://www.breezesoftware.com/help/remote-pro/printing-layouts · https://www.nngroup.com/articles/drag-drop
**Boothly fit:** **Already, mostly.** The property fields and layer buttons are the right pattern. Audit the remaining canvas-only actions (rotation handle, slot pan/zoom) to ensure each has a field or button equivalent. Do not rely on keyboard shortcuts alone for SC 2.5.7.

### E7. Touch targets: 24 CSS px minimum, larger for primary actions

**What:** Interactive targets are at least 24×24 CSS px, or have enough spacing; primary actions are larger. NN/g recommends 1 cm × 1 cm for touch.
**Example:** WCAG 2.2 SC 2.5.8 sets 24×24 CSS px as the AA minimum; NN/g's touch-target guidance recommends 1 cm × 1 cm physical size; Boothly's template tabs use `min-h-11` (44 px), but the canvas handles are visually 12 px.
**Why it works:** Small, close targets cause mistaps, especially on phones. A visible handle can stay small if its hit area is expanded.
**Evidence:** https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html · https://www.nngroup.com/articles/touch-target-size/
**Boothly fit:** **Adapt.** Keep the visible 12 px handles if the design needs them, but expand the hit area to at least 24×24 px (ideally 44 px on touch). Verify spacing between adjacent handles; WCAG's spacing exception can apply, but larger hit areas are safer.

### E8. Mobile: prefer menus/pickers over precision drag where drag is error-prone

**What:** On touch, use tap-to-select then tap-a-target (or a menu) for moving/replacing, rather than requiring a precise drag.
**Example:** NN/g notes that on mobile, menus can be less error-prone than drag-and-drop; CapCut's slot editor uses tap-slot then tap-media; PicCollage's Frame Picker supports tap, drag, and two-finger pinch/rotate, with double-tap menus for edit/duplicate/delete/order.
**Why it works:** Touch lacks hover and precise pointing; a menu-driven path is slower but far more reliable. It also satisfies the single-pointer alternative requirement.
**Evidence:** https://www.nngroup.com/articles/drag-drop · https://www.capcut.com/create/capcut-web-editor-template-guide · https://support.piccollage.com/hc/en-us/articles/37552254178068-Get-Creative-with-the-Frame-Picker
**Boothly fit:** **Adapt.** Review is mobile-friendly (large cards, tabs). The Designer can stay desktop-first, but every drag should have a tap/menu path: select element → properties panel → exact values; select slot → “Replace photo”; layer list → move up/down.

### E9. Autosave the working draft, not just the saved template

**What:** The editor continuously saves the in-progress design, shows save status, and recovers after a refresh/crash.
**Example:** Canva auto-saves every few seconds and exposes “All changes are saved”; Figma records autosave checkpoints every 30 minutes and on crash/offline; PicCollage says edits in its video-collage editor are saved automatically.
**Why it works:** Templates are saved explicitly, but the minutes of work before “Save as template” are the most fragile. Autosave protects that work and reduces the need for a “discard changes?” dialog.
**Evidence:** https://www.canva.com/help/save · https://www.canva.com/help/changes-didnt-save/ · https://help.figma.com/hc/en-us/articles/360038006754-View-a-file-s-version-history · https://support.piccollage.com/hc/en-us/articles/43338972196244--Guide-to-Video-Collages
**Boothly fit:** **Adopt.** Boothly persists settings and saved templates, but not the Designer draft. Add a local draft autosave (design + layout + templateId, no photos) and restore on return. This fits the privacy model: it is local-only and contains no photos. Also keep a clear “Saved just now” status.

---

## Stage 5 — Save

### S1. Save-as-template creates a copy; starters are read-only

**What:** “Save as template” is an explicit copy operation. Built-in starters cannot be overwritten; editing one and saving creates a user template.
**Example:** Figma duplicates Community files into drafts; Breeze copies demo events into the user's library; Sparkbooth tells users to open a ready-made layout, customize it, and “save it as your own.”
**Why it works:** It preserves the curated set, avoids accidental loss of a starter, and makes provenance clear (“Starter” badge vs. user template).
**Evidence:** https://help.figma.com/hc/en-us/articles/360038510873-Duplicate-Community-files · https://www.breezesoftware.com/help/breeze-booth/demo-events-templates · https://sparkbooth.com/en/layout-editor · Boothly `TemplateLibrary.tsx`
**Boothly fit:** **Already.** Starters are object-identity based and non-editable; saving creates a user template. Keep the “Starter” badge. Do not add “edit starter in place.”

### S2. Template metadata for future discovery and fit

**What:** Templates carry structured metadata: name, category/tags, output format, photo/slot count, version, and created/updated date.
**Example:** Figma's publish flow includes title, description, and tags; CapCut cards expose clip count, duration, aspect ratio, and use count; Canva uses tags to filter/search designs.
**Why it works:** Metadata powers filtering, fit checks, seasonal rows, and safe updates. Without it, the only way to know a template's constraints is to open it.
**Evidence:** https://help.figma.com/hc/en-us/articles/360040035974-Publish-files-to-the-Figma-Community · https://www.capcut.com/create/capcut-web-editor-template-guide · https://www.canva.com/help/organize-your-designs
**Boothly fit:** **Adopt.** Extend `Template` additively: `category?`, `tags?`, `format?` (`strip`/`postcard`/`square`/`custom`), `photoCount?` (derived), `version?`. Keep all optional so old saved templates still validate. Do not require a migration for existing data; derive missing values from `layout`/`design`.

### S3. Versioning: saved copies are snapshots; updates do not propagate

**What:** When a template is updated, existing copies remain as they were; users must re-apply the new version to get changes.
**Example:** Figma says publishing an update does not update existing duplicates; users must duplicate the updated file. Breeze copies templates into the event library. CapCut remakes are independent projects.
**Why it works:** It prevents silent changes to a user's strip and makes “version” meaningful. It also avoids the complexity of live-linked templates in a local-only app.
**Evidence:** https://help.figma.com/hc/en-us/articles/360040035974-Publish-files-to-the-Figma-Community · https://www.breezesoftware.com/help/breeze-booth/demo-events-templates · https://www.capcut.com/help/what-is-a-remake
**Boothly fit:** **Already in spirit.** Saved templates are copies. If starter packs gain `version`, show “Updated” on a starter only when the user has not customized it, and never mutate saved user templates. A “Refresh starter” action is optional; do not auto-update.

### S4. Guard unsaved work on exit

**What:** If the user leaves the editor with unsaved changes, warn them or autosave a draft.
**Example:** NN/g's “user control and freedom” includes clear exits and undo. Canva's save troubleshooting shows save status and recovery paths; Figma's autosave/version history provides recovery.
**Why it works:** Losing a design is a high-cost error. A guard or autosave is cheaper than reconstructing the work.
**Evidence:** https://www.nngroup.com/articles/user-control-and-freedom · https://www.canva.com/help/save · https://help.figma.com/hc/en-us/articles/360038006754-View-a-file-s-version-history
**Boothly fit:** **Adopt.** Boothly's Designer currently has no exit guard. Prefer autosave-draft + “Restore draft?” over a blocking `beforeunload` dialog. If a dialog is used, make the choices explicit (“Save as template”, “Discard”, “Keep editing”).

### S5. Privacy-first discovery: curate, do not personalize

**What:** With no backend or telemetry, discovery is curated and local: fixed packs, local favorites, date-windowed seasonal rows. No behavioral profiling.
**Example:** NN/g distinguishes customization (user-controlled) from personalization (system-controlled); personalization requires data and maintenance. Boothly's README states photos and templates never leave the device.
**Why it works:** It respects the product's privacy promise and avoids building a recommendation system that cannot be fed. Curated packs still provide freshness without surveillance.
**Evidence:** https://www.nngroup.com/articles/customization-personalization · `README.md`
**Boothly fit:** **Adopt.** Do not add “For You” personalization or usage counts. Use explicit editorial collections and local favorites. If analytics are ever considered, they must be opt-in and photo-free; that is a product decision beyond this research.

---

## 3. Best-in-class examples

| Lifecycle stage | Best-in-class example | What specifically to copy | Boothly action |
|---|---|---|---|
| Discover | Canva template gallery | Visual grid + category browse + keyword search; preview before customize | Keep grid; add categories/search only when library grows |
| Discover | CapCut template cards | Clip count, duration, aspect ratio, use count on the card | Add photo-count + output-format metadata |
| Choose | Boothly Review picker | Every thumbnail composites the user's actual photos | Keep; extend with fit badges |
| Choose | Canva / Adobe resize | Authored variants via copy-and-resize, original preserved | Build template families, not auto-reflow |
| Apply | Figma Community duplication | One action creates an independent copy; original never changes | Keep copy-on-apply; never live-link starters |
| Apply | CapCut slot editor | Purpose-built fill view, batch replace, progress count | Add empty/unused slot summary |
| Apply | Sparkbooth split-strip | Display one strip, print two; print imposition is automatic | Keep print sheet separate from template choice |
| Customize | Breeze print editor | Direct manipulation + exact position/size/rotation fields + arrow keys | Keep property fields; add field equivalents for every gesture |
| Customize | NN/g + WCAG | Visible multi-step undo; single-pointer alternative for drag | Surface history boundaries; audit drag alternatives |
| Save | Figma / Breeze | Save-as-copy, snapshot semantics, version metadata | Add draft autosave + optional template metadata |
| Save | Canva / Figma autosave | Continuous save status + recovery | Autosave Designer draft locally |

---

## 4. Recommended sequence for Boothly (evidence-based, smallest first)

1. **Add fit metadata to template cards** — photo count, output format, and a “uses X of Y photos” warning. This is the highest-value, lowest-complexity fix; it prevents silent photo loss and makes the existing own-photo previews more trustworthy. (D4, C2)
2. **Keep the current apply model** — copy-on-apply, no-op re-select, Review picker, Result read-only, Designer separate. This is already aligned with Figma/Breeze/CapCut and with progressive disclosure. Do not reintroduce quick edits on Result. (A2, A3, A4, E1)
3. **Add local draft autosave + exit recovery** — protects the work between “start designing” and “save as template,” without adding photos or network. (E9, S4)
4. **Author template families for strip/postcard/square** — separate variants with copy semantics, not automatic reflow. Keep print sheet as an export option. (C5, A6)
5. **Add a small seasonal/new row and local favorites** — curated, date-windowed, no telemetry; keep the six starters visible. (D2, D3, C6, S5)
6. **Audit accessibility of the canvas** — expand handle hit areas to ≥24 px, ensure every drag has a field/button equivalent, verify keyboard-only flow. (E6, E7, E8)

**Do not build yet:** full search/filter panels for six templates; a second canvas editor in Review; personalized “For You” ranking; live-linked templates; auto-reflow across aspect ratios; usage/popularity counts.

---

## 5. Contradictions, limits, and unverified claims

- **Vendor docs are operator-facing.** Sparkbooth, Breeze, Darkroom, and Snappic document tools for photo-booth operators designing templates before an event, not guests choosing a strip after capture. Their editor patterns transfer to Boothly's Designer, not necessarily to the guest flow.
- **Darkroom pages did not render.** The public KB article bodies returned no content. Claims attributed to Darkroom (layers list, undo/redo, grid, preview-as-photos-populate) come from the official search-index excerpt and are marked **[unverified]**.
- **Adobe help pages returned 403.** The template help page could not be fetched. Adobe claims here rely on the public templates page and the resize help page that were reachable. Treat detailed filter behavior as **[unverified]**.
- **Canva filter specifics are not documented on the reviewed pages.** Canva's help documents category browse and keyword search; style/color filter details come from third-party tutorials and are not used as evidence here.
- **CapCut's card metadata walkthrough is company editorial, not the help center.** The help center confirms media-count requirements; the card labels and "For You/Hot/Editor's Picks" rows come from CapCut's own editorial walkthrough and may change. Treat UI labels as time-sensitive.
- **PicsArt's classic template gallery was not verified.** The reachable official page documents PicsArt Flow AI templates (one-swap reuse, duplicate frame, aspect chips). Do not generalize that to PicsArt's older template browser.
- **“After-capture is better” is an inference.** No controlled study says post-capture template choice improves outcomes. The evidence is indirect: CapCut and Snappic invest in previewing with the user's own content, and Boothly's own moved picker was a product decision. Test it if the flow changes.
- **No Boothly user testing or analytics.** Fit judgments are based on the repo's documented behavior and current plans, not observed guest behavior. The strongest fit claims are the ones tied to existing code paths (own-photo thumbnails, copy-on-apply, property fields, print sheet).

---

## 6. Sources

All accessed **2026-12-08** unless noted.

| # | Source | URL | What it supports |
|---|---|---|---|
| 1 | Canva Help — Create designs using templates | https://www.canva.com/help/use-templates/ | Browse categories, keyword search, preview then “Customize this template” |
| 2 | Canva Help — Change templates | https://www.canva.com/help/change-template/ | Switching templates after edits; preserve edits or choose replace/add page; undo |
| 3 | Canva Help — Resize designs and size limits | https://www.canva.com/help/resize/ | Magic Resize, copy vs. resize, multiple sizes, version-history undo |
| 4 | Canva Help — Review and restore older versions | https://www.canva.com/help/version-history/ | Version history and restore |
| 5 | Canva Help — Manually save design edits | https://www.canva.com/help/save | Automatic saving and save status |
| 6 | Canva Help — Changes to my design didn't save | https://www.canva.com/help/changes-didnt-save/ | Autosave cadence and recovery guidance |
| 7 | Canva Help — Organize designs (tags) | https://www.canva.com/help/organize-your-designs | Tags for filtering/search; version naming |
| 8 | Canva Help — Resize and crop elements | https://www.canva.com/help/resize-and-crop/ | Exact width/height, ratio lock, crop behavior |
| 9 | Adobe Express — Templates | https://www.adobe.com/express/templates/ | Category browse, search, template customization FAQ |
| 10 | Adobe Express — Resize page | https://helpx.adobe.com/express/web/arrange-layers-and-pages/change-page-size.html | Duplicate & Resize, presets, Keep/Discard variations |
| 11 | Adobe Express — Templates in Adobe Express (help) | https://helpx.adobe.com/express/web/create-with-templates/templates-in-adobe-express.html | Template browse/filter statement; **403 on access, search-index excerpt only** |
| 12 | Figma Learn — Duplicate Community files | https://help.figma.com/hc/en-us/articles/360038510873-Duplicate-Community-files | One-action duplicate to drafts; independent copy; original changes do not propagate |
| 13 | Figma Learn — Follow creators and save resources | https://help.figma.com/hc/en-us/articles/360052033434-Follow-creators-and-save-resources | Save/favorites and creator following |
| 14 | Figma Learn — Publish files to Community | https://help.figma.com/hc/en-us/articles/360040035974-Publish-files-to-the-Figma-Community | Title, description, tags; published updates do not update existing duplicates |
| 15 | Figma Learn — Version history | https://help.figma.com/hc/en-us/articles/360038006754-View-a-file-s-version-history | Autosave checkpoints every 30 minutes; crash/offline recovery |
| 16 | CapCut Help — How to use templates | https://www.capcut.com/help/use-template | Browse/search, “Use Template,” customize |
| 17 | CapCut Help — What is a remake? | https://www.capcut.com/help/what-is-a-remake | Template media requirements (“5 clips required”); remake independence |
| 18 | CapCut — Web editor template guide | https://www.capcut.com/create/capcut-web-editor-template-guide | Card metadata (clips, duration, ratio, uses); category rows; slot editor; batch replace; autosave toast |
| 19 | CapCut — How to use templates and edit them | https://www.capcut.com/resource/how-to-use-capcut-templates-and-edit-them | “Template can look different with your own footage”; preview/replace workflow |
| 20 | CapCut Help — Replaceable material clips | https://www.capcut.com/help/how-to-set-replaceable-material-clips | Typed placeholders; replaceable clips; media restrictions |
| 21 | PicCollage Help — Photocards AI web editor | https://support.piccollage.com/hc/en-us/articles/13000580482836-Guide-to-Photocards-AI-Web-Editor | Category/sub-category browse; thumbnail to editor; photo slots; canvas sizes |
| 22 | PicCollage Help — Adjust grid and size | https://support.piccollage.com/hc/en-us/articles/360030814231-Adjust-the-Grid-and-Size-of-a-Collage | 1:1, 4×6, 8×10 and other output sizes; templates/grids |
| 23 | PicCollage Help — Frame Picker | https://support.piccollage.com/hc/en-us/articles/37552254178068-Get-Creative-with-the-Frame-Picker | Move/resize/rotate frames; drag photo between frames; double-tap menu |
| 24 | PicCollage Help — Collect / My Favorites | https://support.piccollage.com/hc/en-us/articles/38567104282388-Guide-to-the-feature-Collect | Template favorites; reusable scraps |
| 25 | PicCollage Help — Video Collages | https://support.piccollage.com/hc/en-us/articles/43338972196244--Guide-to-Video-Collages | Template category; import media; edits saved automatically |
| 26 | PicCollage Blog — Digital scrapbook | https://blog.piccollage.com/how-to-make-a-digital-scrapbook | Edit/add frames “to match the number of photos you have” |
| 27 | PicCollage Help — VIP benefits | https://support.piccollage.com/hc/en-us/articles/360035634991-Benefits-of-an-iOS-VIP-Subscription | Template library updated weekly; occasions |
| 28 | PicsArt — AI Template Generator | https://picsart.com/ai-template-generator | One-swap reuse; duplicate frame to keep earlier version; aspect chips; undo stroke by stroke |
| 29 | Sparkbooth — Layout Editor | https://sparkbooth.com/en/layout-editor | Drag-and-drop editor; ready-made layout library; strips, 4×6, duplicate-strip templates; save as own |
| 30 | Sparkbooth KB — Create split photo layout | https://help.sparkbooth.com/kb/how-to/configure-printing-of-strips | Display one strip, print two; duplicate text/artwork caveat |
| 31 | Breeze — Demo events & templates | https://www.breezesoftware.com/help/breeze-booth/demo-events-templates | Templates copied into event library; original unaffected; orientation fixed; portrait/landscape variants |
| 32 | Breeze — Print Layouts overview | https://www.breezesoftware.com/help/breeze-booth/print-layout-editor | Print editor scope: dimensions, photo position, backgrounds/overlays, strips/prints |
| 33 | Breeze Remote Pro — Print Layouts | https://www.breezesoftware.com/help/remote-pro/printing-layouts | Drag/arrow-key move; exact pixel position; preset layouts; layers; print/overlay handling |
| 34 | Breeze Hotfolder — Print Layout Editor overview | https://www.breezesoftware.com/help/hotfolder/print-layout-editor-overview | Undo/redo shortcuts and explicit non-undoable actions; show/hide preview |
| 35 | Snappic Help — How to use Template Designer | https://help.snappic.com/en/articles/10669704-how-to-use-template-designer | Layers, properties, blend modes, undo/redo, live overlay preview, supported template types |
| 36 | Snappic Help — Show Overlay Preview | https://help.snappic.com/en/articles/3058104-show-overlay-preview | Live overlay preview for guest positioning; per-template setting |
| 37 | Darkroom KB — Screens Tab General Info | https://support.darkroomsoftware.com/portal/en/kb/articles/screens-tab-choose-screen | Layers list, undo/redo, grid, preview-as-photos-populate; **article body did not render; search-index excerpt only [unverified]** |
| 38 | Darkroom KB — Organizing templates | https://support.darkroomsoftware.com/portal/en/kb/articles/organizing-templates | Template groups; **search-index excerpt only [unverified]** |
| 39 | NN/g — Recognition and recall | https://www.nngroup.com/articles/recognition-and-recall | Visible options/thumbnails reduce recall; recognition beats recall |
| 40 | NN/g — Empty states in complex applications | https://www.nngroup.com/articles/empty-state-interface-design | Empty states should communicate status, teach, and provide direct pathways |
| 41 | NN/g — Drag-and-drop | https://www.nngroup.com/articles/drag-drop | Drag feedback, arrow-key precision, mobile drag tradeoffs, accessibility |
| 42 | NN/g — User control and freedom | https://www.nngroup.com/articles/user-control-and-freedom | Visible multi-step undo; exits; discoverable undo |
| 43 | NN/g — Customization vs. personalization | https://www.nngroup.com/articles/customization-personalization | Customization costs effort; good defaults; do not use customization to fix a weak base |
| 44 | NN/g — Progressive disclosure | https://www.nngroup.com/articles/progressive-disclosure | Defer advanced options; keep the initial surface focused |
| 45 | NN/g — The power of defaults | https://www.nngroup.com/articles/the-power-of-defaults | Users stick to defaults; optimize the default experience |
| 46 | NN/g — Touch targets on touchscreens | https://www.nngroup.com/articles/touch-target-size/ | 1 cm × 1 cm minimum for touch; spacing and fat-finger errors |
| 47 | W3C WAI — Understanding SC 2.5.7 Dragging Movements | https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html | Single-pointer alternative required; keyboard equivalence alone is insufficient |
| 48 | W3C WAI — Understanding SC 2.5.8 Target Size (Minimum) | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | 24×24 CSS px minimum or sufficient spacing |
| 49 | W3C WAI — Understanding SC 2.1.1 Keyboard | https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html | All functionality operable via keyboard; drag/drop needs keyboard equivalent |

---

## 7. One-line conclusion

The strongest evidence-backed pattern set for Boothly is: **show the user's own photos in every template card, attach fit metadata (photo count + output format) to every template, and keep application as a copy into a constrained chooser while the full canvas editor stays separate.** Boothly already has the hardest part — the live own-photo preview — and mostly has the right apply/editor split. The main missing pieces are fit metadata, draft autosave, authored format variants, and a few accessibility refinements.
