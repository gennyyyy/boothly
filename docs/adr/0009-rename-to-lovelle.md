# ADR 0009 — Product renamed Boothly → Lovelle

- **Status:** Accepted (pending implementation)
- **Date:** 2026-12-08
- **Deciders:** Lead Architect + product owner
- **Spec:** Confirmed with user 2026-12-08; plan `docs/plan/2026-12-08-lovelle-rebrand.md`
- **Related:** ADR-0001 (brand single source of truth), ADR-0003 (store and storage)

## Context

The product owner chose a new name. ADR-0001 anticipated this: brand values live only in `src/config/brand.ts`, boot migration is configured through `previousStoragePrefixes`, and a QA script fails any leaked literal. Renaming the storage prefix without migration would orphan every user's saved templates and settings. Historical documents (prior ADRs, research, completed plans) are records of the old name, not live copy.

## Decision

- **Brand values:** `BRAND.name` and `BRAND.shortName` are `Lovelle`; `BRAND.tagline` is `captured with love`; `BRAND.domain` stays a placeholder, now `lovelle.app`; `BRAND.storagePrefix` and `BRAND.exportFilePrefix` are `lovelle`.
- **Storage migration:** `BRAND.previousStoragePrefixes` is `['boothly']`, so `migrateStorageKeys` runs at boot and moves `boothly:*` keys onto `lovelle:*`. An existing `lovelle:*` value wins; the stale old key is dropped. The migration is idempotent.
- **Package metadata:** `package.json` and `package-lock.json` names are `lovelle` (edited by hand; `vitest`/npm need not run). The README title is `# Lovelle`, by hand, per the documented exclusions in ADR-0001.
- **Historical documents are not rewritten.** ADRs 0001–0008, the research notes, and completed plans keep the old name. This ADR is the rename record; documents written after it use Lovelle.
- **Logo and favicon are unchanged.** The existing SVG icon carries no baked-in text, and the product owner confirmed the art is fine.
- **No behavior changes:** routes, features, layout, exports other than the filename prefix, and persistence semantics are untouched.

## Consequences

- **Positive:** saved user data survives the rename; every user-facing surface (title, meta/OG tags, manifest, header, footers, export filenames) follows from one file; the QA grep now enforces `lovelle`.
- **Negative / accepted trade-offs:**
  - Files downloaded before the rename keep their old names on users' disks; nothing is renamed retroactively.
  - The literal "boothly" remains in `brand.ts` as a migration source and in historical docs.
  - A future second rename must append its prefix to `previousStoragePrefixes`, never replace `boothly`.
  - The folder path `E:\code_ni_hans\boothly` keeps its old name; renaming the working directory is out of scope.
