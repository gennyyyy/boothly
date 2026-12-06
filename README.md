# Boothly

A privacy-first photo booth — snap, style, and strip it your way. Photos never leave your device.

## Scripts

| Script | Under the hood | What it does |
| --- | --- | --- |
| `npm run dev` | `vite` | Start the dev server with hot reload. |
| `npm run build` | `tsc -b && vite build` | Type-check, then build the production bundle into `dist/`. |
| `npm test` | `node --test` | Run the unit tests for the brand config, storage keys, token resolver, and migration. |
| `npm run check:brand` | `node scripts/check-brand.mjs` | Fail if the literal brand name leaked anywhere outside `src/config/brand.ts`. |
| `npm run lint` | `oxlint` | Lint the project. |
| `npm run preview` | `vite preview` | Serve the built `dist/` folder locally. |

## How to rename

1. Edit `src/config/brand.ts` — `name`, `shortName`, `storagePrefix`, `exportFilePrefix`, `domain`, `tagline`, `themeColor`.
2. Add the OLD `storagePrefix` to `previousStoragePrefixes` so saved templates migrate at the next boot (see `migrateStorageKeys`).
3. Optionally replace `public/favicon.svg` and the `<Logo />` icon — SVG only, no text baked in.
4. Update this README's title and `package.json` `"name"` by hand (they cannot import BRAND).
5. Run `npm run check:brand`, `npm test`, `npm run build`.