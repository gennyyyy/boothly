import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { storageKey } from '../config/brand.ts'
import { LAYOUT_PRESETS, syncSlots } from './layouts.ts'
import {
  loadSettings,
  loadTemplates,
  saveSettings,
  saveTemplates,
  validateTemplate,
} from './storage.ts'
import type { BoothSettings, Template } from '../types/design.ts'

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

function throwingStorage(): Storage {
  const boom = (): never => {
    throw new Error('QuotaExceededError')
  }
  return {
    get length(): number {
      return 0
    },
    clear: boom,
    getItem: boom,
    key: boom,
    removeItem: boom,
    setItem: boom,
  } as unknown as Storage
}

const settings = (): BoothSettings => ({
  photoCount: 6,
  countdownSeconds: 5,
  intervalSeconds: 1,
  mirrorPreview: false,
  filter: 'sepia',
  autoAdvance: false,
  soundEnabled: false,
  theme: 'dark',
})

const validTemplate = (): Template => ({
  id: 'tpl-1',
  name: 'Test template',
  layout: LAYOUT_PRESETS['grid-2x3'],
  design: syncSlots(
    {
      canvasWidth: 600,
      canvasHeight: 1800,
      background: { type: 'gradient', angle: 45, stops: [{ offset: 0, color: '#fff' }, { offset: 1, color: '#000' }] },
      frame: { style: 'solid', color: '#111827', width: 4, cornerRadius: 8 },
      elements: [],
      footerText: '{{brand}}',
      dateStamp: true,
    },
    LAYOUT_PRESETS['grid-2x3'],
    6,
  ),
  thumbnail: null,
  createdAt: '2026-12-07T00:00:00.000Z',
})

test('settings round-trip through storage', () => {
  const storage = fakeStorage()

  deepEqual(saveSettings(settings(), storage), { ok: true, value: undefined })

  const loaded = loadSettings(storage)
  ok(loaded.ok)
  deepEqual(loaded.value, settings())
})

test('loading settings with nothing stored reports absence, not failure', () => {
  deepEqual(loadSettings(fakeStorage()), { ok: true, value: null })
})

test('templates round-trip through storage', () => {
  const storage = fakeStorage()
  const templates = [validTemplate()]

  deepEqual(saveTemplates(templates, storage), { ok: true, value: undefined })

  const loaded = loadTemplates(storage)
  ok(loaded.ok)
  deepEqual(loaded.value, templates)
})

test('storage failures surface as { ok: false } instead of throwing', () => {
  const storage = throwingStorage()

  equal(saveSettings(settings(), storage).ok, false)
  equal(loadSettings(storage).ok, false)
  equal(saveTemplates([], storage).ok, false)
  equal(loadTemplates(storage).ok, false)
})

test('loadTemplates rejects a corrupt payload', () => {
  equal(loadTemplates(fakeStorage({ [storageKey('templates')]: 'not json' })).ok, false)
  equal(loadTemplates(fakeStorage({ [storageKey('templates')]: '[{"id":"x"}]' })).ok, false)
})

test('validateTemplate accepts a well-formed template', () => {
  const result = validateTemplate(validTemplate())

  ok(result.ok)
  deepEqual(result.value, validTemplate())
})

test('validateTemplate rejects null and missing fields', () => {
  equal(validateTemplate(null).ok, false)

  const missingName = JSON.parse(JSON.stringify(validTemplate())) as Record<string, unknown>
  delete missingName.name
  equal(validateTemplate(missingName).ok, false)

  const missingDesign = JSON.parse(JSON.stringify(validTemplate())) as Record<string, unknown>
  delete missingDesign.design
  equal(validateTemplate(missingDesign).ok, false)
})

test('validateTemplate rejects unknown element types and bad ranges', () => {
  const badElement = JSON.parse(JSON.stringify(validTemplate())) as Template & {
    design: { elements: { type: string }[] }
  }
  badElement.design.elements[0].type = 'video'
  equal(validateTemplate(badElement).ok, false)

  const badCanvas = JSON.parse(JSON.stringify(validTemplate())) as Template & {
    design: { canvasWidth: number }
  }
  badCanvas.design.canvasWidth = 0
  equal(validateTemplate(badCanvas).ok, false)

  const badLayout = JSON.parse(JSON.stringify(validTemplate())) as Template & {
    layout: { slotBorder: { style: string } }
  }
  badLayout.layout.slotBorder.style = 'dotted'
  equal(validateTemplate(badLayout).ok, false)
})
