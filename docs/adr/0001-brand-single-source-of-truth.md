# ADR 0001 — Brand identity single source of truth (`src/config/brand.ts`)

- **Status:** Accepted
- **Date:** 2026-12-07
- **Deciders:** Lead Architect + product owner
- **Spec:** Branding brief (user-supplied, 2026-12-07); implementation plan `docs/plan/done/2026-12-07-branding-config.md` (completed; its Part B contracts remain binding for future subsystem plans)

## Context

The product's working name is "Boothly" and **the name may change**. The name surfaces in many places: page `<title>`, meta/OG tags, web manifest, header/logo, footer text baked into strip templates, exported filenames, onboarding/privacy copy, and localStorage keys. Renaming a hardcoded brand means find-and-replace across every surface, misses are user-visible, and saved user data (localStorage) gets orphaned when the storage prefix changes.

## Options considered

1. **Hardcode the name; find-and-replace on rename.** Rejected — drifts immediately; storage keys orphan user data; template footers and canvases are easy to miss.
2. **Env vars (`VITE_BRAND_*`).** Rejected — the values split across env files (dev/prod drift), there is no single editable file, and `index.html`/manifest still need a build step to inject them, so the plugin exists either way.
3. **One `src/config/brand.ts` + build-time Vite injection + `{{brand}}` token resolved at render.** **Chosen.**

## Decision

- `src/config/brand.ts` exports a single `BRAND` const (`name`, `tagline`, `shortName`, `domain`, `storagePrefix`, `previousStoragePrefixes`, `exportFilePrefix`, `privacyNote`, `themeColor`) plus two helpers:
  - `storageKey(key)` → all app localStorage keys are built as `${BRAND.storagePrefix}:${key}`.
  - `resolveBrandTokens(text)` → replaces `{{brand}}` with `BRAND.name`; the compositor runs this on `footerText` and text elements **before drawing**, so the token never reaches pixels.
- A migration helper (`migrateStorageKeys(previousPrefix)`, configured via `BRAND.previousStoragePrefixes`) moves saved data from an old storage prefix to the current one at boot, so a prefix rename does not orphan users' saved templates.
- A small Vite plugin in `vite.config.ts` injects `<title>`, meta/OG tags, `theme-color`, and emits/serves `manifest.webmanifest` **from BRAND at build time** — `index.html` and the manifest are never hand-edited.
- `<Logo />` renders the icon + `BRAND.name`; icon assets are SVG with **no text baked in** (existing `public/favicon.svg` complies). Logo swap = one component file.
- Template default footers use the `{{brand}}` token, never the literal name.
- The literal name (any casing) may appear **only** in `brand.ts`; a QA script (`scripts/check-brand.mjs`, which itself imports BRAND) fails the build if it leaks. Documented exclusions: `package.json` (`name` is npm metadata, not user-facing copy), `README.md` (static docs; rename procedure covers it), `docs/`, `node_modules`, `dist`, lockfiles, folder *paths*.

## Consequences

- **Positive:** renaming is a one-file edit (`brand.ts`) + optional storage migration + optional logo swap; every user-facing surface follows automatically; saved user data survives renames.
- **Negative / accepted trade-offs:**
  - `README.md` title and `package.json` `"name"` are updated manually (they cannot import BRAND); the rename procedure documents both.
  - `brand.ts` must stay **erasable-syntax-only** (no enums/namespaces) so Node's built-in test runner can run tests against it without a transpiler.
  - `README.md` and `package.json` are excluded from the literal-name grep — a deliberate deviation from a strict reading of "no literal anywhere outside brand.ts", chosen because markdown/npm metadata cannot read from TS.
  - `themeColor` starts as a placeholder (`#111827`) until design supplies the real value; changing it is a one-line edit.
