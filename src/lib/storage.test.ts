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
  // Own copy: tests below mutate layout fields, and the presets object is shared.
  layout: structuredClone(LAYOUT_PRESETS['grid-2x3']),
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

/** Old-shape template JSON plus arbitrary metadata, as a stranger's import would look. */
const withMetadata = (metadata: Record<string, unknown>): Record<string, unknown> => ({
  ...(JSON.parse(JSON.stringify(validTemplate())) as Record<string, unknown>),
  ...metadata,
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

test('legacy settings with a photoCount field still load without it', () => {
  const legacy = { ...settings(), photoCount: 6 }
  const storage = fakeStorage({ [storageKey('settings')]: JSON.stringify(legacy) })

  const loaded = loadSettings(storage)
  ok(loaded.ok)
  deepEqual(loaded.value, settings())
  equal(loaded.value !== null && Object.hasOwn(loaded.value, 'photoCount'), false)
})

test('templates round-trip through storage', () => {
  const storage = fakeStorage()
  const templates = [validTemplate()]

  deepEqual(saveTemplates(templates, storage), { ok: true, value: undefined })

  const loaded = loadTemplates(storage)
  ok(loaded.ok)
  deepEqual(loaded.value, templates)
})

test('footer position round-trips through storage', () => {
  const storage = fakeStorage()
  const template = validTemplate()
  template.design.footerPosition = { x: 300, y: 1500 }

  deepEqual(saveTemplates([template], storage), { ok: true, value: undefined })

  const loaded = loadTemplates(storage)
  ok(loaded.ok)
  deepEqual(loaded.value, [template])
})

test('validateTemplate rejects an invalid footer position', () => {
  const withFooterPosition = (footerPosition: unknown): Record<string, unknown> => {
    const payload = JSON.parse(JSON.stringify(validTemplate())) as Record<string, unknown>
    ;(payload.design as Record<string, unknown>).footerPosition = footerPosition
    return payload
  }

  for (const bad of [
    null,
    'bottom',
    { x: 10 },
    { x: -1, y: 10 },
    { x: 10, y: 4001 },
    { x: '10', y: 10 },
    { x: Number.POSITIVE_INFINITY, y: 10 },
  ]) {
    equal(validateTemplate(withFooterPosition(bad)).ok, false, JSON.stringify(bad))
  }

  ok(validateTemplate(withFooterPosition({ x: 0, y: 4000 })).ok)
})

test('a template without a footer position validates without adding one', () => {
  const result = validateTemplate(validTemplate())

  ok(result.ok)
  equal(Object.hasOwn(result.value.design, 'footerPosition'), false)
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

test('validateTemplate rejects oversized canvases and grids', () => {
  const oversizedCanvas = validTemplate()
  oversizedCanvas.design.canvasWidth = 1e9
  equal(validateTemplate(oversizedCanvas).ok, false)

  const fractionalCanvas = validTemplate()
  fractionalCanvas.design.canvasHeight = 1800.5
  equal(validateTemplate(fractionalCanvas).ok, false)

  const hugeGrid = validTemplate()
  hugeGrid.layout.columns = 1e6
  equal(validateTemplate(hugeGrid).ok, false)

  const fractionalRows = validTemplate()
  fractionalRows.layout.rows = 3.5
  equal(validateTemplate(fractionalRows).ok, false)

  const hugeGap = validTemplate()
  hugeGap.layout.gap = 5000
  equal(validateTemplate(hugeGap).ok, false)
})

test('validateTemplate rejects duplicate element ids', () => {
  const duplicate = validTemplate()
  duplicate.design.elements[1].id = duplicate.design.elements[0].id

  equal(validateTemplate(duplicate).ok, false)
})

test('validateTemplate rejects non-finite and out-of-range element geometry', () => {
  const infiniteX = validTemplate()
  infiniteX.design.elements[0].x = Number.POSITIVE_INFINITY
  equal(validateTemplate(infiniteX).ok, false)

  const nanWidth = validTemplate()
  nanWidth.design.elements[0].width = Number.NaN
  equal(validateTemplate(nanWidth).ok, false)

  const badRotation = validTemplate()
  badRotation.design.elements[0].rotation = 400
  equal(validateTemplate(badRotation).ok, false)

  const fractionalZ = validTemplate()
  fractionalZ.design.elements[0].zIndex = 1.5
  equal(validateTemplate(fractionalZ).ok, false)

  const emptyId = validTemplate()
  emptyId.design.elements[0].id = ''
  equal(validateTemplate(emptyId).ok, false)
})

test('validateTemplate accepts a starter-like template', () => {
  const design = syncSlots(
    {
      canvasWidth: 600,
      canvasHeight: 1800,
      background: { type: 'pattern', pattern: 'dots', fg: '#fbcfe8', bg: '#fff1f6', size: 28 },
      frame: { style: 'film', color: '#292524', width: 46, cornerRadius: 0 },
      elements: [
        {
          id: 'title',
          type: 'text',
          x: 56,
          y: 40,
          width: 488,
          height: 48,
          rotation: 0,
          zIndex: 100,
          locked: false,
          props: {
            text: 'MEMORIES',
            font: 'Bebas Neue',
            size: 34,
            color: '#111827',
            weight: 600,
            align: 'center',
            letterSpacing: 8,
            outline: null,
            shadow: null,
          },
        },
      ],
      footerText: '{{brand}}',
      dateStamp: true,
    },
    LAYOUT_PRESETS.vertical,
    4,
  )

  const result = validateTemplate({
    id: 'starter-like',
    name: 'Starter-like',
    layout: LAYOUT_PRESETS.vertical,
    design,
    thumbnail: null,
    createdAt: '2026-12-07T12:00:00.000Z',
  })

  ok(result.ok)
})

test('templates without metadata still validate', () => {
  const result = validateTemplate(validTemplate())

  ok(result.ok)
  deepEqual(result.value, validTemplate())
  for (const key of ['tags', 'recommendedFilter', 'pack', 'season']) {
    equal(Object.hasOwn(result.value, key), false)
  }
})

test('template metadata round-trips through storage', () => {
  const storage = fakeStorage()
  const template: Template = {
    ...validTemplate(),
    tags: ['occasion:wedding', 'trend:minimal', 'format:strip-2x6', 'palette:clean'],
    recommendedFilter: 'bw',
    pack: { id: 'classics', name: 'Classics', order: 0 },
    season: { from: '06-01', to: '08-31' },
  }

  deepEqual(saveTemplates([template], storage), { ok: true, value: undefined })

  const loaded = loadTemplates(storage)
  ok(loaded.ok)
  deepEqual(loaded.value, [template])
})

test('metadata accepts null filter and boundary values', () => {
  const result = validateTemplate(
    withMetadata({
      tags: ['occasion:wedding', 'trend:minimal', 'format:strip-2x6', 'palette:clean', 'audience:friends', 'trend:analog'],
      recommendedFilter: null,
      pack: { id: 'classics', name: 'Classics', order: 0 },
      season: { from: '06-01', to: '06-01' },
    }),
  )

  ok(result.ok)
})

test('malformed metadata is rejected', () => {
  const malformed: Record<string, unknown>[] = [
    { tags: ['occasion:wedding', 'trend:minimal', 'format:strip-2x6', 'palette:clean', 'audience:friends', 'trend:analog', 'trend:kawaii'] },
    { tags: [] },
    { tags: ['wedding'] },
    { tags: ['occasion:we:dding'] },
    { tags: ['occasion:anniversary-party'] }, // 25 chars
    { recommendedFilter: 'sepia42' },
    { pack: { id: 'classics', name: 'Classics' } },
    { pack: { id: 'classics', name: 'Classics', order: -1 } },
    { pack: { id: '', name: 'Classics', order: 0 } },
    { season: { from: '01-01', to: '13-45' } },
    { season: { from: '06-01', to: '05-31' } },
  ]

  for (const metadata of malformed) {
    equal(validateTemplate(withMetadata(metadata)).ok, false, JSON.stringify(metadata))
  }
})
