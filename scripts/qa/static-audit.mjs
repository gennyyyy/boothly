/**
 * Post-build QA audit (Phase 5): the checks the unit suite cannot make.
 *
 * Verifies the *shipped artifact* carries the brand contract (title/meta/manifest,
 * privacy note, no unresolved token in the HTML), that `src/` has no leftover debug
 * logging or TODO markers, and that no dependency outside the approved set slipped in.
 *
 * Run after `npm run build`:  node scripts/qa/static-audit.mjs
 */
import { existsSync, readFileSync, readdirSync } from "node:fs"
import { join, relative, sep } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("../..", import.meta.url))
const failures = []
let checks = 0
const check = (ok, message) => {
  checks += 1
  if (!ok) failures.push(message)
}
const read = (path) => readFileSync(join(ROOT, path), "utf8")
const { BRAND } = await import(new URL("../../src/config/brand.ts", import.meta.url))

// 1. Built artifact
const distIndex = join(ROOT, "dist", "index.html")
check(existsSync(distIndex), "dist/index.html missing — run `npm run build` first")
if (existsSync(distIndex)) {
  const html = read("dist/index.html")
  for (const needle of [
    "<title>",
    'name="description"',
    'property="og:title"',
    'property="og:description"',
    'name="theme-color"',
    "manifest.webmanifest",
  ]) {
    check(html.includes(needle), `dist/index.html is missing ${needle}`)
  }
  check(!html.includes("{{brand}}"), "dist/index.html contains an unresolved {{brand}} token")
  check(html.includes(`<title>${BRAND.name}</title>`), "dist title does not carry BRAND.name")
}

const manifestPath = join(ROOT, "dist", "manifest.webmanifest")
check(existsSync(manifestPath), "dist/manifest.webmanifest missing")
if (existsSync(manifestPath)) {
  const manifest = JSON.parse(read("dist/manifest.webmanifest"))
  check(manifest.name === BRAND.name, "manifest name does not match BRAND.name")
  check(manifest.short_name === BRAND.shortName, "manifest short_name does not match BRAND.shortName")
  check(manifest.theme_color === BRAND.themeColor, "manifest theme_color does not match BRAND.themeColor")
  check(manifest.start_url === "/", "manifest start_url must be / for HashRouter")
}

const assetsDir = join(ROOT, "dist", "assets")
if (existsSync(assetsDir)) {
  const bundles = readdirSync(assetsDir).filter((name) => name.endsWith(".js"))
  check(bundles.length > 0, "dist/assets has no JS bundle")
  const bundle = bundles.map((name) => read(join("dist", "assets", name))).join("\n")
  check(bundle.includes(BRAND.privacyNote), "privacy note string is missing from the built JS bundle")
} else {
  check(false, "dist/assets missing")
}

// 2. Source hygiene
const walk = (dir) => {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(full))
    else if (/\.(ts|tsx)$/.test(entry.name)) files.push(full)
  }
  return files
}
const sourceFiles = walk(join(ROOT, "src"))
const offenders = (pattern, allowed = () => false) =>
  sourceFiles
    .filter((file) => {
      const rel = relative(ROOT, file).split(sep).join("/")
      return !allowed(rel) && pattern.test(readFileSync(file, "utf8"))
    })
    .map((file) => relative(ROOT, file).split(sep).join("/"))

const debugLogs = offenders(/console\.(log|debug|info|warn)\(/)
check(debugLogs.length === 0, `debug logging left in: ${debugLogs.join(", ")}`)
const markers = offenders(/\b(TODO|FIXME)\b/)
check(markers.length === 0, `TODO/FIXME markers left in: ${markers.join(", ")}`)
const brandLeaks = offenders(new RegExp(BRAND.name, "i"), (rel) => rel === "src/config/brand.ts")
check(brandLeaks.length === 0, `literal brand name outside src/config/brand.ts: ${brandLeaks.join(", ")}`)

// 3. Approved dependencies only
const pkg = JSON.parse(read("package.json"))
const ALLOWED_DEPS = ["react", "react-dom", "react-router-dom", "zustand"]
const ALLOWED_DEV_DEPS = [
  "@tailwindcss/vite",
  "@types/node",
  "@types/react",
  "@types/react-dom",
  "@vitejs/plugin-react",
  "oxlint",
  "tailwindcss",
  "typescript",
  "vite",
]
const unexpected = [
  ...Object.keys(pkg.dependencies ?? {}).filter((name) => !ALLOWED_DEPS.includes(name)),
  ...Object.keys(pkg.devDependencies ?? {}).filter((name) => !ALLOWED_DEV_DEPS.includes(name)),
]
check(unexpected.length === 0, `unexpected dependencies: ${unexpected.join(", ")}`)

if (failures.length > 0) {
  console.error(`static audit: ${failures.length} failure(s)`)
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(`static audit: OK (${checks} checks)`)
