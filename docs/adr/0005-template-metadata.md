# ADR 0005 — Optional template metadata for fit, packs, and trend discovery

- **Status:** Accepted
- **Date:** 2026-12-08
- **Deciders:** Lead Architect
- **Spec:** Template-designer research (`docs/research/2026-12-08-template-designer-trends/00-synthesis-and-recommendations.md`, §3 P0-A)

## Context

`Template` carries only `{ id, name, layout, design, thumbnail, createdAt }`. The research found the market's template systems are metadata-driven: cards state photo count and output format, templates are grouped into occasion/season packs, and capture filters pair with designs (a B&W template is grey on colour photos without one). Boothly has no backend and no telemetry, so trend discovery must be curated and local; nothing can be derived at runtime except slot geometry. `validateTemplate()` is the storage trust boundary and returns only known fields.

## Decision

Add **optional, additive** fields to `Template` (`src/types/design.ts`):

```ts
tags?: readonly string[]              // prefixed facets, see governance below
recommendedFilter?: FilterId | null   // capture filter this design assumes
pack?: { id: string; name: string; order: number }
season?: { from: string; to: string } // ISO 'MM-DD' window; omit for evergreen
```

- **photoCount is never stored** — always derived from the design's `photoSlot` elements, so the `photoCount === slot count` invariant cannot drift.
- **`recommendedFilter` is a suggestion, never an action.** The Review picker surfaces it as a chip and an explicit button; the user applies it through the existing filter control, which re-bakes raw photos.
- **`pack` is the merchandising unit** (e.g. Classics, Monochrome Glam, Scrapbook); `order` keeps starters ahead of packs. Seasonal packs additionally carry `season`.
- **No migration.** Old saved templates without these fields validate unchanged; unknown fields are ignored by current storage validation, and new fields are validated only when present.
- **Tag governance** (enforced socially, checked by shape): `facet:value` with a single colon, lowercase; facets `occasion|trend|format|palette|audience`; max 6 tags per template; a template names no real trademark, masthead, league, or character.
- Format variants (strip/postcard/square) remain separate authored templates sharing a `pack` — no auto-reflow (renderer keeps absolute coordinates).

## Alternatives considered

- **Enum categories / nested taxonomy** — heavier to maintain than prefixed tags; rejected (YAGNI at 8 templates).
- **Storing photoCount on the template** — drifts from slots; rejected.
- **Backend/telemetry-driven trend ranking** — contradicts the privacy model; rejected.
- **Format variants as one template with responsive slots** — dishonest reflow with absolute positions; rejected for now.

## Consequences

- **Positive:** picker cards can show fit ("Uses 4 of 6"), filter hints, and pack grouping; seasonal rails become possible without new infrastructure; old data keeps loading.
- **Negative:** two sources of template description (derived slot count vs. authored tags) — accepted because geometry must stay derived; metadata authoring is manual until a Designer UI exists (deferred).
- Deferred: tag editing UI in the Designer, format variant families, search/filter panels (await ~20–30 templates).
