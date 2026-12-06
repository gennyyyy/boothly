import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { HANDLE_IDS, MIN_ELEMENT_SIZE, resizeBox } from './resize.ts'
import { rotateVector } from './transform.ts'

const close = (actual: number, expected: number, epsilon = 1e-9): void => {
  ok(Math.abs(actual - expected) < epsilon, `expected ${expected}, got ${actual}`)
}

const box = { x: 100, y: 100, width: 200, height: 100 }

test('every handle id has axis math', () => {
  equal(HANDLE_IDS.length, 8)
})

test('east handle grows width, keeps the left edge', () => {
  const next = resizeBox(box, 'e', { x: 20, y: 0 })
  equal(next.width, 220)
  equal(next.height, 100)
  equal(next.x, 100)
  equal(next.y, 100)
})

test('west handle keeps the right edge pinned', () => {
  const next = resizeBox(box, 'w', { x: 20, y: 0 })
  equal(next.width, 180)
  equal(next.x, 120)
  equal(next.x + next.width, 300)
})

test('south-east handle keeps the top-left corner pinned', () => {
  const next = resizeBox(box, 'se', { x: 10, y: 30 })
  equal(next.width, 210)
  equal(next.height, 130)
  equal(next.x, 100)
  equal(next.y, 100)
})

test('north-west handle keeps the bottom-right corner pinned', () => {
  const next = resizeBox(box, 'nw', { x: -10, y: -30 })
  equal(next.width, 210)
  equal(next.height, 130)
  close(next.x + next.width, 300)
  close(next.y + next.height, 200)
})

test('edge handles only touch their own axis', () => {
  const next = resizeBox(box, 's', { x: 999, y: 20 })
  equal(next.width, 200)
  equal(next.height, 120)
  equal(next.x, 100)
})

test('resizing clamps to the minimum size at the pinned edge', () => {
  const next = resizeBox(box, 'e', { x: -500, y: 0 })
  equal(next.width, MIN_ELEMENT_SIZE)
  equal(next.x, 100)
})

test('rotated resize pins the opposite corner in world space', () => {
  // 90° element: dragging the east handle down grows local width.
  const square = { x: 0, y: 0, width: 100, height: 50 }
  const next = resizeBox(square, 'e', { x: 20, y: 0 }, 90)
  equal(next.width, 120)
  equal(next.height, 50)

  // The left-edge midpoint is the anchor for an east-handle drag.
  const edgeMidpoint = (value: { x: number; y: number; width: number; height: number }) => {
    const local = rotateVector({ x: -value.width / 2, y: 0 }, 90)
    return { x: value.x + value.width / 2 + local.x, y: value.y + value.height / 2 + local.y }
  }
  const before = edgeMidpoint(square)
  const after = edgeMidpoint(next)
  close(after.x, before.x)
  close(after.y, before.y)
  close(after.x, 50)
  close(after.y, -25)
  // The element itself moved down by the half-width it gained.
  close(next.x, -10)
  close(next.y, 10)
})

test('unrotated corner drag pins the opposite corner', () => {
  const next = resizeBox(box, 'se', { x: 250, y: 150 })
  deepEqual(
    { x: next.x, y: next.y, width: next.width, height: next.height },
    { x: 100, y: 100, width: 450, height: 250 },
  )
})
