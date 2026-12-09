# ADR 0008 — Template first: the booth chooses its design before it shoots

- **Status:** Accepted
- **Date:** 2026-12-09
- **Deciders:** Lead Architect
- **Spec:** `docs/plan/2026-12-09-template-first-booth-flow.md`
- **Relates to:** ADR 0006 (template owns the photo count)

## Context

The booth ran `Capture → Review`, with the template picker inside Review. Capture therefore always shot the boot template's slot count (4 for Minimal) and the user only chose the real design after the photos existed. Every template change after capture then had to reconcile a mismatch between shots taken and slots wanted (the confirm bar, `templateFit`). ADR 0006 already made the design's slot count the single source of truth; the flow contradicted it by picking the design last.

The user confirmed: template selection becomes the first step, Review loses the picker entirely, and the picker is redesigned as a horizontal snap-row carousel with both sources (in-app templates, saved designs).

## Decision

- `BoothStep` becomes `'template' | 'capture' | 'review'`, booting at `'template'`; `BOOTH_STEPS` lists Template → Capture → Review.
- A new `TemplateStep` owns template choice: tabs for In-app templates / Your designs, one horizontal snap carousel per tab, card = live thumbnail + name + slot count + suggested filter. Tapping a card selects it (`applyTemplate`); one primary button advances to Capture.
- Capture shoots exactly the selected design's `photoSlotCount`; no mismatch is possible, so the fit confirm bar and `templateFit` are removed.
- Review keeps the strip preview, filter, photo thumbs/retakes, upload and Continue. `BoothTemplatePicker` is deleted.
- The template is fixed once capture starts. Changing it means leaving/restarting the booth; there is no post-capture switch.

## Alternatives considered

- **Keep the picker in Review as an override** — rejected by the user; two places to choose a design is what created the mismatch states.
- **Single-card carousel with arrows** / **large preview + thumbnail rail** — rejected by the user in favour of the snap row, which reuses the existing card visuals.
- **Persist the last chosen template** — deferred; the active design already seeds the step, and persistence would be a new storage field for little gain.

## Consequences

- **Positive:** you choose the design once, shoot exactly its slots, and never reconcile a mismatch. One fewer confirm path, one fewer component, dead `templateFit` removed. The 5-up, 8-up and cut-sheet templates become first-class choices instead of post-capture regrets.
- **Negative:** a wrong template means restarting rather than switching in Review; the Review page loses the "try another template on these photos" affordance. Accepted by the user.
- The carousel needs its own selection affordance (card tap selects, primary button advances) because the old picker applied on tap.
