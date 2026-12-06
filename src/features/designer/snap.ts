/**
 * Drag snapping: alignment guides (canvas center + every other element's edges and
 * centers) first, 10 px grid as the fallback. Thresholds are design-space px, so the
 * stickiness is identical at every display scale.
 */

import type { Box } from './transform.ts'

export const GRID_SIZE = 10
export const SNAP_THRESHOLD = 10

export interface CanvasSize {
  width: number
  height: number
}

/** A guide line in design space: `x` is a vertical line, `y` a horizontal one. */
export interface Guide {
  axis: 'x' | 'y'
  position: number
}

export interface SnapResult {
  x: number
  y: number
  guides: Guide[]
}

interface AxisMatch {
  offset: number
  position: number
}

const bestMatch = (edges: number[], candidates: number[], threshold: number): AxisMatch | null => {
  let best: AxisMatch | null = null
  for (const edge of edges) {
    for (const candidate of candidates) {
      const offset = candidate - edge
      if (Math.abs(offset) > threshold) continue
      if (!best || Math.abs(offset) < Math.abs(best.offset)) best = { offset, position: candidate }
    }
  }
  return best
}

const gridSnap = (value: number, grid: number): number =>
  grid > 0 ? Math.round(value / grid) * grid : value

export function computeSnap(
  box: Box,
  targets: readonly Box[],
  canvas: CanvasSize,
  threshold = SNAP_THRESHOLD,
  grid = GRID_SIZE,
): SnapResult {
  const xCandidates = [canvas.width / 2]
  const yCandidates = [canvas.height / 2]
  for (const target of targets) {
    xCandidates.push(target.x, target.x + target.width / 2, target.x + target.width)
    yCandidates.push(target.y, target.y + target.height / 2, target.y + target.height)
  }

  const xMatch = bestMatch(
    [box.x, box.x + box.width / 2, box.x + box.width],
    xCandidates,
    threshold,
  )
  const yMatch = bestMatch(
    [box.y, box.y + box.height / 2, box.y + box.height],
    yCandidates,
    threshold,
  )

  const guides: Guide[] = []
  if (xMatch) guides.push({ axis: 'x', position: xMatch.position })
  if (yMatch) guides.push({ axis: 'y', position: yMatch.position })

  return {
    x: xMatch ? box.x + xMatch.offset : gridSnap(box.x, grid),
    y: yMatch ? box.y + yMatch.offset : gridSnap(box.y, grid),
    guides,
  }
}
