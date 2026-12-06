import { test } from 'node:test'
import { equal, ok } from 'node:assert/strict'
import {
  angleFromPointer,
  localDelta,
  normalizeAngle,
  rotateVector,
  snapAngle,
} from './transform.ts'

const close = (actual: number, expected: number, epsilon = 1e-9): void => {
  ok(Math.abs(actual - expected) < epsilon, `expected ${expected}, got ${actual}`)
}

test('normalizeAngle folds any angle into [0, 360)', () => {
  equal(normalizeAngle(0), 0)
  equal(normalizeAngle(370), 10)
  equal(normalizeAngle(-90), 270)
  equal(normalizeAngle(Number.NaN), 0)
})

test('rotateVector rotates clockwise in canvas coordinates', () => {
  const down = rotateVector({ x: 1, y: 0 }, 90)
  close(down.x, 0)
  close(down.y, 1)

  const back = rotateVector({ x: 0, y: 1 }, -90)
  close(back.x, 1)
  close(back.y, 0)
})

test('localDelta is the inverse of rotateVector', () => {
  const rotated = rotateVector({ x: 12, y: -7 }, 37)
  const local = localDelta(rotated.x, rotated.y, 37)
  close(local.x, 12)
  close(local.y, -7)
})

test('localDelta with a 90° rotation maps world-down to local-right', () => {
  const local = localDelta(0, 10, 90)
  close(local.x, 10)
  close(local.y, 0)
})

test('angleFromPointer measures from the handle pointing straight up', () => {
  const center = { x: 100, y: 100 }
  close(angleFromPointer({ x: 100, y: 40 }, center), 0) // above
  close(angleFromPointer({ x: 160, y: 100 }, center), 90) // right
  close(angleFromPointer({ x: 100, y: 160 }, center), 180) // below
  close(angleFromPointer({ x: 40, y: 100 }, center), 270) // left
})

test('snapAngle rounds to the step and stays normalized', () => {
  equal(snapAngle(7), 0)
  equal(snapAngle(23), 30)
  equal(snapAngle(359), 0)
  equal(snapAngle(97, 45), 90)
  equal(snapAngle(42, 0), 42)
})
