import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { LAYOUT_PRESETS, suggestedPhotoCount, syncSlots } from './layouts.ts'
import type { DesignElement, LayoutType, StripDesign } from '../types/design.ts'

const baseDesign = (): StripDesign => ({
  canvasWidth: 600,
  canvasHeight: 1800,
  background: { type: 'solid', color: '#ffffff' },
  frame: { style: 'none', color: '#111827', width: 0, cornerRadius: 0 },
  elements: [],
  footerText: '{{brand}}',
  dateStamp: false,
})

const photoSlots = (design: StripDesign): DesignElement[] =>
  design.elements.filter((element) => element.type === 'photoSlot')

const textElement: DesignElement = {
  id: 'text-1',
  type: 'text',
  x: 24,
  y: 1700,
  width: 240,
  height: 40,
  rotation: 0,
  zIndex: 5,
  locked: false,
  props: {
    text: 'Hello',
    font: 'Inter',
    size: 24,
    color: '#111827',
    weight: 600,
    align: 'center',
    letterSpacing: 0,
    outline: null,
    shadow: null,
  },
}

test('suggestedPhotoCount maps every layout preset', () => {
  const counts = Object.fromEntries(
    (Object.keys(LAYOUT_PRESETS) as LayoutType[]).map((type) => [
      type,
      suggestedPhotoCount(LAYOUT_PRESETS[type]),
    ]),
  )

  deepEqual(counts, {
    vertical: 4,
    horizontal: 4,
    'grid-2x2': 4,
    'grid-2x3': 6,
    polaroid: 1,
    custom: 4,
  })
})

test('suggestedPhotoCount clamps a large custom grid', () => {
  equal(suggestedPhotoCount({ ...LAYOUT_PRESETS.custom, columns: 3, rows: 4 }), 8)
})

test('syncSlots yields exactly the requested number of photo slots', () => {
  equal(photoSlots(syncSlots(baseDesign(), LAYOUT_PRESETS.polaroid, 1)).length, 1)
  equal(photoSlots(syncSlots(baseDesign(), LAYOUT_PRESETS.vertical, 4)).length, 4)
  equal(photoSlots(syncSlots(baseDesign(), LAYOUT_PRESETS['grid-2x3'], 8)).length, 8)
})

test('syncSlots clamps counts outside 1–8', () => {
  equal(photoSlots(syncSlots(baseDesign(), LAYOUT_PRESETS.vertical, 9)).length, 8)
  equal(photoSlots(syncSlots(baseDesign(), LAYOUT_PRESETS.vertical, 0)).length, 1)
})

test('syncSlots preserves non-photoSlot elements', () => {
  const design: StripDesign = { ...baseDesign(), elements: [textElement] }

  const synced = syncSlots(design, LAYOUT_PRESETS.vertical, 4)

  deepEqual(
    synced.elements.filter((element) => element.id === 'text-1'),
    [textElement],
  )
  equal(photoSlots(synced).length, 4)
})

test('syncSlots lays slots out in row-major reading order', () => {
  const synced = syncSlots(baseDesign(), LAYOUT_PRESETS['grid-2x3'], 6)
  const readingOrder = [...synced.elements].sort((a, b) => a.y - b.y || a.x - b.x)

  deepEqual(
    readingOrder.map((element) => element.id),
    ['slot-0', 'slot-1', 'slot-2', 'slot-3', 'slot-4', 'slot-5'],
  )
})

test('syncSlots fits every slot inside the canvas', () => {
  const synced = syncSlots(baseDesign(), LAYOUT_PRESETS.vertical, 4)

  ok(
    photoSlots(synced).every(
      (slot) =>
        slot.x >= 0 && slot.y >= 0 &&
        slot.x + slot.width <= 600 && slot.y + slot.height <= 1800,
    ),
  )
})
