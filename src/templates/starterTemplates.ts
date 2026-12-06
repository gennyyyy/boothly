/**
 * Six prebuilt strip designs. Everything is plain data: photo slots come from
 * `syncSlots` (so the `photoCount === slot count` invariant holds), decorative
 * elements sit above them with `DECOR_Z`, and every footer keeps the brand token so
 * the compositor resolves it — no literal brand name lives here.
 *
 * Thumbnails are `null`: the library renders them live (see `TemplateThumbnail`), so a
 * starter never stores a dataURL.
 */

import { BRAND_TOKEN } from '../config/brand.ts'
import { LAYOUT_PRESETS, suggestedPhotoCount, syncSlots } from '../lib/layouts.ts'
import type {
  BackgroundDesign,
  DesignElement,
  FrameDesign,
  LayoutConfig,
  ShapeProps,
  SlotBorder,
  StripDesign,
  Template,
  TextProps,
} from '../types/design.ts'

const CREATED_AT = '2026-12-07T12:00:00.000Z'

/** Photo slots get zIndex 0..n-1 from `syncSlots`; decorations paint above them. */
const DECOR_Z = 100

type TextPatch = Partial<Omit<TextProps, 'text'>> & { text: string }
type ShapePatch = Partial<ShapeProps> & { shape: ShapeProps['shape'] }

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
  rotation: 0,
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

const presetLayout = (type: 'vertical' | 'grid-2x2', patch: LayoutPatch): LayoutConfig => ({
  ...LAYOUT_PRESETS[type],
  ...patch,
  slotBorder: { ...LAYOUT_PRESETS[type].slotBorder, ...patch.slotBorder },
})

interface StarterSpec {
  id: string
  name: string
  layout: LayoutConfig
  design: Omit<StripDesign, 'elements'>
  /** Decorative elements placed relative to the top edge of the first photo slot. */
  decorate: (slotTop: number) => DesignElement[]
}

function starter(spec: StarterSpec): Template {
  const synced = syncSlots(
    { ...spec.design, elements: [] },
    spec.layout,
    suggestedPhotoCount(spec.layout),
  )
  const slotTop = Math.min(
    ...synced.elements.filter((element) => element.type === 'photoSlot').map((slot) => slot.y),
  )
  return {
    id: spec.id,
    name: spec.name,
    layout: spec.layout,
    design: { ...synced, elements: [...synced.elements, ...spec.decorate(slotTop)] },
    thumbnail: null,
    createdAt: CREATED_AT,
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

export const STARTER_TEMPLATES: readonly Template[] = [
  starter({
    id: 'starter-minimal',
    name: 'Minimal',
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
]

const STARTER_OBJECTS = new Set(STARTER_TEMPLATES)

/**
 * True only for the six module objects above — a saved duplicate (or an imported copy
 * that reuses a starter id) is a normal user template and stays editable.
 */
export const isStarterTemplate = (template: Template): boolean => STARTER_OBJECTS.has(template)
