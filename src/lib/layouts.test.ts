import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import {
  LAYOUT_PRESETS,
  POLAROID_CAPTION_SPACE,
  photoSlotAspect,
  photoSlotCount,
  slotRect,
  slotRects,
  suggestedPhotoCount,
  syncSlots,
} from './layouts.ts'
import { footerMetrics } from './geometry.ts'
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

test('strip presets keep a trim-safe padding (>= 3 mm at 300 dpi)', () => {
  ok(LAYOUT_PRESETS.vertical.padding >= 36, 'vertical padding')
  ok(LAYOUT_PRESETS.horizontal.padding >= 36, 'horizontal padding')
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

test('syncSlots gives slots deterministic ids and ascending zIndex', () => {
  const synced = syncSlots(baseDesign(), LAYOUT_PRESETS['grid-2x2'], 4)
  const slots = photoSlots(synced)

  deepEqual(slots.map((slot) => slot.id), ['slot-0', 'slot-1', 'slot-2', 'slot-3'])
  deepEqual(slots.map((slot) => slot.zIndex), [0, 1, 2, 3])
  ok(slots.every((slot) => slot.rotation === 0 && slot.locked === false))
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

test('slotRect is row-major grid math', () => {
  deepEqual(slotRect(3, 2, 100, 80, 10, 20, 30), {
    x: 130, // 20 + 1 * (100 + 10)
    y: 120, // 30 + 1 * (80 + 10)
    width: 100,
    height: 80,
  })
})

test('slotRects gives vertical slots the full available width', () => {
  const rects = slotRects(baseDesign(), LAYOUT_PRESETS.vertical, 4)

  equal(rects.length, 4)
  ok(rects.every((rect) => rect.x === 36 && rect.width === 528))
  ok(rects[1].y > rects[0].y, 'reading order is top to bottom')
  ok(rects[3].y + rects[3].height > 1650, 'the column fills most of the canvas')
})

test('slotRects centers horizontal slots on one row', () => {
  const rects = slotRects(baseDesign(), LAYOUT_PRESETS.horizontal, 4)

  equal(new Set(rects.map((rect) => rect.y)).size, 1)
  equal(rects[0].x, 36)
  equal(rects[3].x + rects[3].width, 564)
  ok(rects.every((rect, index) => index === 0 || rect.x > rects[index - 1].x))
})

test('slotRects grows rows to fit 8 photos in a 2x3 layout', () => {
  const rects = slotRects(baseDesign(), LAYOUT_PRESETS['grid-2x3'], 8)

  equal(rects.length, 8)
  equal(new Set(rects.map((rect) => rect.y)).size, 4)
  ok(rects.every((rect) => rect.y >= 0 && rect.y + rect.height <= 1800))
})

test('slotRects keeps the polaroid caption band free', () => {
  const rects = slotRects(baseDesign(), LAYOUT_PRESETS.polaroid, 1)

  equal(rects.length, 1)
  equal(rects[0].width, 552)
  ok(rects[0].y + rects[0].height <= 1800 - POLAROID_CAPTION_SPACE)
})

test('slotRects reserves the footer band so text never covers a slot', () => {
  const design: StripDesign = { ...baseDesign(), dateStamp: true }
  const clearance = footerMetrics(600, 1800, LAYOUT_PRESETS.vertical.padding, true, true).clearance
  const rects = slotRects(design, LAYOUT_PRESETS.vertical, 4)

  ok(rects.every((rect) => rect.y + rect.height <= 1800 - clearance + 1))
})

test('slotRects frees the footer band when the footer is positioned', () => {
  const anchored = slotRects(baseDesign(), LAYOUT_PRESETS.vertical, 4)
  const positioned = slotRects(
    { ...baseDesign(), footerPosition: { x: 300, y: 1700 } },
    LAYOUT_PRESETS.vertical,
    4,
  )
  const lastBottom = (rects: { y: number; height: number }[]): number => {
    const last = rects[rects.length - 1]
    return last.y + last.height
  }

  ok(lastBottom(positioned) > lastBottom(anchored))
})

test('slotRects honors custom columns, gap, and padding', () => {
  const layout = { ...LAYOUT_PRESETS.custom, columns: 2, rows: 2, gap: 30, padding: 40 }
  const design: StripDesign = { ...baseDesign(), canvasHeight: 900 }
  const rects = slotRects(design, layout, 4)

  equal(rects.length, 4)
  equal(rects[0].x, 40)
  equal(rects[0].y < rects[2].y, true)
  const gap = rects[1].x - (rects[0].x + rects[0].width)
  ok(gap === 29 || gap === 30 || gap === 31, `expected ~30px gap, got ${gap}`)
})

test('slotRects and syncSlots agree on geometry', () => {
  const rects = slotRects(baseDesign(), LAYOUT_PRESETS['grid-2x2'], 1)
  const [slot] = photoSlots(syncSlots(baseDesign(), LAYOUT_PRESETS['grid-2x2'], 1))

  deepEqual({ x: slot.x, y: slot.y, width: slot.width, height: slot.height }, rects[0])
})

const photoSlot = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
): DesignElement => ({
  id,
  type: 'photoSlot',
  x,
  y,
  width,
  height,
  rotation: 0,
  zIndex: 0,
  locked: false,
  props: { offsetX: 0, offsetY: 0, zoom: 1 },
})

test('photoSlotAspect returns each vertical slot ratio', () => {
  const design = syncSlots(baseDesign(), LAYOUT_PRESETS.vertical, 4)
  const slots = photoSlots(design)

  equal(photoSlotAspect(design, LAYOUT_PRESETS.vertical), slots[0].width / slots[0].height)
  deepEqual(
    slots.map((slot, index) => photoSlotAspect(design, LAYOUT_PRESETS.vertical, index)),
    slots.map((slot) => slot.width / slot.height),
  )
  ok(
    slots.every(
      (slot, index) =>
        Math.abs(photoSlotAspect(design, LAYOUT_PRESETS.vertical, index) - 4 / 3) < 0.001,
    ),
    'vertical slots are 4:3',
  )
})

test('photoSlotAspect reads slots by y then x, not array order', () => {
  const design: StripDesign = {
    ...baseDesign(),
    elements: [
      photoSlot('bottom', 0, 600, 200, 200),
      photoSlot('top-right', 300, 10, 300, 100),
      photoSlot('top-left', 20, 10, 100, 50),
    ],
  }

  equal(photoSlotAspect(design, LAYOUT_PRESETS.custom, 0), 2) // top-left
  equal(photoSlotAspect(design, LAYOUT_PRESETS.custom, 1), 3) // top-right
  equal(photoSlotAspect(design, LAYOUT_PRESETS.custom, 2), 1) // bottom
})

test('photoSlotAspect clamps an out-of-range or invalid index', () => {
  const design: StripDesign = {
    ...baseDesign(),
    elements: [photoSlot('first', 0, 0, 100, 50), photoSlot('last', 0, 200, 200, 200)],
  }

  equal(photoSlotAspect(design, LAYOUT_PRESETS.custom, -1), 2)
  equal(photoSlotAspect(design, LAYOUT_PRESETS.custom, -7), 2)
  equal(photoSlotAspect(design, LAYOUT_PRESETS.custom, 99), 1)
  equal(photoSlotAspect(design, LAYOUT_PRESETS.custom, Number.NaN), 2)
})

test('photoSlotAspect falls back to the layout ratio, then 1', () => {
  equal(photoSlotAspect(baseDesign(), LAYOUT_PRESETS.custom), 0.75)
  equal(photoSlotAspect(baseDesign(), { ...LAYOUT_PRESETS.custom, slotAspectRatio: 0 }), 1)
  equal(photoSlotAspect(baseDesign(), { ...LAYOUT_PRESETS.custom, slotAspectRatio: Number.NaN }), 1)
})

test('photoSlotAspect falls back when the slot has no usable size', () => {
  const flat: StripDesign = { ...baseDesign(), elements: [photoSlot('flat', 0, 0, 100, 0)] }
  const empty: StripDesign = { ...baseDesign(), elements: [photoSlot('empty', 0, 0, 0, 100)] }
  const layout = { ...LAYOUT_PRESETS.custom, slotAspectRatio: 1.5 }

  equal(photoSlotAspect(flat, layout), 1.5)
  equal(photoSlotAspect(empty, layout), 1.5)
})

const shapeElement: DesignElement = {
  id: 'shape-1',
  type: 'shape',
  x: 0,
  y: 0,
  width: 20,
  height: 20,
  rotation: 0,
  zIndex: 6,
  locked: false,
  props: { shape: 'rect', fill: '#ffffff', stroke: '#111827', strokeWidth: 0, cornerRadius: 0 },
}

test('photoSlotCount counts only photo slots', () => {
  const design: StripDesign = {
    ...baseDesign(),
    elements: [...syncSlots(baseDesign(), LAYOUT_PRESETS.vertical, 4).elements, textElement, shapeElement],
  }

  equal(photoSlotCount(design), 4)
})

test('photoSlotCount returns 4 for the default vertical preset', () => {
  equal(photoSlotCount(syncSlots(baseDesign(), LAYOUT_PRESETS.vertical, 4)), 4)
})

test('photoSlotCount clamps outside 1–8', () => {
  equal(photoSlotCount(baseDesign()), 1)

  const nine = Array.from({ length: 9 }, (_, index) =>
    photoSlot(`slot-${index}`, 0, index * 100, 100, 80),
  )
  equal(photoSlotCount({ ...baseDesign(), elements: nine }), 8)
})
