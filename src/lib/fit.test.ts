import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { fitDesign, MAX_FITTED_SIZE, MIN_FITTED_SIZE } from './fit.ts'
import { footerMetrics } from './geometry.ts'
import { LAYOUT_PRESETS, syncSlots } from './layouts.ts'
import type { DesignElement, LayoutConfig, StripDesign } from '../types/design.ts'

const baseDesign = (): StripDesign => ({
  canvasWidth: 600,
  canvasHeight: 1800,
  background: { type: 'solid', color: '#ffffff' },
  frame: { style: 'none', color: '#111827', width: 0, cornerRadius: 0 },
  elements: [],
  footerText: '{{brand}}',
  dateStamp: false,
})

const rectElement = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  rotation = 0,
): DesignElement => ({
  id,
  type: 'shape',
  x,
  y,
  width,
  height,
  rotation,
  zIndex: 0,
  locked: false,
  props: { shape: 'rect', fill: '#ffffff', stroke: '#111827', strokeWidth: 0, cornerRadius: 0 },
})

const designWith = (
  elements: DesignElement[],
  footerText = '',
  dateStamp = false,
): StripDesign => ({ ...baseDesign(), elements, footerText, dateStamp })

const minX = (elements: DesignElement[]): number => Math.min(...elements.map((e) => e.x))
const minY = (elements: DesignElement[]): number => Math.min(...elements.map((e) => e.y))
const maxX = (elements: DesignElement[]): number => Math.max(...elements.map((e) => e.x + e.width))
const maxY = (elements: DesignElement[]): number => Math.max(...elements.map((e) => e.y + e.height))

test('fitDesign trims a realistic 4-up vertical strip to its content', () => {
  const layout = LAYOUT_PRESETS.vertical
  const source = syncSlots(baseDesign(), layout, 4)
  const fitted = fitDesign(source, layout)
  const padding = layout.padding

  equal(fitted.elements.length, 4)
  equal(minX(fitted.elements), padding)
  equal(minY(fitted.elements), padding)

  const contentWidth = maxX(fitted.elements) - minX(fitted.elements)
  equal(fitted.canvasWidth, contentWidth + 2 * padding)

  const contentHeight = maxY(fitted.elements) - minY(fitted.elements)
  const clearance = footerMetrics(
    fitted.canvasWidth,
    MIN_FITTED_SIZE,
    padding,
    true,
    false,
  ).clearance
  equal(fitted.canvasHeight, Math.round(contentHeight + padding + clearance))

  ok(
    fitted.elements.every(
      (element) =>
        element.x >= 0 &&
        element.y >= 0 &&
        element.x + element.width <= fitted.canvasWidth &&
        element.y + element.height <= fitted.canvasHeight,
    ),
    'no element leaves the fitted canvas',
  )

  ok(minY(fitted.elements) < minY(source.elements), 'the top dead band is collapsed')
  ok(
    source.canvasHeight - maxY(source.elements) > 96,
    'the reference canvas has a dead bottom band',
  )
  ok(
    fitted.canvasHeight - maxY(fitted.elements) <= Math.ceil(clearance),
    'the bottom band is just the footer clearance',
  )
})

test('fitDesign collapses a 1-up vertical strip far below the reference canvas', () => {
  const layout = LAYOUT_PRESETS.vertical
  const source = syncSlots(baseDesign(), layout, 1)
  const fitted = fitDesign(source, layout)
  const [slot] = fitted.elements

  ok(fitted.canvasHeight < 1800, 'far below the 1800 reference height')
  ok(fitted.canvasHeight < 800, 'a 1-up strip is nowhere near 1800 tall')
  ok(fitted.canvasHeight > slot.height + layout.padding, 'above slot height + padding')
})

test('fitDesign measures a 90°-rotated element by its rotated bounds', () => {
  // Padding 80 keeps the 210px-wide fitted canvas above the 200px clamp.
  const layout: LayoutConfig = { ...LAYOUT_PRESETS.custom, padding: 80 }
  const design = designWith([rectElement('rotated', 100, 100, 200, 50, 90)])
  const fitted = fitDesign(design, layout)

  // Rotated AABB is 50 wide × 200 tall (not the stored 200 × 50).
  equal(fitted.canvasWidth, 50 + 2 * 80)
  const clearance = footerMetrics(fitted.canvasWidth, MIN_FITTED_SIZE, 80, false, false).clearance
  equal(fitted.canvasHeight, Math.round(200 + 80 + clearance))

  const [element] = fitted.elements
  equal(element.x, 100 + Math.round(80 - 175)) // rotated minX 175 → padding 80
  equal(element.y, 100 + Math.round(80 - 25)) // rotated minY 25 → padding 80
})

test('fitDesign reserves the footer and date bands above the plain case', () => {
  const layout: LayoutConfig = { ...LAYOUT_PRESETS.custom, padding: 20 }
  const box = rectElement('box', 0, 0, 400, 300)
  const none = fitDesign(designWith([box], '', false), layout)
  const footer = fitDesign(designWith([box], '{{brand}}', false), layout)
  const date = fitDesign(designWith([box], '', true), layout)
  const both = fitDesign(designWith([box], '{{brand}}', true), layout)

  equal(none.canvasWidth, 400 + 2 * 20)
  const height = (hasFooter: boolean, hasDate: boolean): number =>
    Math.round(
      300 +
        20 +
        footerMetrics(none.canvasWidth, MIN_FITTED_SIZE, 20, hasFooter, hasDate).clearance,
    )

  equal(none.canvasHeight, height(false, false))
  equal(footer.canvasHeight, height(true, false))
  equal(date.canvasHeight, height(false, true))
  equal(both.canvasHeight, height(true, true))

  ok(footer.canvasHeight > none.canvasHeight, 'footer band adds height')
  ok(date.canvasHeight > none.canvasHeight, 'date band adds height')
  ok(both.canvasHeight > footer.canvasHeight, 'date stacks on the footer')
  ok(both.canvasHeight > date.canvasHeight, 'footer stacks on the date')
})

test('fitDesign keeps a positioned footer inside the fitted canvas', () => {
  const layout: LayoutConfig = { ...LAYOUT_PRESETS.custom, padding: 20 }
  const design: StripDesign = {
    ...designWith([rectElement('box', 100, 400, 300, 200)], '{{brand}}'),
    footerPosition: { x: 250, y: 10 },
  }

  const fitted = fitDesign(design, layout)

  ok(fitted.footerPosition !== undefined)
  ok(
    fitted.footerPosition.x >= 0 && fitted.footerPosition.x <= fitted.canvasWidth,
    'footer x stays on the canvas',
  )
  ok(
    fitted.footerPosition.y >= 0 && fitted.footerPosition.y <= fitted.canvasHeight,
    'footer y stays on the canvas',
  )
})

test('fitDesign does not reserve the footer band when the footer is positioned', () => {
  const layout: LayoutConfig = { ...LAYOUT_PRESETS.custom, padding: 20 }
  const box = rectElement('box', 0, 0, 400, 300)
  const anchored = fitDesign(designWith([box], '{{brand}}'), layout)
  const positioned = fitDesign(
    { ...designWith([box], '{{brand}}'), footerPosition: { x: 200, y: 300 } },
    layout,
  )

  ok(positioned.footerPosition !== undefined)
  ok(positioned.canvasHeight < anchored.canvasHeight, 'no footer band above the content')
})

test('fitDesign translates the footer position with the elements', () => {
  const layout: LayoutConfig = { ...LAYOUT_PRESETS.custom, padding: 20 }
  const design: StripDesign = {
    ...designWith([rectElement('box', 100, 500, 300, 200)], 'Hello'),
    footerPosition: { x: 250, y: 650 },
  }
  const position = design.footerPosition
  ok(position !== undefined)

  const fitted = fitDesign(design, layout)
  const [element] = fitted.elements
  ok(fitted.footerPosition !== undefined)

  deepEqual(fitted.footerPosition, {
    x: position.x + (element.x - design.elements[0].x),
    y: position.y + (element.y - design.elements[0].y),
  })
})

test('fitDesign is idempotent', () => {
  const layout = LAYOUT_PRESETS.vertical
  const fitted = fitDesign(syncSlots(baseDesign(), layout, 4), layout)

  deepEqual(fitDesign(fitted, layout), fitted)
})

test('fitDesign returns the same object when there are no elements', () => {
  const design = baseDesign()

  equal(fitDesign(design, LAYOUT_PRESETS.vertical), design)
})

test('fitDesign clamps tiny content to the 200px minimum', () => {
  const layout: LayoutConfig = { ...LAYOUT_PRESETS.custom, padding: 5 }
  const fitted = fitDesign(designWith([rectElement('dot', 0, 0, 10, 10)]), layout)

  equal(fitted.canvasWidth, MIN_FITTED_SIZE)
  equal(fitted.canvasHeight, MIN_FITTED_SIZE)
})

test('fitDesign clamps oversized content to the 4000px maximum width', () => {
  const layout: LayoutConfig = { ...LAYOUT_PRESETS.custom, padding: 10 }
  const fitted = fitDesign(designWith([rectElement('wide', 0, 0, 5000, 100)]), layout)

  equal(fitted.canvasWidth, MAX_FITTED_SIZE)
})

test('fitDesign does not mutate the input design', () => {
  const layout = LAYOUT_PRESETS.vertical
  const source = syncSlots(baseDesign(), layout, 4)
  const snapshot = structuredClone(source)

  const fitted = fitDesign(source, layout)

  deepEqual(source, snapshot)
  ok(fitted !== source && fitted.elements !== source.elements, 'returns a new design')
})
