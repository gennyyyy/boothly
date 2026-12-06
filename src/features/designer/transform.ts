/**
 * Rotation / coordinate math for the editor overlay. Pure and DOM-free so it runs
 * under `node --test` with type stripping.
 *
 * Canvas convention: +x right, +y down, positive rotation is clockwise on screen.
 */

export interface Point {
  x: number
  y: number
}

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export const toRadians = (degrees: number): number => (degrees * Math.PI) / 180

/** Normalizes any angle into [0, 360). */
export function normalizeAngle(degrees: number): number {
  if (!Number.isFinite(degrees)) return 0
  return ((degrees % 360) + 360) % 360
}

/** Rotates a vector by `degrees` (clockwise, canvas convention). */
export function rotateVector(vector: Point, degrees: number): Point {
  const radians = toRadians(degrees)
  const cos = Math.cos(radians)
  const sin = Math.sin(radians)
  return { x: vector.x * cos - vector.y * sin, y: vector.x * sin + vector.y * cos }
}

/** A pointer delta expressed in an element's local (unrotated) axes. */
export function localDelta(dx: number, dy: number, degrees: number): Point {
  return rotateVector({ x: dx, y: dy }, -degrees)
}

/**
 * Element rotation for a drag on the handle that starts straight above the center:
 * pointer above the center → 0°, pointer right of it → 90°.
 */
export function angleFromPointer(pointer: Point, center: Point): number {
  const degrees = (Math.atan2(pointer.y - center.y, pointer.x - center.x) * 180) / Math.PI
  return normalizeAngle(degrees + 90)
}

/** Snaps an angle to a step (Shift rotates in 15° increments). */
export function snapAngle(degrees: number, step = 15): number {
  if (!Number.isFinite(step) || step <= 0) return normalizeAngle(degrees)
  return normalizeAngle(Math.round(degrees / step) * step)
}
