/**
 * Pure assembler for the guided designer: turns a small `GuidedConfig` into the
 * `{ layout, design }` pair the store and the preview both consume.
 *
 * No React, no DOM, no store, no random ids — the same config always builds the same
 * design. Geometry is chosen so decorations stay in the reserved top band and every
 * slot starts at or below `layout.padding`, keeping decor clear of photos and text.
 */

import { footerPalette } from '../../../lib/color.ts'
import { FOOTER_FONT_RATIO } from '../../../lib/geometry.ts'
import { syncSlots } from '../../../lib/layouts.ts'
import type {
  DesignElement,
  LayoutConfig,
  ShapeProps,
  StripDesign,
  TextProps,
} from '../../../types/design.ts'
import type { GuidedAccentId, GuidedConfig, GuidedFormat, GuidedLayoutId } from './config.ts'
import {
  GUIDED_BACKGROUNDS,
  GUIDED_FRAMES,
  GUIDED_FORMATS,
  GUIDED_LAYOUTS,
  GUIDED_TITLE_STYLES,
} from './config.ts'

export interface BuiltGuidedDesign {
  layout: LayoutConfig
  design: StripDesign
}

/** Photo slots get zIndex 0..n-1 from `syncSlots`; decorations paint above them. */
const DECOR_Z = 100

/** Free space kept between a dragged title and the canvas edge, in design px. */
export const TITLE_MARGIN = 8

/** Never returns less than `min`, even when a max would fall below it. */
const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(value, max))

/** Same fallback the reducer uses, so a mismatched config still builds something sane. */
const DEFAULT_LAYOUTS: Record<GuidedFormat, GuidedLayoutId> = {
  strip: 'strip-4',
  postcard: 'postcard-4',
  '5x7': '5x7-1',
  '6x8': '6x8-4',
  story: 'story-3',
  feed: 'feed-4',
}

const findOption = <T extends { id: string }>(items: readonly T[], id: string): T => {
  const found = items.find((item) => item.id === id)
  if (found === undefined) throw new Error(`guided: unknown option "${id}"`)
  return found
}

type TextPatch = Partial<Omit<TextProps, 'text'>> & { text: string }
type ShapePatch = Partial<ShapeProps> & { shape: ShapeProps['shape'] }

/** Mirrors `starterTemplates`' `text()` defaults so guided titles match starter decor. */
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

/** Mirrors `starterTemplates`' `shape()` defaults. */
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

/**
 * Accent packs hug the top corners. The center piece is dropped when a title is
 * present because they would share the reserved band.
 */
const accentsFor = (
  id: GuidedAccentId,
  canvasWidth: number,
  hasTitle: boolean,
): DesignElement[] => {
  const right = canvasWidth - 30
  const center = canvasWidth / 2

  switch (id) {
    case 'confetti':
      return [
        shape('guided-accent-0', 12, 12, 24, 24, { shape: 'star', fill: '#F59E0B' }),
        shape('guided-accent-1', right, 16, 18, 18, { shape: 'star', fill: '#EC4899' }),
        ...(hasTitle
          ? []
          : [shape('guided-accent-2', center - 7, 14, 14, 14, { shape: 'circle', fill: '#38BDF8' })]),
      ]
    case 'hearts':
      return [
        shape('guided-accent-0', 12, 12, 24, 24, { shape: 'heart', fill: '#E11D48' }),
        shape('guided-accent-1', right, 16, 18, 18, { shape: 'heart', fill: '#F472B6' }),
        ...(hasTitle
          ? []
          : [
              shape('guided-accent-2', center - 40, 24, 80, 2, {
                shape: 'line',
                stroke: '#E11D48',
                strokeWidth: 2,
              }),
            ]),
      ]
    case 'none':
      return []
  }
}

export function buildGuidedDesign(config: GuidedConfig): BuiltGuidedDesign {
  const option =
    GUIDED_LAYOUTS[config.layout].format === config.format
      ? GUIDED_LAYOUTS[config.layout]
      : GUIDED_LAYOUTS[DEFAULT_LAYOUTS[config.format]]
  const format = findOption(GUIDED_FORMATS, config.format)
  const background = findOption(GUIDED_BACKGROUNDS, config.background).background
  const titleStyle = GUIDED_TITLE_STYLES[config.title.style]

  const layout: LayoutConfig = { ...option.layout, slotBorder: { ...option.layout.slotBorder } }

  // Reserve the top band before slots are fitted; slotRects keeps slots at or below
  // `padding`, so title/accents can never overlap a photo.
  const hasTitle = config.title.text.trim() !== ''
  const titleHeight = titleStyle.size + 12
  const band = hasTitle || config.accents !== 'none' ? Math.max(titleHeight, 28) + 24 : 0
  layout.padding = Math.max(layout.padding, band)

  const base: StripDesign = {
    canvasWidth: format.width,
    canvasHeight: format.height,
    background,
    frame: GUIDED_FRAMES[config.frame],
    elements: [],
    footerText: config.footerText,
    dateStamp: config.dateStamp,
    // Zero offsets keep the footer bottom-anchored; any move pins it, clamped inside.
    ...(config.footerOffsetX !== 0 || config.footerOffsetY !== 0
      ? {
          footerPosition: {
            x: clamp(format.width / 2 + config.footerOffsetX, 8, format.width - 8),
            y: clamp(
              format.height - layout.padding + config.footerOffsetY,
              format.width * FOOTER_FONT_RATIO + 8,
              format.height - 8,
            ),
          },
        }
      : {}),
  }
  const synced = syncSlots(base, layout, option.photoCount)

  const decorations: DesignElement[] = []
  if (hasTitle) {
    const width = format.width - layout.padding * 2 - (config.accents === 'none' ? 0 : 72)
    const x = clamp(
      (format.width - width) / 2 + config.title.offsetX,
      TITLE_MARGIN,
      format.width - width - TITLE_MARGIN,
    )
    const y = clamp(12 + config.title.offsetY, TITLE_MARGIN, format.height - titleHeight - TITLE_MARGIN)
    decorations.push(
      text('guided-title', x, y, width, titleHeight, {
        text: config.title.text,
        font: titleStyle.font,
        size: titleStyle.size,
        weight: titleStyle.weight,
        letterSpacing: titleStyle.letterSpacing,
        color: footerPalette(background).text,
        align: 'center',
      }),
    )
  }
  decorations.push(...accentsFor(config.accents, format.width, hasTitle))

  return { layout, design: { ...synced, elements: [...synced.elements, ...decorations] } }
}
