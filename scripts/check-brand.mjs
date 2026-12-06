/**
 * Fails when the literal brand name appears anywhere outside src/config/brand.ts.
 * # ponytail: plain substring match — a future brand name that is a substring of a
 * common word ("Art", "Go", ...) will false-positive; switch to a word-boundary
 * regex when that happens.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { BRAND } from '../src/config/brand.ts'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', 'docs'])
const SKIP_FILES = new Set([
  'package.json',
  'package-lock.json',
  'README.md',
  'src/config/brand.ts',
])
const NEEDLE = BRAND.name.toLowerCase()
const offenders = []

function scan(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) scan(full)
      continue
    }
    if (!entry.isFile()) continue
    const rel = relative(ROOT, full).split(sep).join('/')
    if (SKIP_FILES.has(rel)) continue
    const text = readFileSync(full, 'utf8')
    if (text.includes('\u0000')) continue // binary file
    text.split('\n').forEach((line, i) => {
      if (line.toLowerCase().includes(NEEDLE)) {
        offenders.push(`${rel}:${i + 1}: ${line.trim()}`)
      }
    })
  }
}

scan(ROOT)

if (offenders.length > 0) {
  console.error(`brand check: literal "${BRAND.name}" must live only in src/config/brand.ts:`)
  for (const offender of offenders) console.error(`  ${offender}`)
  process.exit(1)
}
console.log('brand check: OK')