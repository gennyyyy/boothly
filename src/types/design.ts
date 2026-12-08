export type FilterId = 'none' | 'bw' | 'sepia' | 'vintage' | 'warm' | 'cool' | 'highContrast'

export interface BoothSettings {
  countdownSeconds: number    // 0–10
  intervalSeconds: number     // 0–10
  mirrorPreview: boolean
  filter: FilterId
  autoAdvance: boolean        // auto-start next countdown after each shot
  soundEnabled: boolean       // shutter click (mutable) — spec addition, persisted
  theme: 'light' | 'dark' | 'system'
}

export type LayoutType = 'vertical' | 'horizontal' | 'grid-2x2' | 'grid-2x3' | 'polaroid' | 'custom'

export interface SlotBorder { color: string; width: number; style: 'none' | 'solid' | 'dashed' }

export interface LayoutConfig {
  type: LayoutType
  columns: number
  rows: number
  gap: number              // design-space px between slots
  padding: number          // design-space px strip inset
  slotAspectRatio: number  // width / height
  slotCornerRadius: number
  slotBorder: SlotBorder
}

export type BackgroundDesign =
  | { type: 'solid'; color: string }
  | { type: 'gradient'; angle: number; stops: { offset: number; color: string }[] }  // ≥2 stops
  | { type: 'pattern'; pattern: 'dots' | 'stripes' | 'checkers' | 'hearts' | 'stars'; fg: string; bg: string; size: number }
  | { type: 'image'; src: string }  // dataURL

export interface FrameDesign {
  style: 'none' | 'solid' | 'dashed' | 'double' | 'film'   // film = sprocket-hole strip
  color: string
  width: number
  cornerRadius: number
}

export interface TextProps {
  text: string; font: string; size: number; color: string; weight: number
  align: 'left' | 'center' | 'right'; letterSpacing: number
  outline: { width: number; color: string } | null
  shadow: { blur: number; offsetX: number; offsetY: number; color: string } | null
}
export interface StickerProps { emoji: string | null; src: string | null }  // built-in = emoji glyph; custom = dataURL
export interface ShapeProps {
  shape: 'rect' | 'circle' | 'star' | 'heart' | 'line'
  fill: string; stroke: string; strokeWidth: number; cornerRadius: number
}
export interface ImageProps { src: string }
export interface PhotoSlotProps { offsetX: number; offsetY: number; zoom: number }  // crop transform inside slot

export interface ElementBase {
  id: string; x: number; y: number; width: number; height: number
  rotation: number        // degrees, 0–360
  zIndex: number; locked: boolean
}
export type DesignElement = ElementBase & (
  | { type: 'text';      props: TextProps }
  | { type: 'sticker';   props: StickerProps }
  | { type: 'shape';     props: ShapeProps }
  | { type: 'image';     props: ImageProps }
  | { type: 'photoSlot'; props: PhotoSlotProps }
)

export interface StripDesign {
  canvasWidth: number; canvasHeight: number
  background: BackgroundDesign
  frame: FrameDesign
  elements: DesignElement[]     // photoSlots in reading order (row-major), zIndex-sorted render
  footerText: string            // '{{brand}}' default; resolved before drawing
  dateStamp: boolean            // renders YYYY-MM-DD above footer when true
  /** Footer baseline center in design space; omitted = bottom-anchored. */
  footerPosition?: { x: number; y: number }
}

/** Merchandising group; `order` keeps starter packs ahead of later ones. */
export interface TemplatePackRef { id: string; name: string; order: number }

/** Recurring calendar window as 'MM-DD', e.g. { from: '10-01', to: '10-31' }. */
export interface SeasonWindow { from: string; to: string }

export interface Template {
  id: string; name: string
  layout: LayoutConfig; design: StripDesign
  thumbnail: string | null      // small PNG dataURL from render(); null allowed
  createdAt: string             // ISO 8601
  tags?: readonly string[]      // prefixed facets: occasion|trend|format|palette|audience
  recommendedFilter?: FilterId | null  // capture filter this design assumes; a suggestion, never auto-applied
  pack?: TemplatePackRef        // merchandising group
  season?: SeasonWindow         // recurring window; evergreen templates omit it
}

export interface CapturedPhoto {
  id: string
  bitmap: ImageBitmap           // session-only; never serialized — display/export source of truth
  original: ImageBitmap         // unfiltered source; same reference as `bitmap` until a filter is baked
  width: number; height: number
  filter: FilterId              // filter currently baked into `bitmap`
}
