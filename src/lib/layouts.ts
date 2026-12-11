import { footerMetrics } from './geometry.ts'
import type { Rect } from './geometry.ts'
import type { DesignElement, LayoutConfig, LayoutType, SlotBorder, StripDesign } from '../types/design.ts'

/** Bottom band reserved for a polaroid caption, in design-space px. */
export const POLAROID_CAPTION_SPACE = 96

const NO_BORDER: SlotBorder = { color: '#111827', width: 0, style: 'none' }

const border = (): SlotBorder => ({ ...NO_BORDER })

/**
 * Preset geometry. Slot aspect ratios are picked so the preset fills a typical canvas:
 * a 2×6 strip (600×1800) gives four 4:3 slots edge to edge, a 4×6 postcard fits
 * square 2×2 / 2×3 grids exactly.
 */
export const LAYOUT_PRESETS: Record<LayoutType, LayoutConfig> = {
  vertical: {
    type: 'vertical', columns: 1, rows: 4, gap: 8, padding: 36,
    slotAspectRatio: 4 / 3, slotCornerRadius: 0, slotBorder: border(),
  },
  horizontal: {
    type: 'horizontal', columns: 4, rows: 1, gap: 8, padding: 36,
    slotAspectRatio: 4 / 3, slotCornerRadius: 0, slotBorder: border(),
  },
  'grid-2x2': {
    type: 'grid-2x2', columns: 2, rows: 2, gap: 12, padding: 20,
    slotAspectRatio: 1, slotCornerRadius: 12, slotBorder: border(),
  },
  'grid-2x3': {
    type: 'grid-2x3', columns: 2, rows: 3, gap: 10, padding: 18,
    slotAspectRatio: 1, slotCornerRadius: 12, slotBorder: border(),
  },
  polaroid: {
    type: 'polaroid', columns: 1, rows: 1, gap: 0, padding: 24,
    slotAspectRatio: 1, slotCornerRadius: 0, slotBorder: border(),
  },
  custom: {
    type: 'custom', columns: 2, rows: 2, gap: 12, padding: 16,
    slotAspectRatio: 0.75, slotCornerRadius: 0, slotBorder: border(),
  },
}

export const clampPhotoCount = (n: number): number =>
  Math.min(8, Math.max(1, Math.round(Number.isFinite(n) ? n : 1)))

export function suggestedPhotoCount(layout: LayoutConfig): number {
  switch (layout.type) {
    case 'vertical':
    case 'horizontal':
    case 'grid-2x2':
      return 4
    case 'grid-2x3':
      return 6
    case 'polaroid':
      return 1
    case 'custom':
      return clampPhotoCount(layout.columns * layout.rows)
  }
}

/** Photos the booth shoots for this design: its photo-slot count, clamped 1–8. */
export function photoSlotCount(design: StripDesign): number {
  return clampPhotoCount(design.elements.filter((element) => element.type === 'photoSlot').length)
}

/**
 * Position of slot `index` inside a fitted uniform grid. Slots are row-major.
 * Pure arithmetic — `syncSlots` and the designer overlay can share it.
 *
 * Vertical edges round down: `slotRects` fits grids flush against the reserved
 * footer/date band, so rounding a fractional `y`/`height` up would paint the last
 * slot up to 1px into that band. Horizontal edges stay centered with `round`.
 */
export function slotRect(
  index: number,
  columns: number,
  slotWidth: number,
  slotHeight: number,
  gap: number,
  originX: number,
  originY: number,
): Rect {
  const safeColumns = Math.max(1, Math.floor(columns) || 1)
  const row = Math.floor(index / safeColumns)
  const column = index % safeColumns
  return {
    x: Math.round(originX + column * (slotWidth + gap)),
    y: Math.floor(originY + row * (slotHeight + gap)),
    width: Math.round(slotWidth),
    height: Math.floor(slotHeight),
  }
}

/**
 * Fits `photoCount` slots into the canvas: width-first, then shrunk on height when the
 * grid would overflow, centered in the free area. Rows grow when the count exceeds the
 * layout's cell count (custom 2×2 with 6 photos → 3 rows), and shrink when it is lower.
 * A footer/date band is kept clear so the compositor never paints text over a photo.
 */
export function slotRects(design: StripDesign, layout: LayoutConfig, photoCount: number): Rect[] {
  const count = clampPhotoCount(photoCount)
  const columns = Math.max(1, Math.floor(layout.columns) || 1)
  const usedColumns = Math.min(columns, count)
  const rows = Math.max(1, Math.ceil(count / columns))
  const gap = Math.max(0, Number.isFinite(layout.gap) ? layout.gap : 0)
  const padding = Math.max(0, Number.isFinite(layout.padding) ? layout.padding : 0)
  const captionSpace = layout.type === 'polaroid' ? POLAROID_CAPTION_SPACE : 0

  const hasFooter =
    design.footerText.trim().length > 0 && design.footerPosition === undefined
  const footerSpace = footerMetrics(
    design.canvasWidth,
    design.canvasHeight,
    padding,
    hasFooter,
    design.dateStamp,
  ).clearance
  const bottomInset = Math.max(padding, footerSpace - captionSpace)

  const availableWidth = Math.max(1, design.canvasWidth - padding * 2)
  const availableHeight = Math.max(1, design.canvasHeight - padding - bottomInset - captionSpace)
  const aspect =
    Number.isFinite(layout.slotAspectRatio) && layout.slotAspectRatio > 0
      ? layout.slotAspectRatio
      : 1

  let slotWidth = (availableWidth - gap * (usedColumns - 1)) / usedColumns
  let slotHeight = slotWidth / aspect
  const maxSlotHeight = (availableHeight - gap * (rows - 1)) / rows
  if (slotHeight > maxSlotHeight) {
    slotHeight = maxSlotHeight
    slotWidth = slotHeight * aspect
  }
  slotWidth = Math.max(1, slotWidth)
  slotHeight = Math.max(1, slotHeight)

  const contentWidth = slotWidth * usedColumns + gap * (usedColumns - 1)
  const contentHeight = slotHeight * rows + gap * (rows - 1)
  const originX = (design.canvasWidth - contentWidth) / 2
  const originY = padding + Math.max(0, (availableHeight - contentHeight) / 2)

  return Array.from({ length: count }, (_, index) =>
    slotRect(index, columns, slotWidth, slotHeight, gap, originX, originY),
  )
}

/**
 * Regenerates the `photoSlot` elements so there are exactly `photoCount` of them,
 * laid out row-major (reading order: sort by y, then x) and fitted inside the
 * canvas. Every non-slot element is preserved untouched.
 */
export function syncSlots(design: StripDesign, layout: LayoutConfig, photoCount: number): StripDesign {
  const slots: DesignElement[] = slotRects(design, layout, photoCount).map((rect, index) => ({
    id: `slot-${index}`,
    type: 'photoSlot',
    ...rect,
    rotation: 0,
    zIndex: index,
    locked: false,
    props: { offsetX: 0, offsetY: 0, zoom: 1 },
  }))

  return {
    ...design,
    elements: [...design.elements.filter((element) => element.type !== 'photoSlot'), ...slots],
  }
}

/**
 * Width/height of the photo slot at reading order `index` (sort by y, then x — the
 * same order the compositor maps photos in), falling back to `layout.slotAspectRatio`
 * when the design has no usable slot, then to 1.
 */
export function photoSlotAspect(design: StripDesign, layout: LayoutConfig, index = 0): number {
  const fallback =
    Number.isFinite(layout.slotAspectRatio) && layout.slotAspectRatio > 0
      ? layout.slotAspectRatio
      : 1
  const slots = design.elements
    .filter((element) => element.type === 'photoSlot')
    .sort((a, b) => a.y - b.y || a.x - b.x)
  if (slots.length === 0) return fallback

  const safeIndex = Number.isFinite(index)
    ? Math.min(slots.length - 1, Math.max(0, Math.floor(index)))
    : 0
  const slot = slots[safeIndex]
  const aspect = slot.width / slot.height
  return Number.isFinite(aspect) && aspect > 0 ? aspect : fallback
}
