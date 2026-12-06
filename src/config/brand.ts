/**
 * Brand single source of truth — the only file allowed to hold the literal brand name.
 * Erasable-only TS syntax so `node --test` runs it directly (Node 24 type stripping).
 */
export const BRAND = {
  name: 'Boothly',
  tagline: 'Snap, style, and strip it your way.',
  shortName: 'Boothly',
  domain: 'boothly.app', // placeholder
  storagePrefix: 'boothly',
  previousStoragePrefixes: [] as string[], // old prefixes migrated at boot after a rename
  exportFilePrefix: 'boothly',
  privacyNote: 'Photos never leave your device.',
  themeColor: '#FFF4F7', // matches --color-page (light) for browser chrome + manifest
} as const

export const storageKey = (key: string): string => `${BRAND.storagePrefix}:${key}`

export const BRAND_TOKEN = '{{brand}}'

export const resolveBrandTokens = (text: string): string =>
  text.split(BRAND_TOKEN).join(BRAND.name)

/**
 * Copies every `${previousPrefix}:*` localStorage entry onto the current storage prefix.
 * Newer data wins: an existing current-prefix key is never overwritten, its stale twin is
 * simply dropped. Idempotent — a second run finds nothing left to move.
 */
export function migrateStorageKeys(
  previousPrefix: string,
  storage: Storage = globalThis.localStorage,
): void {
  if (previousPrefix === BRAND.storagePrefix) return // never self-migrate
  const oldPrefix = `${previousPrefix}:`
  // Back-to-front so removing an entry can't shift the indices still to visit.
  for (let i = storage.length - 1; i >= 0; i -= 1) {
    const oldKey = storage.key(i)
    if (oldKey === null || !oldKey.startsWith(oldPrefix)) continue
    const rest = oldKey.slice(oldPrefix.length)
    if (rest === '') continue
    const value = storage.getItem(oldKey)
    if (value !== null && storage.getItem(storageKey(rest)) === null) {
      storage.setItem(storageKey(rest), value)
    }
    storage.removeItem(oldKey)
  }
}
