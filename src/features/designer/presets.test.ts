import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { BRAND_TOKEN } from '../../config/brand.ts'
import type { DesignElement, ShapeProps, StickerProps, StripDesign, TextProps } from '../../types/design.ts'
import { ELEMENT_PRESETS, formatPresetDate } from './presets.ts'
import type { ElementPreset } from './presets.ts'

const baseDesign = (): StripDesign => ({
  canvasWidth: 600,
  canvasHeight: 1800,
  background: { type: 'solid', color: '#ffffff' },
  frame: { style: 'none', color: '#111827', width: 0, cornerRadius: 0 },
  elements: [
    {
      id: 'slot-0',
      type: 'photoSlot',
      x: 16,
      y: 16,
      width: 568,
      height: 426,
      rotation: 0,
      zIndex: 5,
      locked: false,
      props: { offsetX: 0, offsetY: 0, zoom: 1 },
    },
  ],
  footerText: BRAND_TOKEN,
  dateStamp: false,
})

const preset = (id: string): ElementPreset => {
  const found = ELEMENT_PRESETS.find((candidate) => candidate.id === id)
  ok(found, `missing preset ${id}`)
  return found
}

const textProps = (element: DesignElement): TextProps => {
  if (element.type !== 'text') throw new Error(`expected text, got ${element.type}`)
  return element.props
}

const stickerProps = (element: DesignElement): StickerProps => {
  if (element.type !== 'sticker') throw new Error(`expected sticker, got ${element.type}`)
  return element.props
}

const shapeProps = (element: DesignElement): ShapeProps => {
  if (element.type !== 'shape') throw new Error(`expected shape, got ${element.type}`)
  return element.props
}

const countByCategory = (category: ElementPreset['category']): number =>
  ELEMENT_PRESETS.filter((item) => item.category === category).length

test('presets cover text, stickers and shapes with unique ids and labels', () => {
  deepEqual(
    {
      text: countByCategory('text'),
      sticker: countByCategory('sticker'),
      shape: countByCategory('shape'),
    },
    { text: 6, sticker: 8, shape: 4 },
  )
  equal(new Set(ELEMENT_PRESETS.map((item) => item.id)).size, ELEMENT_PRESETS.length)
  equal(new Set(ELEMENT_PRESETS.map((item) => item.label)).size, ELEMENT_PRESETS.length)

  for (const item of ELEMENT_PRESETS) {
    const expectedKind =
      item.category === 'text' ? 'text' : item.category === 'sticker' ? 'emoji' : 'shape'
    equal(item.swatch.kind, expectedKind, item.id)
  }
})

test('every preset creates the matching element type and props', () => {
  for (const item of ELEMENT_PRESETS) {
    const element = item.create(baseDesign())
    equal(element.type, item.category, item.id)
    equal(element.locked, false, item.id)
    equal(element.rotation, 0, item.id)
    equal(typeof element.id, 'string', item.id)
    ok(element.id.length > 0, item.id)

    if (item.category === 'text') {
      const props = textProps(element)
      ok(props.text.length > 0, item.id)
      ok(props.font.length > 0, item.id)
      ok(props.size > 0, item.id)
      equal(props.align, 'center', item.id)
      equal(props.outline, null, item.id)
      equal(props.shadow, null, item.id)
    } else if (item.category === 'sticker') {
      const props = stickerProps(element)
      ok(props.emoji && props.emoji.length > 0, item.id)
      equal(props.src, null, item.id)
    } else {
      const props = shapeProps(element)
      ok(props.fill.length > 0, item.id)
      ok(props.stroke.length > 0, item.id)
      ok(props.strokeWidth >= 0, item.id)
      ok(props.cornerRadius >= 0, item.id)
    }
  }
})

test('ids are unique across two creations of the same preset', () => {
  const design = baseDesign()
  const ids = ELEMENT_PRESETS.flatMap((item) => [
    item.create(design).id,
    item.create(design).id,
  ])
  equal(new Set(ids).size, ELEMENT_PRESETS.length * 2)
})

test('every preset lands inside a standard canvas', () => {
  const design = baseDesign()
  for (const item of ELEMENT_PRESETS) {
    const element = item.create(design)
    ok(element.width > 0 && element.height > 0, item.id)
    ok(element.x >= 0 && element.y >= 0, item.id)
    ok(element.x + element.width <= design.canvasWidth, `${item.id} overflows horizontally`)
    ok(element.y + element.height <= design.canvasHeight, `${item.id} overflows vertically`)
  }
})

test('text presets use ~80% canvas width and the specified typography', () => {
  const design = baseDesign()
  const title = preset('text-title').create(design)
  equal(title.width, 480)
  deepEqual(
    {
      text: textProps(title).text,
      font: textProps(title).font,
      size: textProps(title).size,
      weight: textProps(title).weight,
      color: textProps(title).color,
    },
    { text: 'Your title', font: 'Fredoka', size: 64, weight: 600, color: '#3F2630' },
  )

  const elegant = textProps(preset('text-elegant').create(design))
  deepEqual({ font: elegant.font, size: elegant.size, weight: elegant.weight }, {
    font: 'Playfair Display',
    size: 60,
    weight: 500,
  })

  const handwritten = textProps(preset('text-handwritten').create(design))
  deepEqual(
    { text: handwritten.text, font: handwritten.font, size: handwritten.size, color: handwritten.color },
    { text: 'so much fun!', font: 'Caveat', size: 56, color: '#C81E4A' },
  )

  const caption = textProps(preset('text-caption').create(design))
  deepEqual(
    { text: caption.text, font: caption.font, size: caption.size, color: caption.color },
    { text: 'a little memory', font: 'Inter', size: 28, color: '#845C6B' },
  )
})

test('signature preset inserts the brand token, not the literal name', () => {
  const element = preset('text-signature').create(baseDesign())
  equal(textProps(element).text, BRAND_TOKEN)
  equal(textProps(element).letterSpacing, 3)
})

test("date preset formats the injected date as 'Month D, YYYY'", () => {
  const design = baseDesign()
  equal(textProps(preset('text-date').create(design, new Date(2026, 11, 7))).text, 'December 7, 2026')
  equal(textProps(preset('text-date').create(design, new Date(2024, 1, 29))).text, 'February 29, 2024')
  equal(formatPresetDate(new Date(2025, 0, 1)), 'January 1, 2025')
  equal(textProps(preset('text-date').create(design)).letterSpacing, 2)
})

test('every new element paints 10 above the current zIndex max', () => {
  const design = baseDesign() // slot zIndex 5
  for (const item of ELEMENT_PRESETS) {
    equal(item.create(design).zIndex, 15, item.id)
  }
  const empty: StripDesign = { ...design, elements: [] }
  equal(preset('text-title').create(empty).zIndex, 10)
})

test('repeated adds stagger by 16 px per decorative element and wrap every five', () => {
  const design = baseDesign()
  const first = preset('shape-tag').create(design)
  equal(first.x, Math.round((600 - 220) / 2))
  equal(first.y, Math.round((1800 - 84) / 2))

  const withOne: StripDesign = { ...design, elements: [...design.elements, first] }
  const second = preset('shape-tag').create(withOne)
  equal(second.x, first.x + 16)
  equal(second.y, first.y + 16)

  const decorations: DesignElement[] = Array.from({ length: 5 }, (_, index) => ({
    ...first,
    id: `decor-${index}`,
  }))
  const wrapped: StripDesign = { ...design, elements: [...design.elements, ...decorations] }
  equal(preset('shape-tag').create(wrapped).x, first.x)
})

test('sticker size is clamped from the smaller canvas edge', () => {
  const strip = preset('sticker-hearts').create(baseDesign())
  equal(stickerProps(strip).emoji, '💕')
  equal(strip.width, 72)
  equal(strip.height, 72)

  const square = preset('sticker-hearts').create({
    ...baseDesign(),
    canvasWidth: 1200,
    canvasHeight: 1200,
  })
  equal(square.width, 144)
})

test('shape presets use the specified geometry and paint', () => {
  const design = baseDesign()
  const tag = preset('shape-tag').create(design)
  equal(tag.width, 220)
  equal(tag.height, 84)
  deepEqual(shapeProps(tag), {
    shape: 'rect',
    fill: '#F7BFD2',
    stroke: 'none',
    strokeWidth: 0,
    cornerRadius: 42,
  })

  const divider = preset('shape-divider').create(design)
  equal(divider.width, 320)
  equal(divider.height, 4)
  deepEqual(shapeProps(divider), {
    shape: 'line',
    fill: 'none',
    stroke: '#C81E4A',
    strokeWidth: 4,
    cornerRadius: 0,
  })

  const heart = preset('shape-heart').create(design)
  deepEqual(
    { width: heart.width, height: heart.height, ...shapeProps(heart) },
    {
      width: 120,
      height: 110,
      shape: 'heart',
      fill: '#C81E4A',
      stroke: 'none',
      strokeWidth: 0,
      cornerRadius: 0,
    },
  )

  const star = preset('shape-star').create(design)
  deepEqual(
    { width: star.width, height: star.height, ...shapeProps(star) },
    {
      width: 110,
      height: 110,
      shape: 'star',
      fill: '#F7BFD2',
      stroke: '#C81E4A',
      strokeWidth: 3,
      cornerRadius: 0,
    },
  )
})

test('creating a preset never mutates the design', () => {
  const design = baseDesign()
  const before = JSON.stringify(design)
  for (const item of ELEMENT_PRESETS) item.create(design, new Date(2026, 11, 7))
  equal(JSON.stringify(design), before)
})
