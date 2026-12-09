import { LAYOUT_PRESETS } from '../../../lib/layouts.ts'
import type { BackgroundDesign, FrameDesign, LayoutConfig } from '../../../types/design.ts'

export type GuidedFormat = 'strip' | 'postcard' | '5x7' | '6x8' | 'story' | 'feed'
export type GuidedLayoutId =
  | 'strip-4' | 'strip-5' | 'strip-1'
  | 'postcard-4' | 'postcard-6'
  | '5x7-1' | '5x7-4' | '6x8-4' | '6x8-6' | 'story-3' | 'story-1' | 'feed-4' | 'feed-1'
export type GuidedBackgroundId = 'white' | 'cream' | 'blush' | 'sage' | 'noir' | 'sunset' | 'dots'
export type GuidedTitleStyleId = 'classic' | 'romantic' | 'handwritten'
export type GuidedFrameId = 'none' | 'thin-white' | 'double-brass' | 'film'
export type GuidedAccentId = 'none' | 'confetti' | 'hearts'

export interface GuidedConfig {
  format: GuidedFormat
  background: GuidedBackgroundId
  layout: GuidedLayoutId
  title: { text: string; style: GuidedTitleStyleId; offsetX: number; offsetY: number }
  footerText: string
  footerOffsetX: number
  footerOffsetY: number
  dateStamp: boolean
  frame: GuidedFrameId
  accents: GuidedAccentId
}

export const DEFAULT_GUIDED_CONFIG: GuidedConfig = {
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
}

export const GUIDED_FORMATS: readonly { id: GuidedFormat; label: string; width: number; height: number }[] = [
  { id: 'strip', label: 'Strip', width: 600, height: 1800 },
  { id: 'postcard', label: 'Postcard', width: 1200, height: 1800 },
  { id: '5x7', label: '5×7', width: 1500, height: 2100 },
  { id: '6x8', label: '6×8', width: 1800, height: 2400 },
  { id: 'story', label: 'Story', width: 1080, height: 1920 },
  { id: 'feed', label: 'Feed', width: 1080, height: 1350 },
]

/** Presets are cloned so later edits can never mutate `LAYOUT_PRESETS`. */
const cloneLayout = (layout: LayoutConfig): LayoutConfig => ({
  ...layout,
  slotBorder: { ...layout.slotBorder },
})

/** Padding is proportional to canvas width so every format reads the same: 36 px on the strip. */
export const GUIDED_PADDING_RATIO = LAYOUT_PRESETS.vertical.padding / 600
export const GUIDED_PADDING = Object.fromEntries(
  GUIDED_FORMATS.map((format) => [format.id, Math.round(format.width * GUIDED_PADDING_RATIO)]),
) as Record<GuidedFormat, number>
const guidedLayout = (layout: LayoutConfig, format: GuidedFormat): LayoutConfig => ({
  ...cloneLayout(layout),
  padding: GUIDED_PADDING[format],
})

export const GUIDED_LAYOUTS: Record<
  GuidedLayoutId,
  { format: GuidedFormat; label: string; photoCount: number; layout: LayoutConfig }
> = {
  'strip-4': { format: 'strip', label: '4 photos · Vertical strip', photoCount: 4, layout: guidedLayout(LAYOUT_PRESETS.vertical, 'strip') },
  'strip-5': {
    format: 'strip',
    label: '5 photos · Tall strip',
    photoCount: 5,
    layout: {
      type: 'custom', columns: 1, rows: 5, gap: 10, padding: GUIDED_PADDING.strip,
      slotAspectRatio: 16 / 9, slotCornerRadius: 0,
      slotBorder: { color: '#111827', width: 0, style: 'none' },
    },
  },
  'strip-1': { format: 'strip', label: '1 photo · Polaroid', photoCount: 1, layout: guidedLayout(LAYOUT_PRESETS.polaroid, 'strip') },
  'postcard-4': { format: 'postcard', label: '4 photos · Grid', photoCount: 4, layout: guidedLayout(LAYOUT_PRESETS['grid-2x2'], 'postcard') },
  'postcard-6': { format: 'postcard', label: '6 photos · Grid', photoCount: 6, layout: guidedLayout(LAYOUT_PRESETS['grid-2x3'], 'postcard') },
  '5x7-1': { format: '5x7', label: '1 photo · Portrait', photoCount: 1, layout: guidedLayout({ ...LAYOUT_PRESETS.custom, columns: 1, rows: 1, gap: 0, slotAspectRatio: 5 / 7 }, '5x7') },
  '5x7-4': { format: '5x7', label: '4 photos · Grid', photoCount: 4, layout: guidedLayout(LAYOUT_PRESETS['grid-2x2'], '5x7') },
  '6x8-4': { format: '6x8', label: '4 photos · Grid', photoCount: 4, layout: guidedLayout(LAYOUT_PRESETS['grid-2x2'], '6x8') },
  '6x8-6': { format: '6x8', label: '6 photos · Grid', photoCount: 6, layout: guidedLayout(LAYOUT_PRESETS['grid-2x3'], '6x8') },
  'story-3': { format: 'story', label: '3 photos · Vertical', photoCount: 3, layout: guidedLayout({ ...LAYOUT_PRESETS.custom, columns: 1, rows: 3, gap: 10, slotAspectRatio: 4 / 3 }, 'story') },
  'story-1': { format: 'story', label: '1 photo · Full', photoCount: 1, layout: guidedLayout({ ...LAYOUT_PRESETS.custom, columns: 1, rows: 1, gap: 0, slotAspectRatio: 9 / 16 }, 'story') },
  'feed-4': { format: 'feed', label: '4 photos · Grid', photoCount: 4, layout: guidedLayout(LAYOUT_PRESETS['grid-2x2'], 'feed') },
  'feed-1': { format: 'feed', label: '1 photo · Polaroid', photoCount: 1, layout: guidedLayout(LAYOUT_PRESETS.polaroid, 'feed') },
}

export const GUIDED_BACKGROUNDS: readonly { id: GuidedBackgroundId; label: string; background: BackgroundDesign }[] = [
  { id: 'white', label: 'White', background: { type: 'solid', color: '#FFFFFF' } },
  { id: 'cream', label: 'Cream', background: { type: 'solid', color: '#F7F1E3' } },
  { id: 'blush', label: 'Blush', background: { type: 'solid', color: '#FDE7EF' } },
  { id: 'sage', label: 'Sage', background: { type: 'solid', color: '#DCE5D8' } },
  { id: 'noir', label: 'Noir', background: { type: 'solid', color: '#0B0F19' } },
  {
    id: 'sunset',
    label: 'Sunset',
    background: {
      type: 'gradient',
      angle: 180,
      stops: [
        { offset: 0, color: '#FDE68A' },
        { offset: 1, color: '#F9A8D4' },
      ],
    },
  },
  {
    id: 'dots',
    label: 'Dots',
    background: { type: 'pattern', pattern: 'dots', fg: '#F9A8D4', bg: '#FFFFFF', size: 24 },
  },
]

export const GUIDED_TITLE_STYLES: Record<
  GuidedTitleStyleId,
  { label: string; font: string; size: number; weight: number; letterSpacing: number }
> = {
  classic: { label: 'Classic', font: 'Inter', size: 34, weight: 600, letterSpacing: 8 },
  romantic: { label: 'Romantic', font: 'Playfair Display', size: 40, weight: 500, letterSpacing: 0 },
  handwritten: { label: 'Handwritten', font: 'Caveat', size: 48, weight: 600, letterSpacing: 0 },
}

export const GUIDED_FRAMES: Record<GuidedFrameId, FrameDesign> = {
  none: { style: 'none', color: '#111827', width: 0, cornerRadius: 0 },
  'thin-white': { style: 'solid', color: '#FFFFFF', width: 8, cornerRadius: 8 },
  'double-brass': { style: 'double', color: '#C9A227', width: 12, cornerRadius: 4 },
  film: { style: 'film', color: '#111827', width: 46, cornerRadius: 0 },
}

export const GUIDED_ACCENTS: readonly { id: GuidedAccentId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'confetti', label: 'Confetti' },
  { id: 'hearts', label: 'Hearts' },
]

export type GuidedAction =
  | { type: 'format'; format: GuidedFormat }
  | { type: 'background'; background: GuidedBackgroundId }
  | { type: 'layout'; layout: GuidedLayoutId }
  | { type: 'titleText'; text: string }
  | { type: 'titleStyle'; style: GuidedTitleStyleId }
  | { type: 'moveTitle'; dx: number; dy: number }
  | { type: 'resetTitlePosition' }
  | { type: 'moveFooter'; dx: number; dy: number }
  | { type: 'resetFooterPosition' }
  | { type: 'footerText'; text: string }
  | { type: 'dateStamp'; value: boolean }
  | { type: 'frame'; frame: GuidedFrameId }
  | { type: 'accents'; accents: GuidedAccentId }
  | { type: 'reset' }

const DEFAULT_LAYOUTS: Record<GuidedFormat, GuidedLayoutId> = {
  strip: 'strip-4',
  postcard: 'postcard-4',
  '5x7': '5x7-1',
  '6x8': '6x8-4',
  story: 'story-3',
  feed: 'feed-4',
}

const MAX_TEXT_LENGTH = 60

const capText = (text: string): string => text.trimStart().slice(0, MAX_TEXT_LENGTH)

export const guidedReducer = (config: GuidedConfig, action: GuidedAction): GuidedConfig => {
  switch (action.type) {
    case 'format':
      return { ...config, format: action.format, layout: DEFAULT_LAYOUTS[action.format] }
    case 'background':
      return { ...config, background: action.background }
    case 'layout':
      return GUIDED_LAYOUTS[action.layout].format === config.format
        ? { ...config, layout: action.layout }
        : config
    case 'titleText':
      return { ...config, title: { ...config.title, text: capText(action.text) } }
    case 'titleStyle':
      return { ...config, title: { ...config.title, style: action.style } }
    case 'moveTitle': {
      const dx = Number.isFinite(action.dx) ? action.dx : 0
      const dy = Number.isFinite(action.dy) ? action.dy : 0
      return {
        ...config,
        title: {
          ...config.title,
          offsetX: config.title.offsetX + dx,
          offsetY: config.title.offsetY + dy,
        },
      }
    }
    case 'resetTitlePosition':
      return { ...config, title: { ...config.title, offsetX: 0, offsetY: 0 } }
    case 'moveFooter': {
      const dx = Number.isFinite(action.dx) ? action.dx : 0
      const dy = Number.isFinite(action.dy) ? action.dy : 0
      return {
        ...config,
        footerOffsetX: config.footerOffsetX + dx,
        footerOffsetY: config.footerOffsetY + dy,
      }
    }
    case 'resetFooterPosition':
      return { ...config, footerOffsetX: 0, footerOffsetY: 0 }
    case 'footerText':
      return { ...config, footerText: capText(action.text) }
    case 'dateStamp':
      return { ...config, dateStamp: action.value }
    case 'frame':
      return { ...config, frame: action.frame }
    case 'accents':
      return { ...config, accents: action.accents }
    case 'reset':
      return { ...DEFAULT_GUIDED_CONFIG, title: { ...DEFAULT_GUIDED_CONFIG.title } }
    default:
      return config
  }
}
