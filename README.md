# Lovelle

A privacy-first photo booth — snap, style, and strip it your way. Photos never leave your device.

## Setup

```bash
npm install
npm run dev
```

Node 24+ is required for `npm test` (the tests run TypeScript directly through Node's
type stripping). No API keys, no backend. Photos and templates never leave your device;
the only runtime network request is the Google Fonts stylesheet used for typography.

> **Note:** if you need a fully offline build, self-host the fonts from `src/lib/fonts.ts`
> instead of the stylesheet link in `index.html`.

## Scripts

| Script | Under the hood | What it does |
| --- | --- | --- |
| `npm run dev` | `vite` | Start the dev server with hot reload. |
| `npm run build` | `tsc -b && vite build` | Type-check, then build the production bundle into `dist/`. |
| `npm test` | `node --test` | Run the `node:test` unit tests for the pure logic modules (layouts, compositor helpers, filters, export, storage, store, theme, templates). |
| `npm run check:brand` | `node scripts/check-brand.mjs` | Fail if the literal brand name leaked anywhere outside `src/config/brand.ts`. |
| `npm run lint` | `oxlint` | Lint the project. |
| `npm run preview` | `vite preview` | Serve the built `dist/` folder locally. |

## Architecture

```
src/
├── config/brand.ts        brand contract: name, tagline, privacy note, storage/export prefixes
├── types/design.ts        the single shared type file (settings, layout, design, template, photo)
├── store/boothStore.ts    Zustand store: the only writer of shared state
├── lib/                   pure logic
│   ├── layouts.ts         layout presets, suggestedPhotoCount(), syncSlots()
│   ├── compositor.ts      render(design, layout, photos) — the one drawing path
│   ├── filters.ts         FILTER_CSS + applyFilter() with a Safari pixel fallback
│   ├── geometry.ts        cover/contain math shared by the compositor
│   ├── export.ts          PNG/JPEG download + 4×6 print sheet
│   ├── storage.ts         try/catch localStorage behind storageKey(), template validation
│   ├── imageCache.ts      design-image preloading
│   ├── theme.ts           resolveTheme() for light/dark/system
│   └── fonts.ts           the Google Fonts list offered in the editor
├── features/
│   ├── camera/            useCamera, capture sequence, settings panel, uploads
│   ├── booth/             the capture → review step screens
│   ├── designer/          editor canvas, toolbox, properties, layers, template library
│   └── result/            preview, download panel
├── components/            shell pieces: Logo, Stepper, ThemeToggle, StorageBanner, ErrorBoundary
├── pages/                 one component per route
├── templates/             six starter templates
└── App.tsx                HashRouter shell, theme application, skip link, error boundary
```

**Single-renderer flow.** `render()` in `lib/compositor.ts` draws every strip in the app: the
review preview, the result preview, template thumbnails, the editor canvas, and both downloads.
Preview and export therefore share geometry; exporting only changes the scale factor. No React
component draws pixels of its own.

**State and persistence.** The store owns settings, captured photos, the current layout and
design, undo history, and saved templates. Captured photos are session-only `ImageBitmap`s and
are never serialized. Settings and templates persist through `lib/storage.ts`, which returns
`Result` values instead of throwing: a failed write lands in `storageError`, the shell shows a
dismissible banner, and the in-memory session keeps working. Every key is namespaced by
`storageKey()`.

**Theming.** Light, dark, and system are driven by `settings.theme`. `App` resolves it (following
`prefers-color-scheme` while the preference is `system`) and toggles the `dark` class plus
`color-scheme` on `<html>` before paint. `src/index.css` holds the semantic palette tokens; a
small unlayered bridge repaints the few feature modules that still use Tailwind's literal light
classes, so both themes stay consistent without duplicating markup.

**Branding contracts.** `config/brand.ts` is the only file that may contain the literal brand
name. UI copy reads `BRAND.*`, the compositor resolves the `{{brand}}` token in template footers
and text elements before drawing, and `npm run check:brand` fails any leak.

**Flow.** HashRouter routes: `/` (hero + template library), `/booth` (capture →
review), `/result` (guarded by captured photos), `/designer` (the five-step guided
designer), `/designer/advanced` (the full canvas editor), and `/designer/:templateId`
(that editor for a saved or starter template) — the designer needs the full viewport, so
the shell widens for it.

**How the phases map.** P0 foundation (types, store, storage, router) · P1 camera capture,
compositor/layouts, design maker basics · P2 templates and persistence · P3 export and result
page · P4 shell, theming, accessibility, responsive polish · P5 QA.

## Accessibility

- One `h1` per route, headings in order, real landmarks (`header`, `nav`, `main`, `footer`).
- A skip link leads to `<main>`; focus moves to `main` on route changes.
- Keyboard reachable throughout; a single global `:focus-visible` indicator.
- Icon-only controls (theme toggle, banner dismiss) carry text alternatives.
- `prefers-reduced-motion` removes transitions/animations; the countdown can still be read and
  the camera flash still fires, just without motion.

## How to rename

1. Edit `src/config/brand.ts` — `name`, `shortName`, `storagePrefix`, `exportFilePrefix`, `domain`, `tagline`, `themeColor`.
2. Add the OLD `storagePrefix` to `previousStoragePrefixes` so saved templates migrate at the next boot (see `migrateStorageKeys`).
3. Optionally replace `public/favicon.svg` and the `<Logo />` icon — SVG only, no text baked in.
4. Update this README's title and `package.json` `"name"` by hand (they cannot import BRAND).
5. Run `npm run check:brand`, `npm test`, `npm run build`.
