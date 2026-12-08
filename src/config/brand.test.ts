import { test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'
import {
  BRAND,
  BRAND_TOKEN,
  migrateStorageKeys,
  resolveBrandTokens,
  storageKey,
} from './brand.ts'

/** Map-backed Storage stand-in — only the Storage surface is implemented. */
function fakeStorage(entries: Record<string, string> = {}): Storage {
  const map = new Map(Object.entries(entries))
  return {
    get length() {
      return map.size
    },
    clear: () => map.clear(),
    getItem: (key: string) => map.get(key) ?? null,
    key: (index: number) => [...map.keys()][index] ?? null,
    removeItem: (key: string) => {
      map.delete(key)
    },
    setItem: (key: string, value: string) => {
      map.set(key, value)
    },
  } as unknown as Storage
}

test('storageKey joins the configured prefix and the key with a colon', () => {
  equal(storageKey('templates'), `${BRAND.storagePrefix}:templates`)
})

test('resolveBrandTokens replaces a single token', () => {
  equal(resolveBrandTokens(`${BRAND_TOKEN} strip`), `${BRAND.name} strip`)
})

test('resolveBrandTokens replaces every occurrence', () => {
  equal(
    resolveBrandTokens(`a ${BRAND_TOKEN} b ${BRAND_TOKEN}`),
    `a ${BRAND.name} b ${BRAND.name}`,
  )
})

test('resolveBrandTokens leaves text without tokens unchanged', () => {
  equal(resolveBrandTokens('plain text'), 'plain text')
})

test('migrateStorageKeys copies old values to the current prefix and removes the old key', () => {
  const storage = fakeStorage({ 'oldbrand:templates': '[1]' })

  migrateStorageKeys('oldbrand', storage)

  equal(storage.getItem(`${BRAND.storagePrefix}:templates`), '[1]')
  equal(storage.getItem('oldbrand:templates'), null)
  equal(storage.length, 1)
})

test('migrateStorageKeys keeps newer data when the current key already exists', () => {
  const storage = fakeStorage({
    'oldbrand:templates': 'old',
    [`${BRAND.storagePrefix}:templates`]: 'new',
  })

  migrateStorageKeys('oldbrand', storage)

  equal(storage.getItem(`${BRAND.storagePrefix}:templates`), 'new')
  equal(storage.getItem('oldbrand:templates'), null)
  equal(storage.length, 1)
})

test('migrateStorageKeys is a no-op when previousPrefix equals the current prefix', () => {
  const storage = fakeStorage({ [`${BRAND.storagePrefix}:templates`]: 'v' })

  migrateStorageKeys(BRAND.storagePrefix, storage)

  equal(storage.getItem(`${BRAND.storagePrefix}:templates`), 'v')
  equal(storage.length, 1)
})

test('migrateStorageKeys leaves unrelated keys untouched and is idempotent', () => {
  const storage = fakeStorage({ 'unrelated:key': 'keep', 'oldbrand:templates': '[1]' })

  migrateStorageKeys('oldbrand', storage)
  migrateStorageKeys('oldbrand', storage)

  deepEqual(
    {
      unrelated: storage.getItem('unrelated:key'),
      migrated: storage.getItem(`${BRAND.storagePrefix}:templates`),
      stale: storage.getItem('oldbrand:templates'),
    },
    { unrelated: 'keep', migrated: '[1]', stale: null },
  )
  equal(storage.length, 2)
})

test('the pre-rename prefix is registered and migrates old keys to the current prefix', () => {
  equal(BRAND.previousStoragePrefixes.includes('boothly'), true)

  const storage = fakeStorage({ 'boothly:templates': '[1]' })
  for (const prev of BRAND.previousStoragePrefixes) migrateStorageKeys(prev, storage)

  equal(storage.getItem(`${BRAND.storagePrefix}:templates`), '[1]')
  equal(storage.getItem('boothly:templates'), null)
})
