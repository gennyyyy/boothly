/**
 * Pure design-space geometry shared by the layout engine and the compositor.
 * No canvas, no DOM — everything here is plain numbers and is unit-tested.
 */

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface SourceRect {
  sx: number
  sy: number
  sw: number
  sh: number
}

export type Rgb = [number, number, number]

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

/**
 * Source rectangle that cover-fills a slot, supporting the in-slot crop transform.
 *
 * `zoom` ≥ 1 (values below 1 are coerced) shrinks the source window, so the image
 * appears larger. `offsetX` / `offsetY` are design-space px and pan the *source
 * window*: positive values reveal more of the right / bottom of the photo. Offsets
 * are clamped so the window can never leave the photo bounds (no blank gaps).
 */
export function coverSourceRect(
  photoWidth: number,
  photoHeight: number,
  slotWidth: number,
  slotHeight: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0,
): SourceRect {
  const photoW = Math.max(1, photoWidth)
  const photoH = Math.max(1, photoHeight)
  const slotW = Math.max(1, slotWidth)
  const slotH = Math.max(1, slotHeight)
  const safeZoom = Number.isFinite(zoom) && zoom > 1 ? zoom : 1
  const scale = Math.max(slotW / photoW, slotH / photoH) * safeZoom
  const sw = Math.min(photoW, slotW / scale)
  const sh = Math.min(photoH, slotH / scale)
  const sx = clamp(photoW / 2 + offsetX / scale - sw / 2, 0, Math.max(0, photoW - sw))
  const sy = clamp(photoH / 2 + offsetY / scale - sh / 2, 0, Math.max(0, photoH - sh))
  return { sx, sy, sw, sh }
}

/** Rectangle that contain-fits a source image inside a box, centered. */
export function containRect(
  sourceWidth: number,
  sourceHeight: number,
  boxWidth: number,
  boxHeight: number,
): Rect {
  const sourceW = Math.max(1, sourceWidth)
  const sourceH = Math.max(1, sourceHeight)
  const boxW = Math.max(1, boxWidth)
  const boxH = Math.max(1, boxHeight)
  const scale = Math.min(boxW / sourceW, boxH / sourceH)
  const width = sourceW * scale
  const height = sourceH * scale
  return { x: (boxWidth - width) / 2, y: (boxHeight - height) / 2, width, height }
}

export interface GradientLine {
  start: { x: number; y: number }
  end: { x: number; y: number }
}

/**
 * Endpoints of a canvas-space linear gradient through the center. Angle follows CSS
 * conventions: 0° runs top → bottom, 90° left → right, 180° bottom → top.
 */
export function gradientLine(width: number, height: number, angleDeg: number): GradientLine {
  const radians = ((Number.isFinite(angleDeg) ? angleDeg : 0) * Math.PI) / 180
  const dx = Math.sin(radians)
  const dy = Math.cos(radians)
  const half = (Math.abs(width * dx) + Math.abs(height * dy)) / 2
  const cx = width / 2
  const cy = height / 2
  return {
    start: { x: cx - dx * half, y: cy - dy * half },
    end: { x: cx + dx * half, y: cy + dy * half },
  }
}

/** Footer font size as a fraction of canvas width (compositor + layout clearance). */
export const FOOTER_FONT_RATIO = 0.035

export interface FooterMetrics {
  fontSize: number
  dateSize: number
  footerBaseline: number
  dateBaseline: number
  /** Height of the bottom band (including padding) reserved for footer + date. */
  clearance: number
}

/**
 * Shared footer geometry so slot placement (layouts) and footer drawing (compositor)
 * agree on how much of the bottom band is occupied.
 */
export function footerMetrics(
  canvasWidth: number,
  canvasHeight: number,
  padding: number,
  hasFooter: boolean,
  hasDate: boolean,
): FooterMetrics {
  const pad = Math.max(0, padding)
  const fontSize = Math.max(1, canvasWidth * FOOTER_FONT_RATIO)
  const dateSize = fontSize * 0.8
  const footerBaseline = canvasHeight - pad
  const dateBaseline = footerBaseline - (hasFooter ? fontSize * 1.15 : 0)

  let clearance = pad
  // 0.8em covers the font ascent above the baseline; the extra 0.4em is breathing
  // room so the bottom slot never touches the footer text.
  if (hasFooter) clearance += fontSize * 1.2
  if (hasDate) clearance += (hasFooter ? fontSize * 1.15 : 0) + dateSize * 0.8

  return { fontSize, dateSize, footerBaseline, dateBaseline, clearance }
}

/** Local `YYYY-MM-DD` (no timezone shift). */
export function formatDateStamp(date: Date = new Date()): string {
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/**
 * Splits a text element's content into rendered lines: CRLF is normalised to LF and
 * empty lines are preserved (they still take a line's vertical space). An empty
 * string yields one empty line.
 */
export function splitTextLines(text: string): string[] {
  return text.replace(/\r\n/g, '\n').split('\n')
}

/** Clamps a render scale to a positive finite number (default 1). */
export function normalizeScale(scale?: number): number {
  return typeof scale === 'number' && Number.isFinite(scale) && scale > 0 ? scale : 1
}
