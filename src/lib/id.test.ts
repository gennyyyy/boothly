import { test } from 'node:test'
import { deepEqual, equal, match, notEqual, ok, throws } from 'node:assert/strict'
import { fallbackId, newId } from './id.ts'

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/

test('newId returns a UUID v4', () => {
  match(newId(), UUID_V4)
})

test('newId is unique across 1000 calls', () => {
  const ids = new Set(Array.from({ length: 1000 }, () => newId()))

  equal(ids.size, 1000)
})

test('fallbackId builds a UUID v4 from deterministic bytes', () => {
  const id = fallbackId(new Uint8Array(16))

  match(id, UUID_V4)
  equal(id, '00000000-0000-4000-8000-000000000000')
})

test('fallbackId sets the version and variant bits', () => {
  const id = fallbackId(new Uint8Array(16).fill(0xff))

  match(id, UUID_V4)
  equal(id[14], '4')
  ok('89ab'.includes(id[19]))
})

test('fallbackId is pure and distinct per input', () => {
  const bytes = new Uint8Array(16).fill(0xab)
  const snapshot = Uint8Array.from(bytes)

  const first = fallbackId(bytes)

  deepEqual(bytes, snapshot)
  equal(fallbackId(bytes), first)
  notEqual(first, fallbackId(new Uint8Array(16).fill(0xcd)))
})

test('fallbackId rejects short input', () => {
  throws(() => fallbackId(new Uint8Array(8)), /at least 16 bytes/)
})
