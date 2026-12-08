import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { BRAND } from '../../../config/brand.ts'
import { footerPalette } from '../../../lib/color.ts'
import { FOOTER_FONT_RATIO } from '../../../lib/geometry.ts'
import { validateTemplate } from '../../../lib/storage.ts'
import type { DesignElement, Template } from '../../../types/design.ts'
import {
  DEFAULT_GUIDED_CONFIG,
  GUIDED_BACKGROUNDS,
  GUIDED_FRAMES,
  GUIDED_FORMATS,
  GUIDED_TITLE_STYLES,
  GUIDED_LAYOUTS,
} from './config.ts'
import type { GuidedAccentId, GuidedConfig, GuidedLayoutId, GuidedTitleStyleId } from './config.ts'
import { buildGuidedDesign } from './buildDesign.ts'

const TITLE = 'Golden hour'
const ACCENTS: readonly GuidedAccentId[] = ['none', 'confetti', 'hearts']
const TITLE_STYLES: readonly GuidedTitleStyleId[] = ['classic', 'romantic', 'handwritten']

const titled = (
  text: string,
  style: GuidedTitleStyleId,
  offsetX = 0,
  offsetY = 0,
): GuidedConfig['title'] => ({ text, style, offsetX, offsetY })

const configFor = (layout: GuidedLayoutId, overrides: Partial<GuidedConfig> = {}): GuidedConfig => ({
  ...DEFAULT_GUIDED_CONFIG,
  format: GUIDED_LAYOUTS[layout].format,
  layout,
  ...overrides,
})

const formatOf = (id: GuidedLayoutId): { width: number; height: number } => {
  const format = GUIDED_FORMATS.find((item) => item.id === GUIDED_LAYOUTS[id].format)
  ok(format, `format for ${id}`)
  return format
}

const slotsOf = (elements: DesignElement[]): DesignElement[] =>
  elements.filter((element) => element.type === 'photoSlot')

const decorationsOf = (elements: DesignElement[]): DesignElement[] =>
  elements.filter((element) => element.type !== 'photoSlot')

/** Axis-aligned overlap; touching edges do not count. */
const intersects = (a: DesignElement, b: DesignElement): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

test('every layout option builds its format canvas with exactly its photo count', () => {
  const ids = Object.keys(GUIDED_LAYOUTS) as GuidedLayoutId[]

  for (const id of ids) {
    const option = GUIDED_LAYOUTS[id]
    const format = formatOf(id)
    const { design } = buildGuidedDesign(
      configFor(id, { title: titled(TITLE, 'classic'), accents: 'confetti' }),
    )

    equal(design.canvasWidth, format.width, `${id} canvas width`)
    equal(design.canvasHeight, format.height, `${id} canvas height`)
    equal(slotsOf(design.elements).length, option.photoCount, `${id} photo slots`)
  }
})

test('title × accent × style × layout matrix stays inside the canvas and apart', () => {
  const ids = Object.keys(GUIDED_LAYOUTS) as GuidedLayoutId[]

  for (const id of ids) {
    const option = GUIDED_LAYOUTS[id]
    const format = formatOf(id)

    for (const style of TITLE_STYLES) {
      for (const text of ['', TITLE]) {
        for (const accents of ACCENTS) {
          const label = `${id} style=${style} title=${text === '' ? 'off' : 'on'} accents=${accents}`
          const { design } = buildGuidedDesign(
            configFor(id, { title: titled(text, style), accents }),
          )

          for (const element of design.elements) {
            ok(element.x >= 0 && element.y >= 0, `${label}: ${element.id} starts outside the canvas`)
            ok(element.x + element.width <= format.width, `${label}: ${element.id} overflows right`)
            ok(element.y + element.height <= format.height, `${label}: ${element.id} overflows bottom`)
          }

          const slots = slotsOf(design.elements)
          const decorations = decorationsOf(design.elements)
          equal(slots.length, option.photoCount, `${label}: slot count`)
          equal(
            decorations.length,
            (text === '' ? 0 : 1) + (accents === 'none' ? 0 : text === '' ? 3 : 2),
            `${label}: decoration count`,
          )

          for (const decoration of decorations) {
            for (const slot of slots) {
              ok(!intersects(decoration, slot), `${label}: ${decoration.id} overlaps ${slot.id}`)
            }
          }

          for (let i = 0; i < decorations.length; i += 1) {
            for (let j = i + 1; j < decorations.length; j += 1) {
              ok(
                !intersects(decorations[i], decorations[j]),
                `${label}: ${decorations[i].id} overlaps ${decorations[j].id}`,
              )
            }
          }
        }
      }
    }
  }
})

test('only a non-blank title emits the single guided-title text element', () => {
  for (const text of ['', '   ', ' \n\t ']) {
    const { design } = buildGuidedDesign(configFor('strip-4', { title: titled(text, 'classic') }))
    equal(design.elements.filter((element) => element.id === 'guided-title').length, 0, `"${text}" emits no title`)
  }

  const { design } = buildGuidedDesign(
    configFor('strip-4', {
      title: titled(` ${TITLE} `, 'handwritten'),
      accents: 'confetti',
    }),
  )
  const titles = design.elements.filter((element) => element.id === 'guided-title')
  equal(titles.length, 1)

  const title = titles[0]
  equal(title.type, 'text')
  if (title.type !== 'text') return
  const style = GUIDED_TITLE_STYLES.handwritten
  equal(title.props.text, ` ${TITLE} `)
  equal(title.props.font, style.font)
  equal(title.props.size, style.size)
  equal(title.props.weight, style.weight)
  equal(title.props.letterSpacing, style.letterSpacing)
  equal(title.props.align, 'center')
  equal(title.props.outline, null)
  equal(title.props.shadow, null)
  equal(title.y, 12)
  equal(title.height, style.size + 12)
  equal(title.x + title.width / 2, formatOf('strip-4').width / 2, 'title is horizontally centered')
})

test('title offsets 0 keep the default centered placement', () => {
  const { design } = buildGuidedDesign(configFor('strip-4', { title: titled(TITLE, 'classic') }))
  const title = design.elements.find((element) => element.id === 'guided-title')
  ok(title, 'title exists')
  equal(title.y, 12)
  equal(title.x + title.width / 2, design.canvasWidth / 2)
})

test('title offsets move the title by the delta', () => {
  const base = buildGuidedDesign(configFor('strip-4', { title: titled(TITLE, 'classic') }))
  const moved = buildGuidedDesign(configFor('strip-4', { title: titled(TITLE, 'classic', 40, 70) }))
  const before = base.design.elements.find((element) => element.id === 'guided-title')
  const after = moved.design.elements.find((element) => element.id === 'guided-title')
  ok(before && after, 'both titles exist')

  equal(after.x, before.x + 40)
  equal(after.y, before.y + 70)
  equal(after.width, before.width)
  equal(after.height, before.height)
})

test('title offsets clamp to the 8 px margin on all four edges', () => {
  const format = formatOf('strip-4')
  const titleOf = (offsetX: number, offsetY: number): DesignElement => {
    const { design } = buildGuidedDesign(
      configFor('strip-4', { title: titled(TITLE, 'classic', offsetX, offsetY) }),
    )
    const title = design.elements.find((element) => element.id === 'guided-title')
    ok(title, 'title exists')
    return title
  }

  const left = titleOf(-10000, 0)
  equal(left.x, 8)

  const right = titleOf(10000, 0)
  equal(right.x, format.width - right.width - 8)
  equal(right.x + right.width, format.width - 8)

  const top = titleOf(0, -10000)
  equal(top.y, 8)

  const bottom = titleOf(0, 10000)
  equal(bottom.y, format.height - bottom.height - 8)
  equal(bottom.y + bottom.height, format.height - 8)

  for (const title of [left, right, top, bottom]) {
    ok(title.x >= 8 && title.y >= 8, 'title keeps the margin')
  }
})

test('an empty title ignores offsets', () => {
  for (const text of ['', '   ']) {
    const { design } = buildGuidedDesign(
      configFor('strip-4', { title: titled(text, 'classic', 400, 900) }),
    )
    equal(
      design.elements.filter((element) => element.id === 'guided-title').length,
      0,
      `"${text}" emits no title`,
    )
  }
})

test('footer offsets leave footerPosition undefined at 0/0', () => {
  equal(buildGuidedDesign(configFor('strip-4')).design.footerPosition, undefined)
  equal(
    buildGuidedDesign(configFor('strip-4', { footerOffsetX: 0, footerOffsetY: 0 })).design
      .footerPosition,
    undefined,
  )
})

test('footer offsets move the footer from its bottom-centered default', () => {
  const format = formatOf('strip-4')
  const moved = buildGuidedDesign(configFor('strip-4', { footerOffsetX: 40, footerOffsetY: -30 }))
  deepEqual(moved.design.footerPosition, {
    x: format.width / 2 + 40,
    y: format.height - moved.layout.padding - 30,
  })

  const yOnly = buildGuidedDesign(configFor('strip-4', { footerOffsetY: 12 }))
  equal(yOnly.design.footerPosition?.x, format.width / 2, 'x stays centered')
  equal(yOnly.design.footerPosition?.y, format.height - yOnly.layout.padding + 12)
})

test('footer position clamps to all four canvas edges', () => {
  const format = formatOf('strip-4')
  const fontSize = format.width * FOOTER_FONT_RATIO
  const positionOf = (footerOffsetX: number, footerOffsetY: number) => {
    const { design } = buildGuidedDesign(configFor('strip-4', { footerOffsetX, footerOffsetY }))
    const position = design.footerPosition
    ok(position, 'footer position exists')
    return position
  }

  equal(positionOf(-10000, 0).x, 8, 'left edge')
  equal(positionOf(10000, 0).x, format.width - 8, 'right edge')
  equal(positionOf(0, -10000).y, fontSize + 8, 'top edge keeps the text box on canvas')
  equal(positionOf(0, 10000).y, format.height - 8, 'bottom edge')
})

test('title color follows the background palette on dark and light backgrounds', () => {
  for (const background of ['noir', 'white'] as const) {
    const palette = footerPalette(GUIDED_BACKGROUNDS.find((item) => item.id === background)!.background)
    const { design } = buildGuidedDesign(
      configFor('square-4', { background, title: titled(TITLE, 'romantic') }),
    )
    const title = design.elements.find((element) => element.id === 'guided-title')
    ok(title && title.type === 'text', `${background}: title exists`)
    equal(title.props.color, palette.text, `${background}: title color`)
  }

  const noir = footerPalette(GUIDED_BACKGROUNDS.find((item) => item.id === 'noir')!.background)
  const white = footerPalette(GUIDED_BACKGROUNDS.find((item) => item.id === 'white')!.background)
  ok(noir.text !== white.text, 'dark and light palettes differ')
})

test('background, frame, footer text and date stamp flow from the config', () => {
  const { design } = buildGuidedDesign(
    configFor('postcard-6', {
      background: 'sunset',
      footerText: 'Summer {{brand}}',
      dateStamp: true,
      frame: 'film',
      title: titled(TITLE, 'romantic'),
      accents: 'hearts',
    }),
  )

  deepEqual(design.background, GUIDED_BACKGROUNDS.find((item) => item.id === 'sunset')!.background)
  deepEqual(design.frame, GUIDED_FRAMES.film)
  equal(design.footerText, 'Summer {{brand}}')
  equal(design.dateStamp, true)
})

test('ids are deterministic and builds never mutate the option tables', () => {
  const tables = () => structuredClone({ GUIDED_LAYOUTS, GUIDED_BACKGROUNDS, GUIDED_FRAMES, GUIDED_TITLE_STYLES })
  const before = tables()
  const config = configFor('square-4', {
    title: titled(TITLE, 'classic'),
    accents: 'confetti',
    frame: 'thin-white',
    dateStamp: true,
    footerText: BRAND.name,
  })

  const first = buildGuidedDesign(config)
  const second = buildGuidedDesign(config)

  deepEqual(first, second)
  deepEqual(
    first.design.elements.map((element) => element.id),
    second.design.elements.map((element) => element.id),
  )
  equal(new Set(first.design.elements.map((element) => element.id)).size, first.design.elements.length)
  ok(first.layout !== GUIDED_LAYOUTS['square-4'].layout, 'layout is cloned')
  ok(first.layout.slotBorder !== GUIDED_LAYOUTS['square-4'].layout.slotBorder, 'slotBorder is cloned')
  deepEqual(tables(), before)
})

test('a layout from another format falls back to that format default', () => {
  const { layout, design } = buildGuidedDesign(configFor('strip-5', { format: 'postcard' }))

  equal(design.canvasWidth, 1200)
  equal(design.canvasHeight, 1800)
  equal(layout.type, 'grid-2x2')
  equal(slotsOf(design.elements).length, 4)
})

test('built designs pass validateTemplate and its JSON round-trip', () => {
  const ids = Object.keys(GUIDED_LAYOUTS) as GuidedLayoutId[]

  for (const id of ids) {
    const built = buildGuidedDesign(
      configFor(id, {
        background: 'noir',
        title: titled(TITLE, 'handwritten'),
        accents: 'hearts',
        dateStamp: true,
        frame: 'double-brass',
        footerText: BRAND.name,
      }),
    )
    const template: Template = {
      id: `guided-${id}`,
      name: 'Guided design',
      layout: built.layout,
      design: built.design,
      thumbnail: null,
      createdAt: '2026-12-08T00:00:00.000Z',
    }

    const direct = validateTemplate(template)
    ok(direct.ok, `${id}: ${direct.ok ? '' : direct.error}`)

    const roundTrip = validateTemplate(JSON.parse(JSON.stringify(template)))
    ok(roundTrip.ok, `${id} round-trip: ${roundTrip.ok ? '' : roundTrip.error}`)
    deepEqual(roundTrip.value, template)
  }
})
