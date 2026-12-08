/**
 * Content-fitted output geometry (ADR-0008): the rendered viewport is the rotated
 * bounding box of every element plus intentional padding and the footer band.
 * Pure numbers only — no canvas, no DOM, no store.
 */

import { FOOTER_FONT_RATIO, footerMetrics } from './geometry.ts'
import type { DesignElement, LayoutConfig, StripDesign } from '../types/design.ts'

export const MIN_FITTED_SIZE = 200
export const MAX_FITTED_SIZE = 4000

interface Bounds {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

/** Axis-aligned bounds of an element after rotating its corners around its centre. */
function elementBounds(element: DesignElement): Bounds {
  const { x, y, width, height } = element
  const centreX = x + width / 2
  const centreY = y + height / 2
  const degrees = Number.isFinite(element.rotation) ? element.rotation : 0
  const radians = (degrees * Math.PI) / 180
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const cornerX of [x, x + width]) {
    for (const cornerY of [y, y + height]) {
      const rotatedX = centreX + (cornerX - centreX) * cos - (cornerY - centreY) * sin
      const rotatedY = centreY + (cornerX - centreX) * sin + (cornerY - centreY) * cos
      minX = Math.min(minX, rotatedX)
      minY = Math.min(minY, rotatedY)
      maxX = Math.max(maxX, rotatedX)
      maxY = Math.max(maxY, rotatedY)
    }
  }
  return { minX, minY, maxX, maxY }
}

/**
 * Returns a copy of `design` whose canvas is the rotated bounding box of its elements
 * plus `layout.padding` on every side and the footer/date clearance at the bottom.
 * Elements are translated into the new viewport; sizes, rotations and order are kept.
 * A positioned footer counts as content instead of a reserved band.
 * An element-less design is returned unchanged (strict identity).
 */
export function fitDesign(design: StripDesign, layout: LayoutConfig): StripDesign {
  if (design.elements.length === 0) return design

  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const element of design.elements) {
    const bounds = elementBounds(element)
    minX = Math.min(minX, bounds.minX)
    minY = Math.min(minY, bounds.minY)
    maxX = Math.max(maxX, bounds.maxX)
    maxY = Math.max(maxY, bounds.maxY)
  }

  const padding = Number.isFinite(layout.padding) ? Math.max(0, layout.padding) : 0
  let width = clamp(
    Math.round(maxX - minX + 2 * padding),
    MIN_FITTED_SIZE,
    MAX_FITTED_SIZE,
  )

  const positioned = design.footerPosition
  const footerText = design.footerText.trim()
  const hasFooter = footerText.length > 0
  if (positioned && hasFooter) {
    const fontSize = width * FOOTER_FONT_RATIO
    // ponytail: 0.62em average glyph width is a pure-code estimate; replace with
    // real text metrics (canvas measureText) when exact footer bounds matter.
    const footerWidth = Math.min(width * 0.9, footerText.length * fontSize * 0.62)
    minX = Math.min(minX, positioned.x - footerWidth / 2)
    maxX = Math.max(maxX, positioned.x + footerWidth / 2)
    minY = Math.min(minY, positioned.y - fontSize * 1.2)
    maxY = Math.max(maxY, positioned.y)
    width = clamp(Math.round(maxX - minX + 2 * padding), MIN_FITTED_SIZE, MAX_FITTED_SIZE)
  }

  const reservedFooter = hasFooter && positioned === undefined
  const clearance = footerMetrics(
    width,
    MIN_FITTED_SIZE,
    padding,
    reservedFooter,
    design.dateStamp,
  ).clearance
  const height = clamp(
    Math.round(maxY - minY + padding + clearance),
    MIN_FITTED_SIZE,
    MAX_FITTED_SIZE,
  )
  const shiftX = Math.round(padding - minX)
  const shiftY = Math.round(padding - minY)

  return {
    ...design,
    canvasWidth: width,
    canvasHeight: height,
    elements: design.elements.map((element) => ({
      ...element,
      x: element.x + shiftX,
      y: element.y + shiftY,
    })),
    ...(positioned
      ? { footerPosition: { x: positioned.x + shiftX, y: positioned.y + shiftY } }
      : {}),
  }
}
