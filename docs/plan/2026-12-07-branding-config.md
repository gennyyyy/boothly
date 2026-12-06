# Branding — Single Source of Truth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the brand identity (name "Boothly" today, renameable later) single-sourced in one config file so every user-facing surface — title, meta/OG tags, manifest, logo, storage keys, template footers, export filenames — derives from it, with a QA check that fails if the literal name leaks.

**Architecture:** One pure-TS config module (`src/config/brand.ts`) exports `BRAND` + `storageKey()` + `resolveBrandTokens()` + `migrateStorageKeys()`. A small inline Vite plugin injects BRAND-derived values into `index.html` and emits/serves `manifest.webmanifest` at build/dev time — those files are never hand-edited. `<Logo />` renders icon + `BRAND.name`. Future subsystems (template maker, canvas compositor, export) consume `{{brand}}` resolution via the same helper. A Node script greps the repo for literal-name leakage.

**Tech Stack:** Vite 8 + React 19 + TypeScript 6 (React Compiler via Babel, already configured). Node ≥ 24 built-in test runner (`node --test`, native TS type-stripping). **Zero new npm dependencies.**

**Spec:** User-supplied branding brief, 2026-12-07 (recorded in "Confirmed Brief" below). Decision record: `docs/adr/0001-brand-single-source-of-truth.md`.

**Project root:** `E:\code_ni_hans\boothly\` — all paths below are relative to it. The working app currently sits one level down in `boothly\boothly\`; Task 0 moves it up. Do not create any nested copy of the app.

**State management strategy:** No state store is introduced in this plan. App persistence = `localStorage` exclusively via `storageKey()`; migration at boot via `previousStoragePrefixes`. In-memory state decisions belong to the feature plans (templates, compositor), not here.

## Confirmed Brief

- **What:** Brand configurability infrastructure only — the photo-booth features themselves (capture, templates, compositor, export) are out of scope. Part B records the contracts those future features must honor.
- **How:** `brand.ts` single source; build-time injection for `index.html`/manifest; `{{brand}}` token for template footers; storage keys built from `BRAND.storagePrefix` with a migration helper; QA grep for literal-name leakage.
- **Done when:** `npm run check:brand` passes; `npm test` passes (8 storage/token tests); `npm run build` output has resolved title/meta/manifest; rename smoke test (change `BRAND.name`, rebuild, verify title + header update) passes; no literal name in `src/` outside `brand.ts`.
- **Out of scope:** actual strip/capture features, PWA polish (og:image, real icons), CI wiring.

## Directory blueprint (post Task 0)

```
E:\code_ni_hans\boothly\          ← project root (app lives here, nothing nested)
├── docs/
│   ├── adr/0001-brand-single-source-of-truth.md   (exists)
│   └── plan/2026-12-07-branding-config.md          (this file)
├── scripts/check-brand.mjs
├── src/
│   ├── config/brand.ts            ← BRAND + helpers (only file with the literal name)
│   ├── config/brand.test.ts
│   ├── components/Logo.tsx
│   ├── App.tsx  main.tsx  index.css  …
├── public/favicon.svg  icons.svg
├── index.html  vite.config.ts  package.json  tsconfig*.json  eslint.config.js  README.md
```

## Global Constraints

Every task's requirements implicitly include this section (values copied from the spec verbatim where pinned):

- The literal brand name (any casing) must not appear outside `src/config/brand.ts` in any **file content** under version control. Documented exclusions: `package.json` (npm `name`), `README.md` (static docs, covered by rename procedure), `docs/`, `node_modules`, `dist`, `package-lock.json`. Folder *paths* are not checked.
- All localStorage keys are built from `BRAND.storagePrefix` via `storageKey()` — never string-concatenated ad hoc.
- `index.html` and `manifest.webmanifest` values come from BRAND **at build time** via the Vite plugin; no hand-edited brand values in them. The only permitted token in committed `index.html` is `{{brand}}`.
- Template default footer text uses the `{{brand}}` token (Part B contract), resolved at render time.
- Logo assets are SVG with no text baked in (existing `public/favicon.svg` already complies).
- `brand.ts` uses **erasable-only TS syntax** (no enums, namespaces, or parameter properties) so `node --test` runs it natively on Node 24.
- No new npm dependencies. No new folders beyond `docs/`, `scripts/`, `src/config/`, `src/components/`.
- `BRAND.themeColor` placeholder value: `#111827` (design may override — one-line change).
- Tests must pass and `npm run build` must stay green after every task.

## Review Focus

Failure modes the spec implies but no single task's happy path exercises — each pinned by a named test below:

1. **Migration data loss** — if `previousPrefix` equals the current prefix, or the new key already holds data, a naive copy-then-delete destroys data. Expected: newer data wins; self-migration is a no-op. → Task 1 tests `migrate keeps newer data when new key exists`, `migrate is a no-op when previousPrefix equals current prefix`.
2. **Unresolved `{{brand}}` reaching pixels or filenames** — a strip footer or downloaded file containing the literal token. Expected: token resolved before draw/export. → Part B contracts (compositor test, filename contract); Task 2's dist grep pins the HTML surface.
3. **QA check false negative on casing** — `"BOOTHLY"` in a string literal slipping through. Expected: case-insensitive match fails the script. → Task 4 negative test uses mixed casing.
4. **Copy-paste hardcoding** — a future dev types the name into JSX instead of importing BRAND. Expected: `npm run check:brand` fails. → Task 4 check; Task 3 verification runs it.
5. **HTML/manifest drift** — someone hand-edits `index.html` title or manifest values. Expected: build re-injects from BRAND; token policy forbids other literals. → Task 2 dist greps.

---

### Task 0: Consolidate app into project root + git init

**Status note (2026-12-07):** The app that was expected in `boothly\boothly\` was already gone when this task ran — the root held only the stray outer `package.json`/`package-lock.json`/`node_modules/` and `docs/`. With user approval, the same-day `npm create vite` output was **recreated with the official generator** instead of moved. Later tasks are unaffected: they only depend on the root layout in the Directory blueprint.

**Files:**
- Recreate: stock `react-ts` scaffold via `npm create vite@latest` (temp dir named `boothly`), then copy all contents — including `.gitignore` — to the project root (`docs/` never touched).
- Delete: stray root `package.json` + `package-lock.json` + `node_modules/` (outer ones contained only a bare `vite` install).
- Delete: the temporary scaffold directory after copying.

**Interfaces:**
- Produces: the project layout in the Directory blueprint above; all later tasks assume root-relative paths.
- Generator snapshot (create-vite v9.4.0): `react@19.3.1`, `react-dom@19.3.1`, `vite@8.4.1`, `typescript@7.0.2`, `@vitejs/plugin-react@6.3.1`, `oxlint@1.96.0`. The current template ships `.oxlintrc.json` (not `eslint.config.js`; `lint` runs `oxlint`) and **no React Compiler / `@rolldown/plugin-babel`** — `vite.config.ts` is the stock `react()` plugin, so Tasks 2+ must not assume a babel plugin in the chain.

- [x] **Step 1: Scaffold the replacement app.** From the approved temp root, run non-interactively: `npm create --yes vite@latest boothly -- --template react-ts` (folder named `boothly` so the generated `package.json` name and `index.html` title are `boothly`).
- [x] **Step 2: Remove the stray root artifacts** (`package.json`, `package-lock.json`, `node_modules/`) before copying.
- [x] **Step 3: Copy the scaffold contents up**, including hidden files (`.gitignore` via `Get-ChildItem -Force | Copy-Item -Destination <root> -Recurse -Force`); leave `docs/adr/` and `docs/plan/` untouched.
- [x] **Step 4: Delete the temp scaffold, then install and build from root.** Run: `npm install`, then `npm run build`. Expected (met): `tsc -b && vite build` succeeds, `dist/` produced at root.
- [x] **Step 5: git init.** Run: `git init`, then `git add -A && git commit -m "chore: consolidate app at project root"`. Confirm `.gitignore` covers `node_modules/` and `dist/` (stock Vite template does; add lines if missing). Commit created; working tree clean.
- [x] **Step 6: Do NOT proceed to Task 1 unless `npm run build` and the commit both succeeded.**

> Owner: fullstack-developer. This is file surgery, not feature code — dispatch as one unit.

---

### Task 1: `brand.ts` — BRAND config, storage keys, token resolver, migration (+ boot wiring)

**Status note (2026-12-07):** Done. Two deviations, both to satisfy existing constraints: (a) test expectations are built from `BRAND.storagePrefix`/`BRAND.name` instead of the literal `'boothly:templates'`/`'Boothly strip'` strings — writing the literal name into `brand.test.ts` would trip Task 4's own leakage check (only `brand.ts` is excluded); (b) `tsconfig.app.json` also needed `"exclude": ["src/**/*.test.ts"]` — `"types": ["vite/client"]` plus no node types made `tsc -b` fail on the `node:test` imports; tests are executed by Node, not type-checked by the browser project. `allowImportingTsExtensions` was already set. `npm test` 8/8 pass, `npm run build` green.

**Files:**
- Create: `src/config/brand.ts`
- Create: `src/config/brand.test.ts`
- Modify: `src/main.tsx` (migration call before render)
- Modify: `tsconfig.app.json` (add `"allowImportingTsExtensions": true` — tests import `./brand.ts` with explicit extension for Node runtime)
- Modify: `package.json` — add `"test": "node --test \"src/**/*.test.ts\""` to scripts

**Interfaces:**
- Consumes: nothing (pure module, no imports).
- Produces (exact signatures later tasks rely on):

```ts
export const BRAND = {
  name: 'Boothly',
  tagline: 'Snap, style, and strip it your way.',
  shortName: 'Boothly',
  domain: 'boothly.app',              // placeholder
  storagePrefix: 'boothly',
  previousStoragePrefixes: [] as string[],  // old prefixes to migrate from on rename
  exportFilePrefix: 'boothly',
  privacyNote: 'Photos never leave your device.',
  themeColor: '#111827',              // placeholder until design confirms
} as const

export const storageKey = (key: string): string
// → `${BRAND.storagePrefix}:${key}`  e.g. storageKey('templates') → 'boothly:templates'

export const BRAND_TOKEN = '{{brand}}'
export const resolveBrandTokens = (text: string): string
// → text with every '{{brand}}' replaced by BRAND.name (split/join — all occurrences)

export function migrateStorageKeys(
  previousPrefix: string,
  storage: Storage = globalThis.localStorage,
): void
// Semantics (pinned):
//   1. If previousPrefix === BRAND.storagePrefix → return immediately (never self-migrate).
//   2. Enumerate keys back-to-front (storage.length / storage.key(i)) so removal is safe.
//   3. For each key `${previousPrefix}:${rest}` (rest non-empty):
//        - If storageKey(rest) has NO value: copy old value to storageKey(rest), then remove old.
//        - If storageKey(rest) ALREADY has a value: newer data wins — remove old key only.
//   4. Idempotent: a second run with the same previousPrefix changes nothing.
```

- [x] **Step 1: Write the failing tests** in `src/config/brand.test.ts` (node:test + `node:assert/strict`; import `from './brand.ts'`). Build a `fakeStorage(entries)` helper returning a `Storage`-shaped object backed by a `Map`. Tests, in order:
  1. `storageKey('templates')` === `'boothly:templates'`
  2. `resolveBrandTokens('{{brand}} strip')` === `'Boothly strip'`
  3. `resolveBrandTokens('a {{brand}} b {{brand}}')` === `'a Boothly b Boothly'` (all occurrences)
  4. `resolveBrandTokens('plain text')` === `'plain text'` (unchanged)
  5. `migrateStorageKeys('oldbrand', fakeStorage({'oldbrand:templates': '[1]'}))` → fake now has `'boothly:templates': '[1]'`, old key gone
  6. `migrateStorageKeys('oldbrand', fakeStorage({'oldbrand:templates': 'old', 'boothly:templates': 'new'}))` → only `'boothly:templates': 'new'` remains (newer wins)
  7. `migrateStorageKeys('boothly', fakeStorage({'boothly:templates': 'v'}))` → unchanged (self-prefix guard)
  8. Keys without the previous prefix are untouched; running migration twice is a no-op (idempotence)
- [x] **Step 2: Run and verify failure.** Run: `npm test`. Expected: FAIL (module `./brand.ts` not found / exports undefined).
- [x] **Step 3: Implement `src/config/brand.ts`** exactly per the Interfaces block. Implementation notes: `resolveBrandTokens` = `text.split(BRAND_TOKEN).join(BRAND.name)`; migration enumerates `storage.length`/`storage.key(i)` backwards; one comment marking the newer-data-wins rule. No other code.
- [x] **Step 4: Run and verify pass.** Run: `npm test`. Expected: PASS (all 8 tests).
- [x] **Step 5: Wire boot migration** in `src/main.tsx` before `createRoot(...)`:

```tsx
import { BRAND, migrateStorageKeys } from './config/brand'
for (const prev of BRAND.previousStoragePrefixes) migrateStorageKeys(prev)
```

- [x] **Step 6: Verify build stays green.** Run: `npm run build`. Expected: success.
- [x] **Step 7: Commit.** `git add -A && git commit -m "feat: brand single source of truth with storage keys, token resolver, migration"`

> Owner: Architect (per ownership matrix — first pass). May be dispatched to `typescript-pro` with this Interfaces block verbatim.

---

### Task 2: Vite brand injection — index.html tokens, meta/OG tags, manifest

**Status note (2026-12-07):** Done. Two deviations: (a) the import is `'./src/config/brand.ts'` with explicit extension — `tsc -b` rejects the planned extensionless specifier with TS2835 (`module: nodenext` ESM requires extensions); `allowImportingTsExtensions` is already enabled in `tsconfig.node.json`, and Vite's config loader resolves it; (b) dev-server check ran on Vite's automatic fallback port **5174** because 5173 was already held by an unrelated app (left running, untouched per dev-server rules); the server started for the check was stopped. `dist/index.html` title `Boothly`, zero `{{brand}}` left, all six tags present; `dist/manifest.webmanifest` correct; `npm test` 8/8, `npm run lint` clean.

**Files:**
- Modify: `vite.config.ts` (add inline `brandPlugin()`; ~40 lines, no new deps)
- Modify: `index.html` (title → `{{brand}}`; nothing else removed)

**Interfaces:**
- Consumes: `BRAND` from `./src/config/brand` (extensionless import — Vite's config loader bundles it; `tsc -b` type-checks via `tsconfig.node.json`).
- Produces: served/built HTML with resolved brand values; `/manifest.webmanifest` served in dev, emitted in build. Later tasks verify against `dist/` artifacts.

- [x] **Step 1: Update `index.html`:** `<title>{{brand}}</title>` (the ONLY token; all other tags are injected programmatically so they can't drift).
- [x] **Step 2: Add `brandPlugin()` to `vite.config.ts`** with exactly these hooks:

```ts
// Inside defineConfig plugins array, after react()/babel():
{
  name: 'brand',
  transformIndexHtml(html) {
    const meta = [
      `<meta name="description" content="${BRAND.tagline}">`,
      `<meta property="og:title" content="${BRAND.name}">`,
      `<meta property="og:site_name" content="${BRAND.name}">`,
      `<meta property="og:description" content="${BRAND.tagline}">`,
      `<meta name="theme-color" content="${BRAND.themeColor}">`,
      `<link rel="manifest" href="/manifest.webmanifest">`,
    ].join('\n    ')
    return html
      .replace(BRAND_TOKEN, BRAND.name)
      .replace('</head>', `  ${meta}\n  </head>`)
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'manifest.webmanifest', source: manifestJson() })
  },
  configureServer(server) {
    server.middlewares.use('/manifest.webmanifest', (_req, res) => {
      res.setHeader('Content-Type', 'application/manifest+json')
      res.end(manifestJson())
    })
  },
}
```

  with a `manifestJson()` helper in the same file returning `JSON.stringify({ name: BRAND.name, short_name: BRAND.shortName, description: BRAND.tagline, start_url: '/', display: 'standalone', background_color: BRAND.themeColor, theme_color: BRAND.themeColor, icons: [{ src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }] }, null, 2)`. Constraint note: BRAND string values must stay free of `"` / `<` characters while this naive injection is in place (they are editor-controlled constants; add escaping only if values ever become user-editable).
- [x] **Step 3: Verify build artifacts.** Run: `npm run build`, then inspect `dist/index.html` and `dist/manifest.webmanifest`. Expected: title equals `Boothly` (no `{{brand}}` anywhere); the six injected tags present with BRAND values; manifest contains `Boothly`, `#111827` twice; no hand-written brand strings in the committed `index.html` beyond the `{{brand}}` token.
- [x] **Step 4: Verify dev serving.** Start `npm run dev` (reuse a running server per global dev-server rules; port 5173 unless configured). Run: `curl.exe -s http://localhost:5173/manifest.webmanifest`. Expected: HTTP 200, JSON containing the name. Stop only servers started for this check.
- [x] **Step 5: Commit.** `git commit -am "feat: build-time brand injection for index.html and web manifest"`

> Owner: Architect (build infra). Dispatch to `fullstack-developer` if Architect isn't executing directly.

---

### Task 3: `<Logo />` component + minimal header integration

**Status note (2026-12-07):** Done. One deviation: the replacement keeps the `h1` wrapping the logo — `<div><h1><Logo /></h1><p>{BRAND.tagline}</p></div>` — instead of the literal `<div><Logo />…</div>`, because dropping the stock `<h1>` verbatim would leave the demo page with no `h1` at all (only `h2`s), breaking the one-`h1`-per-page invariant. Dev check ran on port **5199** (5173 held by the unrelated app, left running untouched); the server started for the check was stopped. Build/test/lint green; leakage grep matches only `brand.ts`.

**Files:**
- Create: `src/components/Logo.tsx`
- Modify: `src/App.tsx` (swap the stock `<h1>Get started</h1>` block only; the rest of the template demo stays until the real app UI plan replaces it)

**Interfaces:**
- Consumes: `BRAND` from `../config/brand`.
- Produces: `export function Logo({ className }: { className?: string })` — renders `<img src="/favicon.svg" alt="" width={24} height={24} />` followed by `BRAND.name` as text. Rename/swap = this one file (+ optional favicon replacement; `favicon.svg` is verified text-free).

- [x] **Step 1: Create `Logo.tsx`** per the Interfaces block (no extra props, no size variants — YAGNI).
- [x] **Step 2: Integrate in `App.tsx`:** replace the hero `<div><h1>Get started</h1>…</div>` title block with `<Logo />` and `<p>{BRAND.tagline}</p>` (import `BRAND`). Leave every other section untouched.
- [x] **Step 3: Verify build + leakage check.** Run: `npm run build`. Manual grep of `src/` for the literal name (case-insensitive): only `brand.ts` matches. (The scripted check lands in Task 4.)
- [x] **Step 4: Visual check.** Run `npm run dev` once and confirm the page header shows the icon + name + tagline. Stop the server if it was started here.
- [x] **Step 5: Commit.** `git commit -am "feat: Logo component and brand header"`

> Owner: UI/UX & Integration (dispatch: `frontend`). Uses `Logo.tsx` interface verbatim; no design system decisions beyond placement of one header block.

---

### Task 4: QA literal-name check script

**Status note (2026-12-07):** Done. Implemented as specified. Clean run exits 0 with `brand check: OK`; injecting `const leak = "BOOTHLY"` into `src/App.tsx` exits 1 reporting `src/App.tsx:125`, then the file was restored exactly from backup. `npm test` 8/8, `npm run build` green. No deviations.

**Files:**
- Create: `scripts/check-brand.mjs`
- Modify: `package.json` — add `"check:brand": "node scripts/check-brand.mjs"`

**Interfaces:**
- Consumes: `BRAND` (imports from `../src/config/brand.ts` — explicit extension; Node 24 type-stripping runs it; requires `brand.ts` to stay erasable-syntax-only per Global Constraints).
- Produces: exit 0 when clean, exit 1 + list of offending `file:line` when the literal name (case-insensitive) appears anywhere it must not.

- [x] **Step 1: Write the script.** Logic: recursively scan the project root; **exclude** `node_modules`, `dist`, `.git`, `docs`, `package.json`, `package-lock.json`, `src/config/brand.ts`, `README.md`; skip binary-looking files; for each text file, fail if its content (lowercased) contains `BRAND.name.toLowerCase()`. Print offenders as `path:line: preview` and `process.exit(1)`; print `brand check: OK` otherwise.
- [x] **Step 2: Verify it passes on the clean tree.** Run: `npm run check:brand`. Expected: exit 0, `brand check: OK`.
- [x] **Step 3: Negative test (proves the check works).** Temporarily add a line `const leak = "BOOTHLY"` (mixed casing on purpose) to `src/App.tsx`. Run: `npm run check:brand`. Expected: exit 1, `src/App.tsx` listed. Remove the line, re-run: exit 0. Commit only the clean state.
- [x] **Step 4: Wire into workflow.** `package.json` scripts keep `check:brand` standalone (CI wiring is out of scope). Commit: `git commit -am "test: literal-brand-name leakage check"`

> Owner: QA (dispatch: `tester` or `test-automator`). `# ponytail:` note inside the script: substring match; switch to word-boundary regex if a future name collides with common words.

---

### Task 5: README rewrite + "How to rename" + rename smoke test

**Status note (2026-12-07):** Done. README rewritten (title, tagline + privacy paragraph, scripts table, rename procedure). Rename smoke test (`BRAND.name` → `Snapjoy`) rebuilt to a `Snapjoy` title, manifest `name`, and a single `BRAND` literal in the app bundle with `check:brand` clean; only `name` was patched (per plan), so `manifest.short_name` still read the old name — it follows `BRAND.shortName` on a real rename. `brand.ts` restored byte-exactly (SHA-256 match, `git diff` empty); then `npm test` 8/8, `npm run build`, and `npm run check:brand` all green on the reverted tree.

**Files:**
- Rewrite: `README.md` (replaces the stock Vite template README entirely)

**Interfaces:**
- Consumes: everything from Tasks 0–4.
- Produces: the documented rename procedure future maintainers follow.

- [x] **Step 1: Rewrite README.md:** title `# Boothly` (static markdown — documented exclusion, see ADR); one-paragraph description from `BRAND.tagline` + `BRAND.privacyNote`; scripts table (`dev`, `build`, `test`, `check:brand`, `lint`); **"How to rename"** section with exactly these steps: 1) edit `src/config/brand.ts` (`name`, `shortName`, `storagePrefix`, `exportFilePrefix`, `domain`, `tagline`, `themeColor`); 2) add the OLD `storagePrefix` to `previousStoragePrefixes` so saved templates migrate at next boot; 3) optionally replace `public/favicon.svg` and the `<Logo />` icon (SVG, no text); 4) update this README's title and `package.json` `"name"` by hand; 5) run `npm run check:brand`, `npm test`, `npm run build`.
- [x] **Step 2: Rename smoke test (temporary, not committed).** Edit `BRAND.name` → `'Snapjoy'`; run `npm run build`; verify `dist/index.html` title is `Snapjoy` and manifest contains `Snapjoy`; run `npm run check:brand` → passes (nothing else hardcoded). Revert to `Boothly`. *(Title + header + check script are verifiable today; exported-strip filenames and strip footers update automatically once Part B features exist — the token/prefix contracts guarantee it.)*
- [x] **Step 3: Commit.** `git commit -am "docs: project README with rename procedure"`

> Owner: Architect + QA (dispatch: `tester` for the smoke test).

---

## Part B — Contracts for future subsystems (NOT implementable today)

These features do not exist yet (the app is still the stock template). When their plans are written, the owning task MUST include these acceptance criteria; recorded here so the contract isn't lost:

1. **Design Maker (starter templates):** every starter template's default `footerText` is the token `{{brand}}`, never the literal name; template persistence uses `storageKey('templates')` as its localStorage key; no literal name in template JSON or template-authoring code.
2. **Layout Engine (canvas compositor):** before drawing, `footerText` and every text element pass through `resolveBrandTokens()`. Acceptance test: rendering a template whose texts contain `{{brand}}` produces output containing `BRAND.name` and zero occurrences of `{{brand}}`. Unresolved tokens must never reach pixels or exported files.
3. **Export/download naming:** strip filenames are built as `${BRAND.exportFilePrefix}-strip-YYYY-MM-DD.png` from BRAND — never a literal. Extends the Task 5 rename smoke test to cover filenames once export exists.
4. **Onboarding/privacy copy:** uses `BRAND.privacyNote` verbatim; no literal name in copy strings.
5. **When export + compositor ship:** Task 5's rename smoke test grows to assert title, header, strip footer, and downloaded filename all reflect `BRAND.name` after a rename.

## Self-review (done at write time)

- **Spec coverage:** every bullet of the branding brief maps to a task or Part B contract (checked item-by-item: brand.ts ✓T1, header/logo ✓T3, meta/og ✓T2, footer/onboarding copy ✓B1/B4, literal check ✓T4, token in template footers ✓B1, compositor resolution ✓B2, storage keys ✓T1, migration ✓T1, Logo component ✓T3, index.html/manifest build-time ✓T2, README rename section ✓T5, QA grep + rename test ✓T4/T5, export filenames ✓B3).
- **Step scan:** each step = one action with a checkable result; only pinned algorithms appear as code (plugin skeleton, interfaces, test list).
- **Type consistency:** `storageKey`, `resolveBrandTokens`, `BRAND_TOKEN`, `migrateStorageKeys(previousPrefix, storage?)` used identically in Tasks 1, 2, 3 and Part B.
- **Review Focus:** each of the 5 failure modes has a pinning test or contract (listed inline).
- **Proportion:** plan length ≈ spec length; no transcribed implementations.
