import type { DesignElement, LayoutConfig, LayoutType, StripDesign } from '../types/design.ts'

/** Bottom band reserved for a polaroid caption, in design-space px. */
export const POLAROID_CAPTION_SPACE = 96

const NO_BORDER = { color: '#111827', width: 0, style: 'none' } as const

export const LAYOUT_PRESETS: Record<LayoutType, LayoutConfig> = {
  vertical: {
    type: 'vertical', columns: 1, rows: 4, gap: 8, padding: 16,
    slotAspectRatio: 0.75, slotCornerRadius: 0, slotBorder: { ...NO_BORDER },
  },
  horizontal: {
    type: 'horizontal', columns: 4, rows: 1, gap: 8, padding: 16,
    slotAspectRatio: 0.75, slotCornerRadius: 0, slotBorder: { ...NO_BORDER },
  },
  'grid-2x2': {
    type: 'grid-2x2', columns: 2, rows: 2, gap: 12, padding: 20,
    slotAspectRatio: 0.75, slotCornerRadius: 12, slotBorder: { ...NO_BORDER },
  },
  'grid-2x3': {
    type: 'grid-2x3', columns: 2, rows: 3, gap: 10, padding: 18,
    slotAspectRatio: 0.75, slotCornerRadius: 12, slotBorder: { ...NO_BORDER },
  },
  polaroid: {
    type: 'polaroid', columns: 1, rows: 1, gap: 0, padding: 24,
    slotAspectRatio: 1, slotCornerRadius: 0, slotBorder: { ...NO_BORDER },
  },
  custom: {
    type: 'custom', columns: 2, rows: 2, gap: 12, padding: 16,
    slotAspectRatio: 0.75, slotCornerRadius: 0, slotBorder: { ...NO_BORDER },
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

/**
 * Regenerates the `photoSlot` elements so there are exactly `photoCount` of them,
 * laid out row-major (reading order: sort by y, then x) and fitted inside the
 * canvas minus padding. Every non-slot element is preserved untouched.
 */
export function syncSlots(design: StripDesign, layout: LayoutConfig, photoCount: number): StripDesign {
  const count = clampPhotoCount(photoCount)
  const columns = Math.max(1, Math.floor(layout.columns))
  const rows = Math.max(1, Math.floor(layout.rows))
  const captionSpace = layout.type === 'polaroid' ? POLAROID_CAPTION_SPACE : 0

  const availableWidth = Math.max(1, design.canvasWidth - layout.padding * 2)
  const availableHeight = Math.max(1, design.canvasHeight - layout.padding * 2 - captionSpace)
  const aspect = layout.slotAspectRatio > 0 ? layout.slotAspectRatio : 1

  // Fit the grid on width first, then shrink (keeping the aspect ratio) if height overflows.
  let slotWidth = Math.max(1, (availableWidth - layout.gap * (columns - 1)) / columns)
  let slotHeight = slotWidth / aspect
  const maxSlotHeight = (availableHeight - layout.gap * (rows - 1)) / rows
  if (slotHeight > maxSlotHeight) {
    slotHeight = Math.max(1, maxSlotHeight)
    slotWidth = slotHeight * aspect
  }

  const contentWidth = slotWidth * columns + layout.gap * (columns - 1)
  const contentHeight = slotHeight * rows + layout.gap * (rows - 1)
  const originX = (design.canvasWidth - contentWidth) / 2
  const originY = layout.padding + Math.max(0, (availableHeight - contentHeight) / 2)

  const slots: DesignElement[] = []
  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(i / columns)
    const column = i % columns
    slots.push({
      id: `slot-${i}`,
      type: 'photoSlot',
      x: Math.round(originX + column * (slotWidth + layout.gap)),
      y: Math.round(originY + row * (slotHeight + layout.gap)),
      width: Math.round(slotWidth),
      height: Math.round(slotHeight),
      rotation: 0,
      zIndex: i,
      locked: false,
      props: { offsetX: 0, offsetY: 0, zoom: 1 },
    })
  }

  return {
    ...design,
    elements: [...design.elements.filter((element) => element.type !== 'photoSlot'), ...slots],
  }
}
