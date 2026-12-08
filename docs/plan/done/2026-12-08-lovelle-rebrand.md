# Lovelle rebrand (was Boothly)

> Bounded brand change. Confirmed with user 2026-12-08. Arch sign-off: use the existing brand contract (ADR-0001); do not touch behavior, logo art, folder path, or historical docs. Decision record: `docs/adr/0009-rename-to-lovelle.md`.

**Goal:** Every user-facing surface reads "Lovelle", technical identifiers use `lovelle`, the tagline is "captured with love", and saved localStorage data migrates from `boothly:*` to `lovelle:*` at boot.

## Confirmed brief

- **What:** Rename Boothly → Lovelle. Display name "Lovelle"; storage/export/package identifiers `lovelle`; tagline "captured with love". Photo-booth behavior unchanged.
- **How:** brand contract only. `src/config/brand.ts` values; manual `package.json` name and README title; one migration-guard test. No other code paths.
- **Done when:** `npm run check:brand` prints `brand check: OK`; `npm test` is green; `npm run build` is green; built `dist/index.html` has `<title>Lovelle</title>`; `dist/manifest.webmanifest` name is `Lovelle`; the new test proves `boothly:templates` moves to `lovelle:templates` and an existing current-prefix value wins.
- **Out of scope:** folder/path rename; logo/favicon changes (owner confirmed the logo is fine); rewriting historical ADRs/research/completed plans; any behavior, layout, or dependency change.

## Files

1. `src/config/brand.ts` — exactly these values, nothing else:
   - `name: 'Lovelle'`
   - `shortName: 'Lovelle'`
   - `tagline: 'captured with love'`
   - `domain: 'lovelle.app'` (remains a placeholder)
   - `storagePrefix: 'lovelle'`
   - `previousStoragePrefixes: ['boothly']`
   - `exportFilePrefix: 'lovelle'`
   - `privacyNote` and `themeColor` unchanged.
2. `package.json` and `package-lock.json` — `"name": "lovelle"`. The lockfile holds the name twice (root and `packages[""]`); edit both by hand, do not run `npm install`.
3. `README.md` — change only the title to `# Lovelle`. Body and the rename procedure stay as they are.
4. `src/config/brand.test.ts` — add one test after the existing migration tests, using the existing `fakeStorage` helper and no new imports:
   - Name: `the pre-rename prefix is registered and migrates old keys to the current prefix`
   - Assert `BRAND.previousStoragePrefixes.includes('boothly')`.
   - Seed `{'boothly:templates': '[1]'}`, then run `for (const prev of BRAND.previousStoragePrefixes) migrateStorageKeys(prev, storage)`.
   - Assert `storage.getItem(`${BRAND.storagePrefix}:templates`) === '[1]'` and `storage.getItem('boothly:templates') === null`.
5. `docs/adr/0009-rename-to-lovelle.md` — already written; do not edit.

## Constraints

- Do not touch `public/favicon.svg`, `src/components/Logo.tsx`, `index.html`, `vite.config.ts`, or any behavior file.
- Do not rewrite `docs/` history and do not rename the repository folder.
- Only the files listed above may appear in this task's diff.

## Steps

1. Edit the brand values.
2. Edit the two package names and the README title.
3. Add the guard test.
4. Run, in order, and report the output:
   - `npm run check:brand` → `brand check: OK`
   - `npm test` → 238 tests pass (237 baseline + 1 new)
   - `npm run build` → green
   - `Select-String -Path dist/index.html -Pattern '<title>'` → `<title>Lovelle</title>`
   - `(Get-Content dist/manifest.webmanifest | ConvertFrom-Json).name` → `Lovelle`
5. Report the exact command outputs and the changed-file list.

## Acceptance

- The three npm commands pass.
- `dist` title and manifest name read Lovelle.
- The migration test passes.
- `git diff --stat` for this task shows only `src/config/brand.ts`, `package.json`, `package-lock.json`, `README.md`, `src/config/brand.test.ts` (plus the architect's docs).
