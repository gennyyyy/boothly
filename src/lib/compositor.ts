import { resolveBrandTokens } from '../config/brand.ts'
import { footerPalette } from './color.ts'
import { drawBackground } from './compositor/background.ts'
import { drawElement } from './compositor/elements.ts'
import { drawFrame } from './compositor/frame.ts'
import { fitDesign } from './fit.ts'
import { footerMetrics, formatDateStamp, normalizeScale } from './geometry.ts'
import type { LayoutConfig, StripDesign } from '../types/design.ts'

/**
 * The single renderer (ADR-0002): pure design + layout + photos → canvas.
 *
 * Draw order: background → frame → elements (zIndex asc, then array order) → footer
 * text → date stamp. Everything is drawn in design space after `ctx.scale(scale)`, so
 * preview (1x) and export (2–3x) share one geometry path.
 *
 * Photos map to the i-th `photoSlot` in reading order (sort by y, then x); a missing
 * photo draws the slot placeholder instead.
 *
 * The canvas is the content-fitted viewport by default (ADR-0008); `fit: false` draws
 * the stored reference canvas unchanged.
 *
 * Callers must preload assets before the final render:
 * `await document.fonts.ready` and `await preloadDesignImages(design)` — `render()`
 * itself is synchronous and only draws images already in the cache.
 */
export function render(
  design: StripDesign,
  layout: LayoutConfig,
  photos: (ImageBitmap | null)[],
  opts: { scale?: number; fit?: boolean } = {},
): HTMLCanvasElement {
  const source = opts.fit === false ? design : fitDesign(design, layout)
  const scale = normalizeScale(opts.scale)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(source.canvasWidth * scale))
  canvas.height = Math.max(1, Math.round(source.canvasHeight * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2d canvas context unavailable')

  ctx.scale(scale, scale)
  ctx.imageSmoothingQuality = 'high'

  drawBackground(ctx, source)
  drawFrame(ctx, source)

  const photoBySlot = new Map<string, ImageBitmap | null>()
  source.elements
    .filter((element) => element.type === 'photoSlot')
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .forEach((slot, index) => photoBySlot.set(slot.id, photos[index] ?? null))

  const ordered = source.elements
    .map((element, order) => ({ element, order }))
    .sort((a, b) => a.element.zIndex - b.element.zIndex || a.order - b.order)

  for (const { element } of ordered) {
    const photo = element.type === 'photoSlot' ? (photoBySlot.get(element.id) ?? null) : null
    drawElement(ctx, element, layout, photo)
  }

  drawFooter(ctx, source, layout)
  return canvas
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  design: StripDesign,
  layout: LayoutConfig,
): void {
  const footer = resolveBrandTokens(design.footerText).trim()
  const hasFooter = footer.length > 0
  if (!hasFooter && !design.dateStamp) return

  const metrics = footerMetrics(
    design.canvasWidth,
    design.canvasHeight,
    layout.padding,
    hasFooter,
    design.dateStamp,
  )
  const centerX = design.canvasWidth / 2
  const maxWidth = design.canvasWidth * 0.9
  const palette = footerPalette(design.background)

  ctx.save()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'

  if (hasFooter) {
    ctx.fillStyle = palette.text
    ctx.font = `600 ${metrics.fontSize}px sans-serif`
    ctx.fillText(
      footer,
      design.footerPosition?.x ?? centerX,
      design.footerPosition?.y ?? metrics.footerBaseline,
      maxWidth,
    )
  }
  if (design.dateStamp) {
    ctx.fillStyle = palette.date
    ctx.font = `${metrics.dateSize}px sans-serif`
    ctx.fillText(formatDateStamp(), centerX, metrics.dateBaseline, maxWidth)
  }

  ctx.restore()
}
