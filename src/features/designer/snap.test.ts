import { test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'
import { GRID_SIZE, SNAP_THRESHOLD, computeSnap } from './snap.ts'

const canvas = { width: 600, height: 1800 }
const box = { x: 0, y: 0, width: 100, height: 100 }

test('no nearby edges → grid fallback on both axes', () => {
  const result = computeSnap({ ...box, x: 13, y: 27 }, [], canvas)
  deepEqual(result, { x: 10, y: 30, guides: [] })
  equal(GRID_SIZE, 10)
})

test('right edge snaps to another element left edge with a guide', () => {
  const target = { x: 103, y: 900, width: 200, height: 100 }
  const result = computeSnap({ ...box, x: 0, y: 200 }, [target], canvas)
  equal(result.x, 3) // right edge 100 → 103
  deepEqual(result.guides, [{ axis: 'x', position: 103 }])
})

test('element centers align', () => {
  const target = { x: 400, y: 900, width: 100, height: 100 }
  const result = computeSnap({ ...box, x: 346, y: 200 }, [target], canvas)
  equal(result.x, 350) // centers: 396 → 400
  deepEqual(result.guides, [{ axis: 'x', position: 400 }])
})

test('canvas center snaps on both axes', () => {
  const result = computeSnap({ ...box, x: 240, y: 840 }, [], canvas)
  equal(result.x, 250)
  equal(result.y, 850)
  deepEqual(result.guides, [
    { axis: 'x', position: 300 },
    { axis: 'y', position: 900 },
  ])
})

test('edges beyond the threshold are ignored', () => {
  const target = { x: 130, y: 900, width: 50, height: 50 }
  const result = computeSnap({ ...box, x: 0, y: 200 }, [target], canvas, 10)
  equal(result.x, 0) // 130 - 100 = 30 > 10, grid keeps 0
  equal(result.guides.length, 0)
})

test('closest alignment wins when several are in range', () => {
  const nearer = { x: 102, y: 900, width: 100, height: 10 }
  const farther = { x: 94, y: 1200, width: 100, height: 10 }
  const result = computeSnap({ ...box, x: 0, y: 200 }, [farther, nearer], canvas)
  equal(result.x, 2) // right edge 100 → 102 beats 94 (6 away)
  deepEqual(result.guides, [{ axis: 'x', position: 102 }])
})

test('alignment snapping wins over grid rounding on the same axis', () => {
  const target = { x: 98, y: 900, width: 10, height: 10 }
  const result = computeSnap({ ...box, x: 0, y: 200 }, [target], canvas)
  equal(result.x, -2) // right edge 100 → 98, off the 10 px grid on purpose
  deepEqual(result.guides, [{ axis: 'x', position: 98 }])
})

test('threshold is configurable', () => {
  const target = { x: 105, y: 900, width: 10, height: 10 }
  equal(computeSnap({ ...box, x: 0, y: 200 }, [target], canvas, 4).guides.length, 0)
  equal(computeSnap({ ...box, x: 0, y: 200 }, [target], canvas, 6).guides.length, 1)
  equal(SNAP_THRESHOLD, 10)
})
