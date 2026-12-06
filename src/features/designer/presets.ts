/**
 * "Quick add" presets: ordinary design elements with cozy, ready-made styling, so a
 * non-technical user can decorate a strip without touching the raw element editors.
 *
 * Pure data + factories: no DOM, no store. Placement is centered with a slight stagger
 * for repeated adds, clamped to the canvas, and every element lands above the current
 * zIndex so it is visible immediately.
 */

import { BRAND_TOKEN, resolveBrandTokens } from '../../config/brand.ts'
import { newId } from '../../lib/id.ts'
import type {
  DesignElement,
  ShapeProps,
  StripDesign,
  TextProps,
} from '../../types/design.ts'

export type PresetCategory = 'text' | 'sticker' | 'shape'

export interface PresetSwatchText {
  kind: 'text'
  text: string
  font: string
  size: number
  weight: number
  color: string
  letterSpacing: number
}

export interface PresetSwatchEmoji {
  kind: 'emoji'
  emoji: string
}

export interface PresetSwatchShape {
  kind: 'shape'
  shape: ShapeProps['shape']
  fill: string
  stroke: string
  strokeWidth: number
}

export type PresetSwatch = PresetSwatchText | PresetSwatchEmoji | PresetSwatchShape

export interface ElementPreset {
  id: string
  label: string
  category: PresetCategory
  /** Styling the gallery renders as the tile preview (never drawn on the canvas). */
  swatch: PresetSwatch
  create: (design: StripDesign, now?: Date) => DesignElement
}

/** Placement stagger step and wrap, per the "add several presets" UX. */
const STAGGER = 16
const STAGGER_CYCLE = 5
/** Presets always paint above existing elements. */
const Z_OFFSET = 10

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

const maxZIndex = (elements: readonly DesignElement[]): number =>
  elements.reduce((max, element) => Math.max(max, element.zIndex), 0)

/** Photo slots are structural; only decorative elements push the next preset along. */
const decorationCount = (design: StripDesign): number =>
  design.elements.filter((element) => element.type !== 'photoSlot').length

interface Placement {
  x: number
  y: number
  width: number
  height: number
}

const place = (design: StripDesign, width: number, height: number): Placement => {
  const offset = (decorationCount(design) % STAGGER_CYCLE) * STAGGER
  const centerX = Math.round((design.canvasWidth - width) / 2 + offset)
  const centerY = Math.round((design.canvasHeight - height) / 2 + offset)
  return {
    x: clamp(centerX, 0, Math.max(0, design.canvasWidth - width)),
    y: clamp(centerY, 0, Math.max(0, design.canvasHeight - height)),
    width,
    height,
  }
}

const elementBase = (design: StripDesign, width: number, height: number) => ({
  id: newId(),
  ...place(design, width, height),
  rotation: 0,
  zIndex: maxZIndex(design.elements) + Z_OFFSET,
  locked: false,
})

interface TextSpec {
  text: (now?: Date) => string
  /** Static sample for the gallery tile (tokens already resolved). */
  swatchText: string
  font: string
  size: number
  weight: number
  color: string
  letterSpacing: number
}

function textElement(design: StripDesign, spec: TextSpec, now?: Date): DesignElement {
  const props: TextProps = {
    text: spec.text(now),
    font: spec.font,
    size: spec.size,
    color: spec.color,
    weight: spec.weight,
    align: 'center',
    letterSpacing: spec.letterSpacing,
    outline: null,
    shadow: null,
  }
  // Text boxes span ~80% of the canvas, like the raw text tool.
  const width = Math.round(design.canvasWidth * 0.8)
  const height = Math.round(spec.size * 1.5)
  return {
    ...elementBase(design, width, height),
    type: 'text',
    props,
  }
}

const textPreset = (id: string, label: string, spec: TextSpec): ElementPreset => ({
  id,
  label,
  category: 'text',
  swatch: {
    kind: 'text',
    text: spec.swatchText,
    font: spec.font,
    size: spec.size,
    weight: spec.weight,
    color: spec.color,
    letterSpacing: spec.letterSpacing,
  },
  create: (design, now) => textElement(design, spec, now),
})

const stickerSize = (design: StripDesign): number =>
  Math.round(clamp(Math.min(design.canvasWidth, design.canvasHeight) * 0.12, 72, 144))

const stickerPreset = (id: string, label: string, emoji: string): ElementPreset => ({
  id,
  label,
  category: 'sticker',
  swatch: { kind: 'emoji', emoji },
  create: (design) => {
    const size = stickerSize(design)
    return {
      ...elementBase(design, size, size),
      type: 'sticker',
      props: { emoji, src: null },
    }
  },
})

const shapePreset = (
  id: string,
  label: string,
  width: number,
  height: number,
  props: ShapeProps,
): ElementPreset => ({
  id,
  label,
  category: 'shape',
  swatch: {
    kind: 'shape',
    shape: props.shape,
    fill: props.fill,
    stroke: props.stroke,
    strokeWidth: props.strokeWidth,
  },
  create: (design) => ({
    ...elementBase(design, width, height),
    type: 'shape',
    props,
  }),
})

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** `December 7, 2026` — fixed ordering so the preset is locale-independent and testable. */
export const formatPresetDate = (date: Date = new Date()): string =>
  `${MONTHS[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`

const INK = '#3F2630'
const ACCENT = '#C81E4A'
const MUTED = '#845C6B'
const PETAL = '#F7BFD2'

const STICKER_EMOJI: readonly { id: string; label: string; emoji: string }[] = [
  { id: 'sticker-hearts', label: 'Hearts', emoji: '💕' },
  { id: 'sticker-star', label: 'Star', emoji: '⭐' },
  { id: 'sticker-sparkles', label: 'Sparkles', emoji: '✨' },
  { id: 'sticker-blossom', label: 'Blossom', emoji: '🌸' },
  { id: 'sticker-moon', label: 'Moon', emoji: '🌙' },
  { id: 'sticker-camera', label: 'Camera', emoji: '📸' },
  { id: 'sticker-confetti', label: 'Confetti', emoji: '🎉' },
  { id: 'sticker-bow', label: 'Bow', emoji: '🎀' },
]

export const ELEMENT_PRESETS: readonly ElementPreset[] = [
  textPreset('text-title', 'Title', {
    text: () => 'Your title',
    swatchText: 'Your title',
    font: 'Fredoka',
    size: 64,
    weight: 600,
    color: INK,
    letterSpacing: 0,
  }),
  textPreset('text-elegant', 'Elegant heading', {
    text: () => 'A lovely day',
    swatchText: 'A lovely day',
    font: 'Playfair Display',
    size: 60,
    weight: 500,
    color: INK,
    letterSpacing: 0,
  }),
  textPreset('text-handwritten', 'Handwritten note', {
    text: () => 'so much fun!',
    swatchText: 'so much fun!',
    font: 'Caveat',
    size: 56,
    weight: 600,
    color: ACCENT,
    letterSpacing: 0,
  }),
  textPreset('text-caption', 'Caption', {
    text: () => 'a little memory',
    swatchText: 'a little memory',
    font: 'Inter',
    size: 28,
    weight: 400,
    color: MUTED,
    letterSpacing: 0,
  }),
  textPreset('text-signature', 'Signature (app name)', {
    text: () => BRAND_TOKEN,
    swatchText: resolveBrandTokens(BRAND_TOKEN),
    font: 'Inter',
    size: 24,
    weight: 600,
    color: INK,
    letterSpacing: 3,
  }),
  textPreset('text-date', "Today's date", {
    text: (now) => formatPresetDate(now),
    swatchText: formatPresetDate(),
    font: 'Inter',
    size: 24,
    weight: 400,
    color: MUTED,
    letterSpacing: 2,
  }),
  ...STICKER_EMOJI.map(({ id, label, emoji }) => stickerPreset(id, label, emoji)),
  shapePreset('shape-tag', 'Tag', 220, 84, {
    shape: 'rect',
    fill: PETAL,
    stroke: 'none',
    strokeWidth: 0,
    cornerRadius: 42,
  }),
  shapePreset('shape-divider', 'Divider', 320, 4, {
    shape: 'line',
    fill: 'none',
    stroke: ACCENT,
    strokeWidth: 4,
    cornerRadius: 0,
  }),
  shapePreset('shape-heart', 'Heart', 120, 110, {
    shape: 'heart',
    fill: ACCENT,
    stroke: 'none',
    strokeWidth: 0,
    cornerRadius: 0,
  }),
  shapePreset('shape-star', 'Star burst', 110, 110, {
    shape: 'star',
    fill: PETAL,
    stroke: ACCENT,
    strokeWidth: 3,
    cornerRadius: 0,
  }),
]
