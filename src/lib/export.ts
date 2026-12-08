import { BRAND } from '../config/brand.ts'
import { render } from './compositor.ts'
import { fitDesign } from './fit.ts'
import { formatDateStamp } from './geometry.ts'
import { preloadDesignImages } from './imageCache.ts'
import type { LayoutConfig, StripDesign } from '../types/design.ts'

/**
 * Export pipeline (P3): the compositor draws, this module encodes and downloads.
 * The preview and the download share `render()` (ADR-0002); waiting for fonts and
 * design images here is what makes the exported bytes match the preview.
 */

export interface ExportOptions {
  format: 'png' | 'jpeg'
  quality: number // 0–1, JPEG only
  scale: number // 1 | 2 | 3
}

/** 4×6 print sheet at 300 dpi. */
const SHEET_WIDTH = 1200
const SHEET_HEIGHT = 1800
/** ~0.2 in paper margin; most home printers clip a few mm at the edges. */
const SHEET_MARGIN = 60
const SHEET_GAP = 60
/** height / width at which a design counts as a strip and gets duplicated. */
const STRIP_ASPECT = 2
/** Strip re-render factor before it is fitted onto the sheet (print sharpness). */
const PRINT_RENDER_SCALE = 2

const DEFAULT_QUALITY = 0.92

export function exportFilename(format: 'png' | 'jpeg', date: Date = new Date()): string {
  const extension = format === 'jpeg' ? 'jpg' : 'png'
  return `${BRAND.exportFilePrefix}-strip-${formatDateStamp(date)}.${extension}`
}

export function printFilename(
  date: Date = new Date(),
  imposition: SheetImposition = 'home',
): string {
  const suffix = imposition === 'dye-sub' ? '-dyesub' : ''
  return `${BRAND.exportFilePrefix}-print-${formatDateStamp(date)}${suffix}.png`
}

export interface PrintSheetLayout {
  positions: { x: number; y: number; width: number; height: number }[]
}

/** `home` leaves printer margins; `dye-sub` is full-bleed for a dye-sub cut sheet. */
export type SheetImposition = 'home' | 'dye-sub'

/**
 * Where the strip copies land on the 1200×1800 sheet. Strip-shaped designs
 * (height / width ≥ 2) print as two side-by-side copies; every other aspect
 * prints once, centered. `home` keeps a margin and gap; `dye-sub` fills the
 * sheet edge to edge so the two halves are exact cuts. Pure — the print button
 * and the tests share it.
 */
export function printSheetLayout(
  designWidth: number,
  designHeight: number,
  imposition: SheetImposition = 'home',
): PrintSheetLayout {
  const valid =
    Number.isFinite(designWidth) && designWidth > 0 && Number.isFinite(designHeight) && designHeight > 0
  const width = valid ? designWidth : 1
  const height = valid ? designHeight : 1
  const copies = height / width >= STRIP_ASPECT ? 2 : 1
  const margin = imposition === 'dye-sub' ? 0 : SHEET_MARGIN
  const gap = imposition === 'dye-sub' ? 0 : SHEET_GAP

  const cellWidth = (SHEET_WIDTH - 2 * margin - (copies - 1) * gap) / copies
  const cellHeight = SHEET_HEIGHT - 2 * margin
  const scale = Math.min(cellWidth / width, cellHeight / height)
  const copyWidth = Math.round(width * scale)
  const copyHeight = Math.round(height * scale)

  const groupWidth = copyWidth * copies + (copies - 1) * gap
  const startX = Math.round((SHEET_WIDTH - groupWidth) / 2)
  const y = Math.round((SHEET_HEIGHT - copyHeight) / 2)

  return {
    positions: Array.from({ length: copies }, (_, index) => ({
      x: startX + index * (copyWidth + gap),
      y,
      width: copyWidth,
      height: copyHeight,
    })),
  }
}

export async function exportStrip(
  design: StripDesign,
  layout: LayoutConfig,
  photos: (ImageBitmap | null)[],
  options: ExportOptions,
): Promise<void> {
  await waitForAssets(design)
  const canvas = render(design, layout, photos, { scale: clampScale(options.scale) })
  const blob = await encode(canvas, options.format, options.quality)
  download(blob, exportFilename(options.format))
}

export async function buildPrintSheet(
  design: StripDesign,
  layout: LayoutConfig,
  photos: (ImageBitmap | null)[],
  imposition: SheetImposition = 'home',
): Promise<HTMLCanvasElement> {
  await waitForAssets(design)

  const sheet = document.createElement('canvas')
  sheet.width = SHEET_WIDTH
  sheet.height = SHEET_HEIGHT
  const ctx = sheet.getContext('2d')
  if (!ctx) throw new Error('2d canvas context unavailable')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, SHEET_WIDTH, SHEET_HEIGHT)
  ctx.imageSmoothingQuality = 'high'

  const strip = render(design, layout, photos, { scale: PRINT_RENDER_SCALE })
  const fitted = fitDesign(design, layout)
  for (const { x, y, width, height } of printSheetLayout(
    fitted.canvasWidth,
    fitted.canvasHeight,
    imposition,
  ).positions) {
    ctx.drawImage(strip, x, y, width, height)
  }
  return sheet
}

/** Print sheet as a downloadable PNG (no `window.print`: QA gets a 300 dpi file). */
export async function exportPrintSheet(
  design: StripDesign,
  layout: LayoutConfig,
  photos: (ImageBitmap | null)[],
  imposition: SheetImposition = 'home',
): Promise<void> {
  const sheet = await buildPrintSheet(design, layout, photos, imposition)
  download(await encode(sheet, 'png', 1), printFilename(undefined, imposition))
}

/** Fonts and design images are best effort; `render()` still draws without them. */
async function waitForAssets(design: StripDesign): Promise<void> {
  try {
    await Promise.all([
      document.fonts ? document.fonts.ready : Promise.resolve(),
      preloadDesignImages(design),
    ])
  } catch {
    // A missing font or image must never block an export.
  }
}

const clampScale = (scale: number): number =>
  Math.min(3, Math.max(1, Math.round(Number.isFinite(scale) ? scale : 2)))

const clampQuality = (quality: number): number =>
  Math.min(1, Math.max(0.1, Number.isFinite(quality) ? quality : DEFAULT_QUALITY))

function encode(
  canvas: HTMLCanvasElement,
  format: ExportOptions['format'],
  quality: number,
): Promise<Blob> {
  const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png'
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error('The image could not be encoded.')),
      mime,
      format === 'jpeg' ? clampQuality(quality) : undefined,
    )
  })
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  // The click starts the download synchronously; revoking on the next tick is safe.
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
