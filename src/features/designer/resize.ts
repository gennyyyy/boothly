/**
 * Resize math for the eight overlay handles. The opposite edge/corner stays pinned in
 * *world* space even when the element is rotated: the center shift is expressed in the
 * element's local axes and rotated back into design space.
 */

import { rotateVector } from './transform.ts'
import type { Box, Point } from './transform.ts'

export type HandleId = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

export const HANDLE_AXES: Record<HandleId, { x: -1 | 0 | 1; y: -1 | 0 | 1 }> = {
  nw: { x: -1, y: -1 },
  n: { x: 0, y: -1 },
  ne: { x: 1, y: -1 },
  e: { x: 1, y: 0 },
  se: { x: 1, y: 1 },
  s: { x: 0, y: 1 },
  sw: { x: -1, y: 1 },
  w: { x: -1, y: 0 },
}

export const HANDLE_IDS = Object.keys(HANDLE_AXES) as HandleId[]

export const HANDLE_LABELS: Record<HandleId, string> = {
  nw: 'top left',
  n: 'top',
  ne: 'top right',
  e: 'right',
  se: 'bottom right',
  s: 'bottom',
  sw: 'bottom left',
  w: 'left',
}

/** CSS cursor per handle, rotated with the element (approximation, like every editor). */
export const HANDLE_CURSORS: Record<HandleId, string> = {
  nw: 'cursor-nwse-resize',
  n: 'cursor-ns-resize',
  ne: 'cursor-nesw-resize',
  e: 'cursor-ew-resize',
  se: 'cursor-nwse-resize',
  s: 'cursor-ns-resize',
  sw: 'cursor-nesw-resize',
  w: 'cursor-ew-resize',
}

export const MIN_ELEMENT_SIZE = 8

/**
 * @param local pointer delta in the element's local (unrotated) axes
 * @param rotation element rotation in degrees, rotation origin = element center
 */
export function resizeBox(
  box: Box,
  handle: HandleId,
  local: Point,
  rotation = 0,
  minSize = MIN_ELEMENT_SIZE,
): Box {
  const axes = HANDLE_AXES[handle]
  const width = Math.max(minSize, box.width + axes.x * local.x)
  const height = Math.max(minSize, box.height + axes.y * local.y)

  const localShift = {
    x: (axes.x * (width - box.width)) / 2,
    y: (axes.y * (height - box.height)) / 2,
  }
  const shift = rotateVector(localShift, rotation)
  const centerX = box.x + box.width / 2 + shift.x
  const centerY = box.y + box.height / 2 + shift.y

  return { x: centerX - width / 2, y: centerY - height / 2, width, height }
}
