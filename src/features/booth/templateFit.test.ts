import { test } from 'node:test'
import { equal, ok } from 'node:assert/strict'
import { fitMessage, fitOf, slotCountOf } from './templateFit.ts'
import type { DesignElement, Template } from '../../types/design.ts'

const textElement: DesignElement = {
  id: 'caption',
  type: 'text',
  x: 0,
  y: 0,
  width: 120,
  height: 40,
  rotation: 0,
  zIndex: 9,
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

const templateWith = (slotCount: number): Template => ({
  id: `template-${slotCount}`,
  name: `${slotCount} slots`,
  layout: {
    type: 'vertical',
    columns: 1,
    rows: slotCount,
    gap: 8,
    padding: 16,
    slotAspectRatio: 4 / 3,
    slotCornerRadius: 0,
    slotBorder: { color: '#111827', width: 0, style: 'none' },
  },
  design: {
    canvasWidth: 600,
    canvasHeight: 1800,
    background: { type: 'solid', color: '#ffffff' },
    frame: { style: 'none', color: '#111827', width: 0, cornerRadius: 0 },
    elements: [
      ...Array.from(
        { length: slotCount },
        (_, index): DesignElement => ({
          id: `slot-${index}`,
          type: 'photoSlot',
          x: 0,
          y: index * 100,
          width: 100,
          height: 100,
          rotation: 0,
          zIndex: index,
          locked: false,
          props: { offsetX: 0, offsetY: 0, zoom: 1 },
        }),
      ),
      textElement,
    ],
    footerText: '{{brand}}',
    dateStamp: false,
  },
  thumbnail: null,
  createdAt: '2026-12-08T00:00:00.000Z',
})

test('an exact fit reports the slot count', () => {
  equal(fitOf(4, 4), 'exact')
  equal(fitMessage(4, 4), '4 photos')
})

test('more photos than slots keeps the extras out', () => {
  equal(fitOf(6, 4), 'extra-photos')
  equal(fitMessage(6, 4), 'Uses 4 of 6')
})

test('more slots than photos needs more shots', () => {
  equal(fitOf(4, 6), 'extra-slots')
  equal(fitMessage(4, 6), 'Needs 6 · you have 4')
})

test('slotCountOf counts only photo slots', () => {
  equal(slotCountOf(templateWith(4)), 4)
})

test('slot bounds 1 and 8 produce a fit kind', () => {
  for (const slotCount of [1, 8]) {
    equal(slotCountOf(templateWith(slotCount)), slotCount)
    for (const photoCount of [1, 4, 8]) {
      ok(['exact', 'extra-photos', 'extra-slots'].includes(fitOf(photoCount, slotCount)))
      ok(fitMessage(photoCount, slotCount).length > 0)
    }
  }
})
