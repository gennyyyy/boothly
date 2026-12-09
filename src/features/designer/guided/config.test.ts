import { test } from 'node:test'
import { deepEqual, equal, ok, strictEqual } from 'node:assert/strict'
import { LAYOUT_PRESETS } from '../../../lib/layouts.ts'
import {
  DEFAULT_GUIDED_CONFIG,
  GUIDED_ACCENTS,
  GUIDED_BACKGROUNDS,
  GUIDED_FORMATS,
  GUIDED_FRAMES,
  GUIDED_LAYOUTS,
  GUIDED_PADDING,
  GUIDED_TITLE_STYLES,
  guidedReducer,
} from './config.ts'
import type { GuidedConfig, GuidedFormat, GuidedLayoutId } from './config.ts'

const custom = (overrides: Partial<GuidedConfig>): GuidedConfig => ({
  ...DEFAULT_GUIDED_CONFIG,
  ...overrides,
})

test('default config is a strip, white, four-photo setup', () => {
  deepEqual(DEFAULT_GUIDED_CONFIG, {
    format: 'strip',
    background: 'white',
    layout: 'strip-4',
    title: { text: '', style: 'classic', offsetX: 0, offsetY: 0 },
    footerText: '{{brand}}',
    footerOffsetX: 0,
    footerOffsetY: 0,
    dateStamp: false,
    frame: 'none',
    accents: 'none',
  })
})

test('format table carries the six canvas sizes', () => {
  deepEqual(GUIDED_FORMATS, [
    { id: 'strip', label: 'Strip', width: 600, height: 1800 },
    { id: 'postcard', label: 'Postcard', width: 1200, height: 1800 },
    { id: '5x7', label: '5×7', width: 1500, height: 2100 },
    { id: '6x8', label: '6×8', width: 1800, height: 2400 },
    { id: 'story', label: 'Story', width: 1080, height: 1920 },
    { id: 'feed', label: 'Feed', width: 1080, height: 1350 },
  ])
})

test('format action resets the layout to the format default and keeps the rest', () => {
  const start = custom({
    format: 'postcard',
    background: 'noir',
    layout: 'postcard-6',
    title: { text: 'Picnic', style: 'romantic', offsetX: 30, offsetY: -12 },
    footerText: 'Summer 2026',
    dateStamp: true,
    frame: 'film',
    accents: 'hearts',
  })

  const feed = guidedReducer(start, { type: 'format', format: 'feed' })
  equal(feed.format, 'feed')
  equal(feed.layout, 'feed-4')
  equal(feed.background, 'noir')
  deepEqual(feed.title, { text: 'Picnic', style: 'romantic', offsetX: 30, offsetY: -12 })
  equal(feed.footerText, 'Summer 2026')
  equal(feed.dateStamp, true)
  equal(feed.frame, 'film')
  equal(feed.accents, 'hearts')

  const strip = guidedReducer(feed, { type: 'format', format: 'strip' })
  equal(strip.format, 'strip')
  equal(strip.layout, 'strip-4')

  const postcard = guidedReducer(strip, { type: 'format', format: 'postcard' })
  equal(postcard.layout, 'postcard-4')
})

test('layout action ignores an option from another format', () => {
  const start = custom({ format: 'strip', layout: 'strip-4' })

  const foreign = guidedReducer(start, { type: 'layout', layout: 'postcard-4' })
  deepEqual(foreign, start)

  const own = guidedReducer(start, { type: 'layout', layout: 'strip-1' })
  equal(own.layout, 'strip-1')
})

test('title and footer text are trimmed at the start and capped at 60 chars', () => {
  const long = 'x'.repeat(80)

  const titled = guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'titleText', text: `   ${long}` })
  equal(titled.title.text.length, 60)
  equal(titled.title.text, long.slice(0, 60))
  equal(titled.title.style, 'classic')

  const footer = guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'footerText', text: `  ${long}` })
  equal(footer.footerText.length, 60)
  equal(footer.footerText, long.slice(0, 60))
})

test('scalar actions update only their own field', () => {
  const styled = guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'titleStyle', style: 'handwritten' })
  deepEqual(styled.title, { text: '', style: 'handwritten', offsetX: 0, offsetY: 0 })

  equal(guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'dateStamp', value: true }).dateStamp, true)
  equal(guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'frame', frame: 'double-brass' }).frame, 'double-brass')
  equal(guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'accents', accents: 'confetti' }).accents, 'confetti')
  equal(guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'background', background: 'dots' }).background, 'dots')
})

test('moveTitle accumulates finite deltas and keeps the title text and style', () => {
  const start = custom({
    title: { text: 'Hi', style: 'romantic', offsetX: 10, offsetY: -4 },
  })

  const moved = guidedReducer(
    guidedReducer(start, { type: 'moveTitle', dx: 5, dy: 9 }),
    { type: 'moveTitle', dx: -2, dy: 1 },
  )

  deepEqual(moved.title, { text: 'Hi', style: 'romantic', offsetX: 13, offsetY: 6 })
  deepEqual(start.title, { text: 'Hi', style: 'romantic', offsetX: 10, offsetY: -4 })
})

test('moveTitle ignores non-finite deltas instead of producing NaN', () => {
  const start = custom({
    title: { text: 'Hi', style: 'classic', offsetX: 4, offsetY: 6 },
  })

  const bad = guidedReducer(start, { type: 'moveTitle', dx: Number.NaN, dy: Number.POSITIVE_INFINITY })
  deepEqual(bad.title, start.title)

  const mixed = guidedReducer(start, { type: 'moveTitle', dx: Number.NaN, dy: 3 })
  equal(mixed.title.offsetX, 4)
  equal(mixed.title.offsetY, 9)
  ok(Number.isFinite(mixed.title.offsetX) && Number.isFinite(mixed.title.offsetY))
})

test('resetTitlePosition zeroes only the offsets', () => {
  const start = custom({
    footerText: 'Summer',
    title: { text: 'Hi', style: 'handwritten', offsetX: 12, offsetY: -30 },
  })

  const reset = guidedReducer(start, { type: 'resetTitlePosition' })
  deepEqual(reset.title, { text: 'Hi', style: 'handwritten', offsetX: 0, offsetY: 0 })
  equal(reset.footerText, 'Summer')
  equal(reset.format, start.format)
  equal(reset.layout, start.layout)
})

test('moveFooter accumulates finite deltas and leaves the title offsets alone', () => {
  const start = custom({
    title: { text: 'Hi', style: 'romantic', offsetX: 10, offsetY: -4 },
    footerOffsetX: 5,
    footerOffsetY: -2,
  })

  const moved = guidedReducer(
    guidedReducer(start, { type: 'moveFooter', dx: 6, dy: 8 }),
    { type: 'moveFooter', dx: -1, dy: 3 },
  )

  equal(moved.footerOffsetX, 10)
  equal(moved.footerOffsetY, 9)
  deepEqual(moved.title, start.title)
  equal(moved.footerText, start.footerText)
})

test('moveFooter ignores non-finite deltas instead of producing NaN', () => {
  const start = custom({ footerOffsetX: 4, footerOffsetY: 6 })

  const bad = guidedReducer(start, { type: 'moveFooter', dx: Number.NaN, dy: Number.POSITIVE_INFINITY })
  equal(bad.footerOffsetX, 4)
  equal(bad.footerOffsetY, 6)

  const mixed = guidedReducer(start, { type: 'moveFooter', dx: Number.NaN, dy: 3 })
  equal(mixed.footerOffsetX, 4)
  equal(mixed.footerOffsetY, 9)
  ok(Number.isFinite(mixed.footerOffsetX) && Number.isFinite(mixed.footerOffsetY))
})

test('resetFooterPosition zeroes only the footer offsets', () => {
  const start = custom({
    footerText: 'Summer',
    footerOffsetX: 12,
    footerOffsetY: -30,
    title: { text: 'Hi', style: 'handwritten', offsetX: 7, offsetY: 2 },
  })

  const reset = guidedReducer(start, { type: 'resetFooterPosition' })
  equal(reset.footerOffsetX, 0)
  equal(reset.footerOffsetY, 0)
  deepEqual(reset.title, start.title)
  equal(reset.footerText, 'Summer')
})

test('resetTitlePosition keeps the footer offsets', () => {
  const start = custom({
    footerOffsetX: 12,
    footerOffsetY: -30,
    title: { text: 'Hi', style: 'classic', offsetX: 4, offsetY: 5 },
  })

  const reset = guidedReducer(start, { type: 'resetTitlePosition' })
  deepEqual(reset.title, { text: 'Hi', style: 'classic', offsetX: 0, offsetY: 0 })
  equal(reset.footerOffsetX, 12)
  equal(reset.footerOffsetY, -30)
})

test('other actions preserve both the title and footer offsets', () => {
  const start = custom({
    title: { text: 'Hi', style: 'classic', offsetX: 3, offsetY: 4 },
    footerOffsetX: 5,
    footerOffsetY: 6,
  })
  const actions = [
    { type: 'format', format: 'story' },
    { type: 'background', background: 'noir' },
    { type: 'layout', layout: 'strip-1' },
    { type: 'titleText', text: 'New' },
    { type: 'titleStyle', style: 'romantic' },
    { type: 'footerText', text: 'Bye' },
    { type: 'dateStamp', value: true },
    { type: 'frame', frame: 'film' },
    { type: 'accents', accents: 'hearts' },
  ] as const

  for (const action of actions) {
    const next = guidedReducer(start, action)
    equal(next.footerOffsetX, 5, `${action.type} keeps footer x`)
    equal(next.footerOffsetY, 6, `${action.type} keeps footer y`)
    equal(next.title.offsetX, 3, `${action.type} keeps title x`)
    equal(next.title.offsetY, 4, `${action.type} keeps title y`)
  }
})

test('reset clears the title and footer offsets', () => {
  const moved = guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'moveTitle', dx: 12, dy: 34 })
  const footerMoved = guidedReducer(moved, { type: 'moveFooter', dx: -5, dy: 8 })
  const reset = guidedReducer(footerMoved, { type: 'reset' })

  equal(reset.title.offsetX, 0)
  equal(reset.title.offsetY, 0)
  equal(reset.footerOffsetX, 0)
  equal(reset.footerOffsetY, 0)
  deepEqual(reset, DEFAULT_GUIDED_CONFIG)
})

test('reset restores the defaults', () => {
  const changed: GuidedConfig = {
    format: 'feed',
    background: 'sunset',
    layout: 'feed-1',
    title: { text: 'Hello', style: 'romantic', offsetX: 40, offsetY: 90 },
    footerText: '',
    footerOffsetX: 24,
    footerOffsetY: -16,
    dateStamp: true,
    frame: 'thin-white',
    accents: 'confetti',
  }

  deepEqual(guidedReducer(changed, { type: 'reset' }), DEFAULT_GUIDED_CONFIG)
})

test('an unknown action returns the same config object', () => {
  const next = guidedReducer(DEFAULT_GUIDED_CONFIG, { type: 'unknown' } as never)
  strictEqual(next, DEFAULT_GUIDED_CONFIG)
})

test('every layout option belongs to its format and carries a 1–8 photo count', () => {
  const defaults: Record<GuidedFormat, GuidedLayoutId> = {
    strip: 'strip-4',
    postcard: 'postcard-4',
    '5x7': '5x7-1',
    '6x8': '6x8-4',
    story: 'story-3',
    feed: 'feed-4',
  }

  for (const [id, option] of Object.entries(GUIDED_LAYOUTS)) {
    ok(
      GUIDED_FORMATS.some((format) => format.id === option.format),
      `${id} has a known format`,
    )
    ok(id.startsWith(`${option.format}-`), `${id} is named for its format`)
    ok(option.photoCount >= 1 && option.photoCount <= 8, `${id} photoCount is 1–8`)
    ok(option.label.length > 0, `${id} has a label`)
    equal(option.layout.slotBorder.style, 'none')
  }

  equal(Object.keys(GUIDED_LAYOUTS).length, 13)
  for (const format of GUIDED_FORMATS) {
    equal(GUIDED_LAYOUTS[defaults[format.id]].format, format.id, `${format.id} default layout exists`)
  }
  equal(defaults[GUIDED_LAYOUTS[DEFAULT_GUIDED_CONFIG.layout].format], DEFAULT_GUIDED_CONFIG.layout)
})

test('guided padding is proportional to the format width', () => {
  equal(GUIDED_PADDING.strip, LAYOUT_PRESETS.vertical.padding)
  equal(GUIDED_PADDING.postcard, 72)
  equal(GUIDED_PADDING['5x7'], 90)
  equal(GUIDED_PADDING['6x8'], 108)
  equal(GUIDED_PADDING.story, 65)
  equal(GUIDED_PADDING.feed, 65)
  for (const [id, option] of Object.entries(GUIDED_LAYOUTS)) {
    equal(option.layout.padding, GUIDED_PADDING[option.format], `${id} uses its format's padding`)
  }
})

test('layout presets are cloned, never shared module objects', () => {
  ok(GUIDED_LAYOUTS['strip-4'].layout !== LAYOUT_PRESETS.vertical)
  ok(GUIDED_LAYOUTS['strip-4'].layout.slotBorder !== LAYOUT_PRESETS.vertical.slotBorder)
  ok(GUIDED_LAYOUTS['strip-1'].layout !== LAYOUT_PRESETS.polaroid)
  ok(GUIDED_LAYOUTS['postcard-4'].layout !== LAYOUT_PRESETS['grid-2x2'])
  ok(GUIDED_LAYOUTS['postcard-6'].layout !== LAYOUT_PRESETS['grid-2x3'])

  deepEqual(GUIDED_LAYOUTS['strip-4'].layout, LAYOUT_PRESETS.vertical)
  deepEqual(GUIDED_LAYOUTS['strip-5'].layout, {
    type: 'custom', columns: 1, rows: 5, gap: 10, padding: 36,
    slotAspectRatio: 16 / 9, slotCornerRadius: 0,
    slotBorder: { color: '#111827', width: 0, style: 'none' },
  })
})

test('option tables cover the curated choices', () => {
  equal(GUIDED_BACKGROUNDS.length, 7)
  deepEqual(GUIDED_BACKGROUNDS.map((item) => item.id), ['white', 'cream', 'blush', 'sage', 'noir', 'sunset', 'dots'])
  deepEqual(GUIDED_BACKGROUNDS.map((item) => item.background.type), ['solid', 'solid', 'solid', 'solid', 'solid', 'gradient', 'pattern'])

  deepEqual(Object.keys(GUIDED_TITLE_STYLES), ['classic', 'romantic', 'handwritten'])
  deepEqual(GUIDED_TITLE_STYLES.classic, { label: 'Classic', font: 'Inter', size: 34, weight: 600, letterSpacing: 8 })
  deepEqual(GUIDED_TITLE_STYLES.romantic, { label: 'Romantic', font: 'Playfair Display', size: 40, weight: 500, letterSpacing: 0 })
  deepEqual(GUIDED_TITLE_STYLES.handwritten, { label: 'Handwritten', font: 'Caveat', size: 48, weight: 600, letterSpacing: 0 })

  deepEqual(Object.keys(GUIDED_FRAMES), ['none', 'thin-white', 'double-brass', 'film'])
  deepEqual(GUIDED_FRAMES['double-brass'], { style: 'double', color: '#C9A227', width: 12, cornerRadius: 4 })

  deepEqual(GUIDED_ACCENTS.map((item) => item.id), ['none', 'confetti', 'hearts'])
})
