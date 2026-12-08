import { test } from 'node:test'
import { deepEqual, ok } from 'node:assert/strict'
import { BRAND } from '../config/brand.ts'
import { exportFilename, printFilename, printSheetLayout } from './export.ts'

const SHEET_WIDTH = 1200
const SHEET_HEIGHT = 1800

test('exportFilename uses the brand prefix, local date, and png extension', () => {
  deepEqual(
    exportFilename('png', new Date(2026, 0, 5)),
    `${BRAND.exportFilePrefix}-strip-2026-01-05.png`,
  )
})

test('exportFilename maps jpeg to a .jpg file', () => {
  deepEqual(
    exportFilename('jpeg', new Date(2026, 11, 31)),
    `${BRAND.exportFilePrefix}-strip-2026-12-31.jpg`,
  )
})

test('printFilename names the print sheet', () => {
  deepEqual(
    printFilename(new Date(2026, 6, 9)),
    `${BRAND.exportFilePrefix}-print-2026-07-09.png`,
  )
})

test('printSheetLayout duplicates strip-aspect designs side by side', () => {
  const { positions } = printSheetLayout(600, 1800)
  ok(positions.length === 2, `expected 2 copies, got ${positions.length}`)
  const [left, right] = positions
  ok(left.x + left.width <= right.x, 'copies must not overlap')
  deepEqual([left.y, left.width, left.height], [right.y, right.width, right.height])
})

test('printSheetLayout keeps strip copies inside the 1200×1800 sheet', () => {
  const { positions } = printSheetLayout(600, 1800)
  for (const copy of positions) {
    ok(copy.x >= 0 && copy.y >= 0, 'copy starts inside the sheet')
    ok(copy.x + copy.width <= SHEET_WIDTH, 'copy width fits')
    ok(copy.y + copy.height <= SHEET_HEIGHT, 'copy height fits')
  }
})

test('printSheetLayout centers one square copy', () => {
  const { positions } = printSheetLayout(1200, 1200)
  ok(positions.length === 1, `expected 1 copy, got ${positions.length}`)
  const [copy] = positions
  ok(copy.x + copy.width / 2 === SHEET_WIDTH / 2, 'centered horizontally')
  ok(copy.y + copy.height / 2 === SHEET_HEIGHT / 2, 'centered vertically')
  ok(copy.height === copy.width, 'square stays square')
})

test('printSheetLayout centers one postcard-aspect copy', () => {
  const { positions } = printSheetLayout(1200, 1800)
  ok(positions.length === 1, `expected 1 copy, got ${positions.length}`)
  const [copy] = positions
  ok(copy.x >= 0 && copy.y >= 0)
  ok(copy.x + copy.width <= SHEET_WIDTH && copy.y + copy.height <= SHEET_HEIGHT)
  ok(copy.x + copy.width / 2 === SHEET_WIDTH / 2, 'centered horizontally')
  ok(copy.y + copy.height / 2 === SHEET_HEIGHT / 2, 'centered vertically')
})

test('printSheetLayout falls back to a single copy for invalid dimensions', () => {
  for (const [width, height] of [
    [0, 1800],
    [600, Number.NaN],
    [-600, -1800],
  ]) {
    const { positions } = printSheetLayout(width, height)
    ok(positions.length === 1, `expected 1 copy for ${width}×${height}`)
  }
})

test("printSheetLayout 'home' keeps the 60 px margin and gap", () => {
  deepEqual(printSheetLayout(600, 1800), {
    positions: [
      { x: 60, y: 135, width: 510, height: 1530 },
      { x: 630, y: 135, width: 510, height: 1530 },
    ],
  })
})

test("printSheetLayout 'dye-sub' prints two exact borderless strip halves", () => {
  deepEqual(printSheetLayout(600, 1800, 'dye-sub'), {
    positions: [
      { x: 0, y: 0, width: 600, height: 1800 },
      { x: 600, y: 0, width: 600, height: 1800 },
    ],
  })
})

test("printSheetLayout 'dye-sub' fills the sheet with a postcard-aspect design", () => {
  deepEqual(printSheetLayout(1200, 1800, 'dye-sub'), {
    positions: [{ x: 0, y: 0, width: 1200, height: 1800 }],
  })
})

test("printSheetLayout 'dye-sub' centers one square copy without margins", () => {
  const { positions } = printSheetLayout(1200, 1200, 'dye-sub')
  deepEqual(positions, [{ x: 0, y: 300, width: 1200, height: 1200 }])
})

test('the dye-sub sheet gets its own filename suffix', () => {
  deepEqual(
    printFilename(new Date(2026, 6, 9), 'dye-sub'),
    `${BRAND.exportFilePrefix}-print-2026-07-09-dyesub.png`,
  )
  ok(printFilename(new Date(2026, 6, 9)) !== printFilename(new Date(2026, 6, 9), 'dye-sub'))
})
