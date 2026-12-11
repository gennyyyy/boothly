/**
 * Prebuilt starter designs. Everything is plain data: photo slots come from
 * `syncSlots` (so a template's slot count is its photo count), decorative
 * elements sit above them with `DECOR_Z`, and every footer keeps the brand token so
 * the compositor resolves it — no literal brand name lives here.
 *
 * Thumbnails are `null`: the library renders them live (see `TemplateThumbnail`), so a
 * starter never stores a dataURL.
 */

import { BRAND_TOKEN } from '../config/brand.ts'
import { footerMetrics } from '../lib/geometry.ts'
import { LAYOUT_PRESETS, suggestedPhotoCount, syncSlots } from '../lib/layouts.ts'
import type {
  BackgroundDesign,
  DesignElement,
  FilterId,
  FrameDesign,
  LayoutConfig,
  LayoutType,
  ShapeProps,
  SlotBorder,
  StripDesign,
  Template,
  TemplatePackRef,
  TextProps,
} from '../types/design.ts'

const CREATED_AT = '2026-12-07T12:00:00.000Z'

/** Every current starter belongs to the first merchandising pack. */
const CLASSICS_PACK: TemplatePackRef = { id: 'classics', name: 'Classics', order: 0 }

/** Format plays (non-strip output shapes) share their own pack. */
const FORMATS_PACK: TemplatePackRef = { id: 'formats', name: 'Formats', order: 3 }

/** Trend packs from the 2026 template research (mono glam, scrapbook). */
const MONO_GLAM_PACK: TemplatePackRef = { id: 'mono-glam', name: 'Monochrome Glam', order: 1 }
const SCRAPBOOK_PACK: TemplatePackRef = { id: 'scrapbook', name: 'Scrapbook', order: 2 }

/** Occasions share a pack: quinceañera, art deco, newsprint, weddings, graduation. */
const OCCASIONS_PACK: TemplatePackRef = { id: 'occasions', name: 'Occasions', order: 4 }

/** Photo slots get zIndex 0..n-1 from `syncSlots`; decorations paint above them. */
const DECOR_Z = 100

type TextPatch = Partial<Omit<TextProps, 'text'>> & { text: string }
type ShapePatch = Partial<ShapeProps> & { shape: ShapeProps['shape']; rotation?: number }

const text = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  patch: TextPatch,
): DesignElement => ({
  id,
  type: 'text',
  x: Math.round(x),
  y: Math.round(y),
  width: Math.round(width),
  height: Math.round(height),
  rotation: 0,
  zIndex: DECOR_Z,
  locked: false,
  props: {
    text: patch.text,
    font: patch.font ?? 'Inter',
    size: patch.size ?? 36,
    color: patch.color ?? '#111827',
    weight: patch.weight ?? 600,
    align: patch.align ?? 'center',
    letterSpacing: patch.letterSpacing ?? 0,
    outline: patch.outline ?? null,
    shadow: patch.shadow ?? null,
  },
})

const shape = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  patch: ShapePatch,
): DesignElement => ({
  id,
  type: 'shape',
  x: Math.round(x),
  y: Math.round(y),
  width: Math.round(width),
  height: Math.round(height),
  rotation: patch.rotation ?? 0,
  zIndex: DECOR_Z,
  locked: false,
  props: {
    shape: patch.shape,
    fill: patch.fill ?? 'none',
    stroke: patch.stroke ?? 'none',
    strokeWidth: patch.strokeWidth ?? 0,
    cornerRadius: patch.cornerRadius ?? 0,
  },
})

const sticker = (
  id: string,
  x: number,
  y: number,
  size: number,
  emoji: string,
): DesignElement => ({
  id,
  type: 'sticker',
  x: Math.round(x),
  y: Math.round(y),
  width: size,
  height: size,
  rotation: 0,
  zIndex: DECOR_Z,
  locked: false,
  props: { emoji, src: null },
})

const frame = (patch: Partial<FrameDesign> = {}): FrameDesign => ({
  style: 'none',
  color: '#111827',
  width: 0,
  cornerRadius: 0,
  ...patch,
})

type LayoutPatch = Omit<Partial<LayoutConfig>, 'slotBorder'> & { slotBorder?: Partial<SlotBorder> }

const presetLayout = (type: LayoutType, patch: LayoutPatch): LayoutConfig => ({
  ...LAYOUT_PRESETS[type],
  ...patch,
  slotBorder: { ...LAYOUT_PRESETS[type].slotBorder, ...patch.slotBorder },
})

interface StarterSpec {
  id: string
  name: string
  layout: LayoutConfig
  design: Omit<StripDesign, 'elements'>
  /** Authored slot count when it differs from the layout preset's suggestion. */
  photoCount?: number
  /**
   * Decorative elements placed relative to the top edge of the first photo slot.
   * `slots` is the synced design's `photoSlot` elements, so decor can straddle slot edges.
   */
  decorate: (slotTop: number, slots: DesignElement[]) => DesignElement[]
  tags: readonly string[]
  recommendedFilter: FilterId | null
  pack: TemplatePackRef
}

function starter(spec: StarterSpec): Template {
  const synced = syncSlots(
    { ...spec.design, elements: [] },
    spec.layout,
    spec.photoCount ?? suggestedPhotoCount(spec.layout),
  )
  const slots = synced.elements.filter((element) => element.type === 'photoSlot')
  const slotTop = Math.min(...slots.map((slot) => slot.y))
  return {
    id: spec.id,
    name: spec.name,
    layout: spec.layout,
    design: { ...synced, elements: [...synced.elements, ...spec.decorate(slotTop, slots)] },
    thumbnail: null,
    createdAt: CREATED_AT,
    tags: spec.tags,
    recommendedFilter: spec.recommendedFilter,
    pack: spec.pack,
  }
}

const base = (
  canvasWidth: number,
  canvasHeight: number,
  background: BackgroundDesign,
  frameDesign: FrameDesign,
  dateStamp: boolean,
): Omit<StripDesign, 'elements'> => ({
  canvasWidth,
  canvasHeight,
  background,
  frame: frameDesign,
  footerText: BRAND_TOKEN,
  dateStamp,
})

/** Bottom of the Twin Strip column: the 1200×1800 canvas minus its footer + date band. */
const TWIN_STRIP_BOTTOM = 1800 - footerMetrics(1200, 1800, 60, true, true).clearance

/** One paper "tape" strip straddling each slot's top edge, tilt alternating −10° / 8°. */
const scrapbookTape = (slots: DesignElement[], prefix: string): DesignElement[] =>
  slots.map((slot, index) =>
    shape(`${prefix}-tape-${index}`, slot.x + slot.width / 2 - 45, slot.y - 13, 90, 26, {
      shape: 'rect',
      fill: '#FCFBF7',
      // 350° is the planned −10° tilt; the storage validator bounds rotation to 0–360.
      rotation: index % 2 === 0 ? 350 : 8,
    }),
  )

/** Handwritten title, doodle cluster and three margin stickers shared by both variants. */
const scrapbookTrim = (slotTop: number, flowerY: number): DesignElement[] => [
  text('scrapbook-title', 0, slotTop - 66, 1200, 56, {
    text: 'the good bits',
    font: 'Caveat',
    size: 58,
    weight: 600,
    color: '#3F3A33',
  }),
  shape('scrapbook-star', 372, slotTop - 56, 28, 28, { shape: 'star', fill: '#C2410C' }),
  shape('scrapbook-heart', 796, slotTop - 52, 24, 24, { shape: 'heart', fill: '#1F6F5C' }),
  shape('scrapbook-rule', 150, slotTop - 42, 120, 2, {
    shape: 'line',
    stroke: '#1F6F5C',
    strokeWidth: 2,
  }),
  sticker('scrapbook-clip', 20, slotTop - 58, 36, '📎'),
  sticker('scrapbook-scissors', 1144, slotTop - 58, 36, '✂️'),
  sticker('scrapbook-flower', 1136, flowerY, 40, '🌼'),
]

export const STARTER_TEMPLATES: readonly Template[] = [
  starter({
    id: 'starter-minimal',
    name: 'Minimal',
    tags: ['occasion:wedding', 'trend:minimal', 'format:strip-2x6', 'palette:clean'],
    recommendedFilter: null,
    pack: CLASSICS_PACK,
    layout: presetLayout('vertical', { padding: 56, gap: 10 }),
    design: base(600, 1800, { type: 'solid', color: '#ffffff' }, frame(), false),
    decorate: (top) => [
      text('minimal-title', 56, top - 82, 488, 48, {
        text: 'MEMORIES',
        size: 34,
        weight: 600,
        letterSpacing: 8,
        color: '#111827',
      }),
      shape('minimal-rule', 240, top - 22, 120, 2, {
        shape: 'line',
        stroke: '#111827',
        strokeWidth: 2,
      }),
    ],
  }),

  starter({
    id: 'starter-retro-film',
    name: 'Retro Film',
    tags: ['occasion:wedding', 'trend:analog', 'format:strip-2x6', 'palette:warm'],
    recommendedFilter: 'warm',
    pack: CLASSICS_PACK,
    layout: presetLayout('vertical', { padding: 70, gap: 6 }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#f4ecd8' },
      frame({ style: 'film', color: '#292524', width: 46 }),
      true,
    ),
    decorate: (top) => [
      text('retro-title', 70, top - 92, 460, 56, {
        text: 'GOOD TIMES',
        font: 'Bebas Neue',
        size: 46,
        weight: 400,
        letterSpacing: 5,
        color: '#292524',
      }),
      shape('retro-rule', 210, top - 26, 180, 2, {
        shape: 'line',
        stroke: '#b45309',
        strokeWidth: 3,
      }),
    ],
  }),

  starter({
    id: 'starter-kawaii',
    name: 'Kawaii',
    tags: ['occasion:birthday', 'trend:kawaii', 'format:strip-2x6', 'palette:pastel'],
    recommendedFilter: null,
    pack: CLASSICS_PACK,
    layout: presetLayout('vertical', {
      padding: 64,
      gap: 12,
      slotCornerRadius: 18,
      slotBorder: { color: '#f472b6', width: 3, style: 'solid' },
    }),
    design: base(
      600,
      1800,
      { type: 'pattern', pattern: 'dots', fg: '#fbcfe8', bg: '#fff1f6', size: 28 },
      frame({ style: 'dashed', color: '#ec4899', width: 8, cornerRadius: 28 }),
      false,
    ),
    decorate: (top) => [
      text('kawaii-title', 64, top - 118, 472, 84, {
        text: 'happy day',
        font: 'Caveat',
        size: 64,
        weight: 600,
        letterSpacing: 1,
        color: '#be185d',
      }),
      sticker('kawaii-flower', 64, top - 134, 56, '🌸'),
      sticker('kawaii-star', 484, top - 126, 52, '⭐'),
    ],
  }),

  starter({
    id: 'starter-wedding',
    name: 'Wedding',
    tags: ['occasion:wedding', 'trend:romantic', 'format:strip-2x6', 'palette:cream'],
    recommendedFilter: null,
    pack: CLASSICS_PACK,
    layout: presetLayout('vertical', { padding: 80, gap: 14 }),
    design: base(
      600,
      1800,
      {
        type: 'gradient',
        angle: 180,
        stops: [
          { offset: 0, color: '#fdf8ef' },
          { offset: 1, color: '#f1e3cd' },
        ],
      },
      frame({ style: 'double', color: '#b08d57', width: 16, cornerRadius: 8 }),
      true,
    ),
    decorate: (top) => [
      text('wedding-title', 80, top - 124, 440, 64, {
        text: 'together',
        font: 'Playfair Display',
        size: 52,
        weight: 400,
        letterSpacing: 3,
        color: '#8a6d3b',
      }),
      shape('wedding-heart', 289, top - 54, 22, 20, {
        shape: 'heart',
        fill: '#c9a227',
      }),
      text('wedding-subtitle', 80, top - 30, 440, 22, {
        text: 'THE BEGINNING',
        size: 16,
        weight: 400,
        letterSpacing: 6,
        color: '#a18763',
      }),
    ],
  }),

  starter({
    id: 'starter-party',
    name: 'Party',
    tags: ['occasion:birthday', 'trend:celebration', 'format:square', 'palette:jewel'],
    recommendedFilter: null,
    pack: CLASSICS_PACK,
    layout: presetLayout('grid-2x2', { padding: 80, gap: 12, slotCornerRadius: 16 }),
    design: base(
      1200,
      1200,
      {
        type: 'gradient',
        angle: 135,
        stops: [
          { offset: 0, color: '#fb923c' },
          { offset: 0.55, color: '#ec4899' },
          { offset: 1, color: '#8b5cf6' },
        ],
      },
      frame({ style: 'solid', color: '#ffffff', width: 20 }),
      false,
    ),
    decorate: (top) => [
      text('party-title', 0, top - 72, 1200, 64, {
        text: "LET'S PARTY",
        font: 'Fredoka',
        size: 60,
        weight: 700,
        letterSpacing: 8,
        color: '#ffffff',
      }),
      shape('party-star-left', 40, top - 60, 44, 44, { shape: 'star', fill: '#fde047' }),
      shape('party-star-right', 1116, top - 60, 44, 44, { shape: 'star', fill: '#22d3ee' }),
    ],
  }),

  starter({
    id: 'starter-dark',
    name: 'Dark Mode',
    tags: ['occasion:party', 'trend:nightlife', 'format:strip-2x6', 'palette:noir'],
    recommendedFilter: null,
    pack: CLASSICS_PACK,
    layout: presetLayout('vertical', { padding: 44, gap: 8, slotCornerRadius: 8 }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#0b0f19' },
      frame({ style: 'solid', color: '#1f2937', width: 4 }),
      true,
    ),
    decorate: (top) => [
      text('dark-title', 44, top - 73, 512, 44, {
        text: 'AFTER DARK',
        font: 'Poppins',
        size: 32,
        weight: 600,
        letterSpacing: 10,
        color: '#e2e8f0',
      }),
      shape('dark-rule', 200, top - 19, 200, 2, {
        shape: 'line',
        stroke: '#22d3ee',
        strokeWidth: 3,
      }),
      sticker('dark-moon', 500, top - 73, 46, '🌙'),
    ],
  }),

  // --- Format plays (pack: Formats): print shapes beyond the 2×6 strip. ---

  starter({
    id: 'starter-twin-strip',
    name: 'Twin Strip',
    tags: ['format:cut-sheet', 'format:strip-2x6', 'audience:couples'],
    recommendedFilter: null,
    pack: FORMATS_PACK,
    layout: presetLayout('custom', {
      columns: 2,
      rows: 4,
      gap: 44,
      padding: 60,
      slotAspectRatio: 1.4,
    }),
    design: base(1200, 1800, { type: 'solid', color: '#FFFFFF' }, frame(), true),
    decorate: (top) => [
      // A 1px rect, not a line: lines only draw horizontally at rotation 0.
      shape('twin-cut-line', 599, top, 1, TWIN_STRIP_BOTTOM - top, {
        shape: 'rect',
        fill: '#9CA3AF',
      }),
      text('twin-cut-top', 578, top - 26, 44, 18, {
        text: 'CUT',
        size: 14,
        weight: 500,
        letterSpacing: 2,
        color: '#9CA3AF',
      }),
      text('twin-cut-bottom', 578, TWIN_STRIP_BOTTOM + 6, 44, 18, {
        text: 'CUT',
        size: 14,
        weight: 500,
        letterSpacing: 2,
        color: '#9CA3AF',
      }),
    ],
  }),

  starter({
    id: 'starter-five-up',
    name: 'Five Up',
    photoCount: 5,
    tags: ['format:strip-2x6', 'trend:analog', 'palette:warm'],
    recommendedFilter: 'warm',
    pack: FORMATS_PACK,
    layout: presetLayout('vertical', {
      rows: 5,
      gap: 10,
      padding: 36,
      slotAspectRatio: 16 / 9,
    }),
    design: base(
      600,
      1800,
      {
        type: 'gradient',
        angle: 180,
        stops: [
          { offset: 0, color: '#F6E7D8' },
          { offset: 1, color: '#EBC9B4' },
        ],
      },
      frame({ style: 'solid', color: '#7C4A32', width: 3 }),
      false,
    ),
    decorate: (top) => [
      text('five-title', 36, top - 96, 528, 64, {
        text: 'five of us',
        font: 'Caveat',
        size: 46,
        weight: 600,
        letterSpacing: 1,
        color: '#5B3A29',
      }),
      shape('five-rule', 210, top - 24, 180, 2, {
        shape: 'line',
        stroke: '#7C4A32',
        strokeWidth: 2,
      }),
    ],
  }),

  starter({
    id: 'starter-contact-sheet',
    name: 'Contact Sheet',
    tags: ['format:contact-sheet', 'trend:analog', 'palette:warm'],
    recommendedFilter: 'warm',
    pack: FORMATS_PACK,
    layout: presetLayout('custom', {
      columns: 2,
      rows: 4,
      gap: 16,
      padding: 56,
      slotAspectRatio: 1.5,
    }),
    design: base(1200, 1800, { type: 'solid', color: '#F2EDE4' }, frame(), false),
    decorate: (top) => [
      text('contact-title', 56, top - 96, 1088, 40, {
        text: 'ROLL 36 · 400',
        font: 'Bebas Neue',
        size: 30,
        weight: 400,
        letterSpacing: 6,
        color: '#1C1C1C',
      }),
      text('contact-frames', 56, top - 40, 1088, 16, {
        text: '12A · 13 · 14 · 15',
        size: 12,
        weight: 400,
        letterSpacing: 2,
        color: '#6B6B6B',
      }),
    ],
  }),

  starter({
    id: 'starter-wide-room',
    name: 'Wide Room',
    tags: ['format:postcard-4x6', 'trend:editorial', 'palette:neutral'],
    recommendedFilter: 'warm',
    pack: FORMATS_PACK,
    layout: presetLayout('custom', {
      columns: 3,
      rows: 1,
      gap: 24,
      padding: 72,
      slotAspectRatio: 0.8,
    }),
    design: base(1800, 1200, { type: 'solid', color: '#EDE7DD' }, frame(), true),
    decorate: (top) => [
      text('wide-title', 72, top - 100, 1656, 44, {
        text: 'THE EVENING',
        size: 30,
        weight: 600,
        letterSpacing: 12,
        color: '#2B2B2B',
      }),
      shape('wide-rule', 790, top - 40, 220, 2, {
        shape: 'line',
        stroke: '#8A6D3B',
        strokeWidth: 2,
      }),
    ],
  }),

  starter({
    id: 'starter-story',
    name: 'Story',
    photoCount: 2,
    tags: ['format:story-9x16', 'trend:social', 'palette:pastel'],
    recommendedFilter: 'none',
    pack: FORMATS_PACK,
    layout: presetLayout('vertical', {
      rows: 2,
      gap: 14,
      padding: 72,
      slotAspectRatio: 1.5,
    }),
    design: base(
      1080,
      1920,
      {
        type: 'gradient',
        angle: 200,
        stops: [
          { offset: 0, color: '#FFF1E6' },
          { offset: 1, color: '#FFE4E6' },
        ],
      },
      frame(),
      true,
    ),
    decorate: (top) => [
      text('story-handle', 72, top - 92, 936, 44, {
        text: '@YOURBOOTH',
        font: 'Poppins',
        size: 30,
        weight: 600,
        letterSpacing: 6,
        color: '#57534E',
      }),
    ],
  }),

  starter({
    id: 'starter-four-cut',
    name: 'Four Cut',
    tags: ['format:strip-2x6', 'trend:korean-4cut', 'palette:clean'],
    recommendedFilter: 'none',
    pack: FORMATS_PACK,
    layout: presetLayout('vertical', {
      gap: 8,
      padding: 110,
      slotAspectRatio: 1,
      slotBorder: { color: '#E5E5E5', width: 1, style: 'solid' },
    }),
    design: base(600, 1800, { type: 'solid', color: '#FFFFFF' }, frame(), false),
    decorate: (top) => [
      text('four-cut-title', 110, top - 50, 380, 24, {
        text: 'FOUR CUT',
        size: 18,
        weight: 600,
        letterSpacing: 8,
        color: '#111827',
      }),
    ],
  }),

  // --- Trend packs from the 2026 template research: Monochrome Glam and Scrapbook. ---

  starter({
    id: 'starter-mono-glam',
    name: 'Monochrome Glam',
    tags: ['occasion:corporate', 'trend:mono', 'format:strip-2x6', 'palette:noir'],
    recommendedFilter: 'bw',
    pack: MONO_GLAM_PACK,
    layout: presetLayout('vertical', { padding: 64, gap: 10 }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#0A0A0A' },
      frame({ style: 'solid', color: '#FFFFFF', width: 3 }),
      false,
    ),
    decorate: (top) => [
      text('mono-glam-title', 64, top - 82, 472, 48, {
        text: 'STUDIO 07',
        font: 'Playfair Display',
        size: 30,
        weight: 400,
        letterSpacing: 12,
        color: '#F5F5F5',
      }),
      shape('mono-glam-rule', 240, top - 22, 120, 2, {
        shape: 'line',
        stroke: '#F5F5F5',
        strokeWidth: 2,
      }),
    ],
  }),

  starter({
    id: 'starter-scrapbook',
    name: 'Scrapbook',
    tags: ['occasion:birthday', 'trend:scrapbook', 'format:postcard-4x6', 'palette:warm'],
    recommendedFilter: 'warm',
    pack: SCRAPBOOK_PACK,
    layout: presetLayout('grid-2x2', {
      padding: 72,
      gap: 14,
      slotCornerRadius: 2,
      slotBorder: { color: '#D6C7A8', width: 1, style: 'solid' },
    }),
    design: base(1200, 1800, { type: 'solid', color: '#F7F1E3' }, frame(), false),
    decorate: (top, slots) => [...scrapbookTape(slots, 'scrapbook'), ...scrapbookTrim(top, 1706)],
  }),

  // --- Structural formats (pack: Formats): solo, print and strip shapes from the 2026 catalogue. ---

  starter({
    id: 'starter-postcard-solo',
    name: 'Postcard Solo',
    photoCount: 1,
    tags: ['format:postcard-4x6', 'trend:editorial', 'occasion:wedding', 'palette:cream'],
    recommendedFilter: 'warm',
    pack: FORMATS_PACK,
    layout: presetLayout('custom', {
      columns: 1,
      rows: 1,
      gap: 0,
      padding: 90,
      slotAspectRatio: 0.8,
      slotCornerRadius: 0,
    }),
    design: base(
      1200,
      1800,
      { type: 'solid', color: '#F7F1E3' },
      frame({ style: 'double', color: '#8A6D3B', width: 14, cornerRadius: 4 }),
      true,
    ),
    decorate: (top) => [
      text('postcard-title', 0, top - 76, 1200, 48, {
        text: 'PORTRAIT',
        font: 'Playfair Display',
        size: 40,
        letterSpacing: 10,
        color: '#8A6D3B',
      }),
      shape('postcard-rule', 520, top - 26, 160, 2, {
        shape: 'line',
        stroke: '#8A6D3B',
        strokeWidth: 2,
      }),
      text('postcard-caption', 0, 1800 - 210, 1200, 41, {
        text: 'the two of you',
        font: 'Caveat',
        size: 34,
        letterSpacing: 1,
        color: '#6B5B45',
      }),
    ],
  }),

  starter({
    id: 'starter-magazine-cover',
    name: 'Magazine Cover',
    photoCount: 1,
    tags: ['format:postcard-4x6', 'trend:magazine', 'occasion:party', 'palette:clean'],
    recommendedFilter: 'highContrast',
    pack: FORMATS_PACK,
    layout: presetLayout('custom', {
      columns: 1,
      rows: 1,
      gap: 0,
      padding: 48,
      slotAspectRatio: 0.78,
      slotCornerRadius: 0,
    }),
    design: base(1200, 1800, { type: 'solid', color: '#FFFFFF' }, frame(), false),
    decorate: () => [
      text('magazine-masthead', 0, 48, 1200, 180, {
        text: 'THE EDIT',
        font: 'Playfair Display',
        size: 150,
        weight: 600,
        letterSpacing: 6,
        color: '#111827',
      }),
      shape('magazine-rule', 60, 214, 1080, 3, {
        shape: 'line',
        stroke: '#111827',
        strokeWidth: 3,
      }),
      text('magazine-cover-line', 0, 232, 1200, 26, {
        text: 'PHOTO BOOTH EDITION',
        size: 22,
        letterSpacing: 8,
      }),
      text('magazine-issue', 0, 268, 1200, 26, {
        text: 'ISSUE 01',
        size: 22,
      }),
      shape('magazine-barcode', 1050, 1420, 96, 220, { shape: 'rect', fill: '#111827' }),
      text('magazine-price', 1040, 1660, 120, 24, {
        text: '$0.00',
        size: 20,
      }),
    ],
  }),

  starter({
    id: 'starter-trading-card',
    name: 'Trading Card',
    photoCount: 1,
    tags: ['format:trading-card', 'trend:collectible', 'occasion:party', 'palette:jewel'],
    recommendedFilter: 'highContrast',
    pack: FORMATS_PACK,
    layout: presetLayout('custom', {
      columns: 1,
      rows: 1,
      gap: 0,
      padding: 70,
      slotAspectRatio: 1,
      slotCornerRadius: 12,
    }),
    design: base(
      750,
      1050,
      { type: 'solid', color: '#0F172A' },
      frame({ style: 'solid', color: '#F59E0B', width: 18, cornerRadius: 16 }),
      false,
    ),
    decorate: () => [
      text('trading-name', 70, 84, 610, 55, {
        text: 'PLAYER ONE',
        font: 'Bebas Neue',
        size: 46,
        weight: 400,
        color: '#FDE68A',
      }),
      shape('trading-rule', 165, 148, 420, 2, {
        shape: 'line',
        stroke: '#F59E0B',
        strokeWidth: 2,
      }),
      text('trading-stat-type', 70, 830, 400, 24, {
        text: 'TYPE: STAR',
        size: 20,
        weight: 500,
        align: 'left',
        color: '#E5E7EB',
      }),
      text('trading-stat-rarity', 70, 862, 400, 24, {
        text: 'RARITY: 1/1',
        size: 20,
        weight: 500,
        align: 'left',
        color: '#E5E7EB',
      }),
      text('trading-stat-class', 70, 894, 400, 24, {
        text: 'CLASS: GUEST',
        size: 20,
        weight: 500,
        align: 'left',
        color: '#E5E7EB',
      }),
      shape('trading-gem', 590, 846, 72, 72, { shape: 'circle', fill: '#F59E0B' }),
    ],
  }),

  starter({
    id: 'starter-large-format',
    name: 'Large Format',
    photoCount: 4,
    tags: ['format:print-6x8', 'trend:classic', 'occasion:wedding', 'palette:cream'],
    recommendedFilter: 'warm',
    pack: FORMATS_PACK,
    layout: presetLayout('grid-2x2', { padding: 150, gap: 28, slotCornerRadius: 8 }),
    design: base(
      1800,
      2400,
      { type: 'solid', color: '#F4F1E8' },
      frame({ style: 'double', color: '#B08D57', width: 22, cornerRadius: 6 }),
      true,
    ),
    decorate: (top) => [
      text('large-format-title', 0, top - 110, 1800, 77, {
        text: 'THE BIG DAY',
        font: 'Playfair Display',
        size: 64,
        weight: 400,
        letterSpacing: 4,
        color: '#8A6D3B',
      }),
      shape('large-format-rule', 780, top - 34, 240, 3, {
        shape: 'line',
        stroke: '#8A6D3B',
        strokeWidth: 3,
      }),
      text('large-format-names', 0, 2400 - 320, 1800, 29, {
        text: 'NAME ONE  ·  NAME TWO',
        size: 24,
        weight: 500,
        letterSpacing: 3,
        color: '#6B5B45',
      }),
    ],
  }),

  starter({
    id: 'starter-logo-strip',
    name: 'Logo Strip',
    photoCount: 3,
    tags: ['format:strip-2x6', 'trend:corporate', 'occasion:corporate', 'palette:clean'],
    recommendedFilter: null,
    pack: FORMATS_PACK,
    layout: presetLayout('custom', {
      columns: 1,
      rows: 3,
      gap: 14,
      padding: 60,
      slotAspectRatio: 4 / 3,
      slotCornerRadius: 0,
    }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#FFFFFF' },
      frame({ style: 'solid', color: '#111827', width: 6 }),
      false,
    ),
    decorate: (top) => [
      shape('logo-strip-frame', 120, top - 140, 360, 96, {
        shape: 'rect',
        stroke: '#9CA3AF',
        strokeWidth: 2,
        cornerRadius: 8,
      }),
      text('logo-strip-name', 120, top - 104, 360, 29, {
        text: 'YOUR LOGO',
        size: 24,
        letterSpacing: 6,
        color: '#6B7280',
      }),
      text('logo-strip-event', 0, 1800 - 170, 600, 24, {
        text: 'EVENT  ·  DATE',
        size: 20,
        letterSpacing: 6,
        color: '#111827',
      }),
    ],
  }),

  starter({
    id: 'starter-two-up',
    name: 'Two Up',
    photoCount: 2,
    tags: ['format:strip-2x6', 'trend:romantic', 'occasion:wedding', 'palette:cream'],
    recommendedFilter: 'warm',
    pack: FORMATS_PACK,
    layout: presetLayout('custom', {
      columns: 1,
      rows: 2,
      gap: 24,
      padding: 80,
      slotAspectRatio: 0.75,
      slotCornerRadius: 4,
    }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#FDF8EF' },
      frame({ style: 'double', color: '#8A6D3B', width: 12, cornerRadius: 6 }),
      true,
    ),
    decorate: (top) => [
      text('two-up-title', 0, top - 88, 600, 55, {
        text: 'US TWO',
        font: 'Playfair Display',
        size: 46,
        weight: 400,
        letterSpacing: 4,
        color: '#8A6D3B',
      }),
      shape('two-up-heart', 60, top - 74, 26, 26, { shape: 'heart', fill: '#B08D57' }),
    ],
  }),

  // --- Occasion skins (pack: Occasions): six dated-occasion designs from the 2026 catalogue. ---

  starter({
    id: 'starter-quince-blush',
    name: 'Quinceañera Blush',
    tags: ['occasion:quinceanera', 'trend:floral', 'format:strip-2x6', 'palette:blush'],
    recommendedFilter: null,
    pack: OCCASIONS_PACK,
    layout: presetLayout('vertical', { padding: 66, gap: 10, slotCornerRadius: 8 }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#FDE7EF' },
      frame({ style: 'double', color: '#C9A227', width: 10, cornerRadius: 10 }),
      true,
    ),
    decorate: (top) => [
      text('quince-blush-title', 66, top - 92, 468, 53, {
        text: 'Mis Quince',
        font: 'Playfair Display',
        size: 44,
        color: '#9D174D',
      }),
      sticker('quince-blush-flower', 56, top - 104, 44, '🌸'),
      sticker('quince-blush-butterfly', 504, top - 100, 40, '🦋'),
      shape('quince-blush-rule', 230, top - 40, 140, 2, {
        shape: 'line',
        stroke: '#C9A227',
        strokeWidth: 2,
      }),
    ],
  }),

  starter({
    id: 'starter-quince-butterfly',
    name: 'Quinceañera Butterfly',
    photoCount: 3,
    tags: ['occasion:quinceanera', 'trend:floral', 'format:strip-2x6', 'palette:sage'],
    recommendedFilter: null,
    pack: OCCASIONS_PACK,
    layout: presetLayout('custom', {
      columns: 1,
      rows: 3,
      gap: 16,
      padding: 74,
      slotAspectRatio: 4 / 3,
    }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#F6FAF4' },
      frame({ style: 'double', color: '#C9A227', width: 8, cornerRadius: 8 }),
      true,
    ),
    decorate: (top) => [
      text('quince-butterfly-title', 0, top - 120, 600, 103, {
        text: 'XV',
        font: 'Bebas Neue',
        size: 86,
        weight: 400,
        color: '#9D174D',
      }),
      text('quince-butterfly-subtitle', 0, top - 36, 600, 26, {
        text: 'MIS QUINCE',
        size: 22,
        letterSpacing: 8,
        color: '#6B5B45',
      }),
      sticker('quince-butterfly-left', 58, top - 116, 36, '🦋'),
      sticker('quince-butterfly-right', 506, top - 116, 36, '🦋'),
    ],
  }),

  starter({
    id: 'starter-art-deco',
    name: 'Art Deco',
    tags: ['trend:art-deco', 'occasion:party', 'format:strip-2x6', 'palette:noir'],
    recommendedFilter: null,
    pack: OCCASIONS_PACK,
    layout: presetLayout('vertical', { padding: 58, gap: 8 }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#0B0F19' },
      frame({ style: 'solid', color: '#C9A227', width: 8 }),
      true,
    ),
    decorate: (top) => [
      text('art-deco-title', 0, top - 84, 600, 48, {
        text: 'THE GATSBY',
        font: 'Bebas Neue',
        size: 40,
        weight: 400,
        letterSpacing: 6,
        color: '#C9A227',
      }),
      shape('art-deco-rule', 200, top - 30, 200, 2, {
        shape: 'line',
        stroke: '#C9A227',
        strokeWidth: 2,
      }),
      shape('art-deco-flare-left', 60, top - 78, 120, 2, {
        shape: 'line',
        stroke: '#C9A227',
        strokeWidth: 2,
        rotation: 30,
      }),
      shape('art-deco-flare-right', 420, top - 78, 120, 2, {
        shape: 'line',
        stroke: '#C9A227',
        strokeWidth: 2,
        rotation: 330,
      }),
    ],
  }),

  starter({
    id: 'starter-newsprint',
    name: 'Newsprint',
    photoCount: 3,
    tags: ['trend:newsprint', 'occasion:wedding', 'format:postcard-4x6', 'palette:paper'],
    recommendedFilter: 'sepia',
    pack: OCCASIONS_PACK,
    layout: presetLayout('custom', {
      columns: 3,
      rows: 1,
      gap: 20,
      padding: 130,
      slotAspectRatio: 0.72,
    }),
    design: base(
      1800,
      1200,
      { type: 'solid', color: '#E9E1CE' },
      frame({ style: 'solid', color: '#141210', width: 4 }),
      true,
    ),
    decorate: () => [
      text('newsprint-masthead', 0, 36, 1800, 106, {
        text: 'THE DAILY',
        font: 'Playfair Display',
        size: 88,
        color: '#141210',
      }),
      shape('newsprint-rule', 120, 146, 1560, 4, {
        shape: 'line',
        stroke: '#141210',
        strokeWidth: 4,
      }),
      shape('newsprint-hairline', 120, 156, 1560, 1, {
        shape: 'line',
        stroke: '#141210',
        strokeWidth: 1,
      }),
      text('newsprint-caption-edition', 120, 884, 1560, 22, {
        text: 'PHOTO BOOTH EDITION  ·  VOL. I  ·  NO. 01',
        size: 18,
        color: '#141210',
      }),
      text('newsprint-caption-print', 120, 910, 1560, 22, {
        text: 'PRINTED IN SEPIA  ·  CUT ALONG THE HAIRLINE',
        size: 18,
        color: '#141210',
      }),
      text('newsprint-caption-date', 120, 936, 1560, 22, {
        text: 'SATURDAY EDITION  ·  PRICE $0.00',
        size: 18,
        color: '#141210',
      }),
    ],
  }),

  starter({
    id: 'starter-sage-wedding',
    name: 'Sage Wedding',
    tags: ['occasion:wedding', 'trend:botanical', 'format:postcard-4x6', 'palette:sage'],
    recommendedFilter: 'warm',
    pack: OCCASIONS_PACK,
    layout: presetLayout('grid-2x2', { padding: 104, gap: 20, slotCornerRadius: 2 }),
    design: base(
      1200,
      1800,
      { type: 'solid', color: '#DDE3D5' },
      frame({ style: 'double', color: '#556B4F', width: 10, cornerRadius: 4 }),
      true,
    ),
    decorate: (top) => [
      text('sage-title', 0, top - 88, 1200, 53, {
        text: 'Ava & Noah',
        font: 'Playfair Display',
        size: 44,
        color: '#3F4A3A',
      }),
      sticker('sage-leaf', 1120, top - 96, 48, '🌿'),
      shape('sage-rule', 510, top - 32, 180, 2, {
        shape: 'line',
        stroke: '#556B4F',
        strokeWidth: 2,
      }),
    ],
  }),

  starter({
    id: 'starter-graduation',
    name: 'Graduation',
    tags: ['occasion:graduation', 'trend:celebration', 'format:strip-2x6', 'palette:noir'],
    recommendedFilter: null,
    pack: OCCASIONS_PACK,
    layout: presetLayout('vertical', { padding: 62, gap: 10 }),
    design: base(
      600,
      1800,
      { type: 'solid', color: '#0B0F19' },
      frame({ style: 'solid', color: '#C9A227', width: 8 }),
      true,
    ),
    decorate: (top) => [
      text('graduation-title', 0, top - 86, 600, 46, {
        text: 'CLASS OF 2027',
        font: 'Bebas Neue',
        size: 38,
        weight: 400,
        letterSpacing: 4,
        color: '#FDE68A',
      }),
      sticker('graduation-cap', 60, top - 100, 44, '🎓'),
      shape('graduation-confetti-1', 500, top - 96, 10, 10, {
        shape: 'circle',
        fill: '#C9A227',
      }),
      shape('graduation-confetti-2', 524, top - 96, 10, 10, {
        shape: 'circle',
        fill: '#C9A227',
      }),
      shape('graduation-confetti-3', 548, top - 96, 10, 10, {
        shape: 'circle',
        fill: '#C9A227',
      }),
      shape('graduation-confetti-4', 572, top - 96, 10, 10, {
        shape: 'circle',
        fill: '#C9A227',
      }),
      shape('graduation-rule', 220, top - 34, 160, 2, {
        shape: 'line',
        stroke: '#C9A227',
        strokeWidth: 2,
      }),
    ],
  }),

]

const STARTER_OBJECTS = new Set(STARTER_TEMPLATES)

/**
 * True only for the module objects above — a saved duplicate (or an imported copy
 * that reuses a starter id) is a normal user template and stays editable.
 */
export const isStarterTemplate = (template: Template): boolean => STARTER_OBJECTS.has(template)
