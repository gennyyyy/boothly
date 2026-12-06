import { test } from 'node:test'
import { deepEqual, ok } from 'node:assert/strict'
import {
  containRect,
  coverSourceRect,
  footerMetrics,
  formatDateStamp,
  gradientLine,
  normalizeScale,
  splitTextLines,
} from './geometry.ts'

const close = (actual: number, expected: number, epsilon = 1e-6): void => {
  ok(Math.abs(actual - expected) <= epsilon, `expected ${actual} ≈ ${expected}`)
}

test('coverSourceRect fills a tall slot from a wide photo (center crop)', () => {
  const rect = coverSourceRect(1600, 900, 100, 150)

  close(rect.sw, 600)
  close(rect.sh, 900)
  close(rect.sx, 500) // (1600 - 600) / 2
  close(rect.sy, 0)
})

test('coverSourceRect zoom > 1 shrinks the source window around the center', () => {
  const rect = coverSourceRect(1600, 900, 100, 150, 2)

  close(rect.sw, 300)
  close(rect.sh, 450)
  close(rect.sx, 650)
  close(rect.sy, 225)
})

test('coverSourceRect clamps offsets so the crop never leaves the photo', () => {
  const maxRight = coverSourceRect(1600, 900, 100, 150, 1, 100000, 100000)
  close(maxRight.sx, 1000) // 1600 - 600
  close(maxRight.sy, 0) // 900 - 900

  const maxLeft = coverSourceRect(1600, 900, 100, 150, 1, -100000, -100000)
  close(maxLeft.sx, 0)
  close(maxLeft.sy, 0)
})

test('coverSourceRect converts design-space offsets to source pixels', () => {
  // 1600×900 photo in a 150×150 slot: cover scale 1/6 → 10 design px = 60 source px.
  const rect = coverSourceRect(1600, 900, 150, 150, 1, 10, 0)
  close(rect.sw, 900)
  close(rect.sh, 900)
  close(rect.sx, 410) // centered 350 + 10 / (1/6)
  close(rect.sy, 0)
})

test('coverSourceRect contains a portrait photo in a landscape slot', () => {
  const rect = coverSourceRect(900, 1600, 200, 100)

  close(rect.sw, 900)
  close(rect.sh, 450)
  close(rect.sx, 0)
  close(rect.sy, 575) // (1600 - 450) / 2
})

test('coverSourceRect coerces zoom below 1 to 1', () => {
  const plain = coverSourceRect(1600, 900, 100, 150, 1)
  const zoomedOut = coverSourceRect(1600, 900, 100, 150, 0.25)

  close(zoomedOut.sx, plain.sx)
  close(zoomedOut.sy, plain.sy)
  close(zoomedOut.sw, plain.sw)
  close(zoomedOut.sh, plain.sh)
})

test('containRect fits a landscape image into a square box, centered', () => {
  const rect = containRect(200, 100, 100, 100)

  close(rect.width, 100)
  close(rect.height, 50)
  close(rect.x, 0)
  close(rect.y, 25)
})

test('containRect fits a portrait image into a landscape box, centered', () => {
  const rect = containRect(100, 200, 200, 100)

  close(rect.width, 50)
  close(rect.height, 100)
  close(rect.x, 75)
  close(rect.y, 0)
})

test('gradientLine runs top-to-bottom at 0° and left-to-right at 90°', () => {
  const vertical = gradientLine(600, 800, 0)
  close(vertical.start.x, 300)
  close(vertical.start.y, 0)
  close(vertical.end.x, 300)
  close(vertical.end.y, 800)

  const horizontal = gradientLine(600, 800, 90)
  close(horizontal.start.x, 0)
  close(horizontal.start.y, 400)
  close(horizontal.end.x, 600)
  close(horizontal.end.y, 400)
})

test('gradientLine endpoints stay symmetric about the canvas center', () => {
  const line = gradientLine(600, 800, 37)

  close(line.start.x + line.end.x, 600)
  close(line.start.y + line.end.y, 800)
})

test('footerMetrics reserves a band that clears the footer and date', () => {
  const footerOnly = footerMetrics(600, 1800, 16, true, false)
  close(footerOnly.fontSize, 21)
  close(footerOnly.footerBaseline, 1784)
  close(footerOnly.clearance, 16 + 21 * 0.8)

  const both = footerMetrics(600, 1800, 16, true, true)
  ok(both.dateBaseline < both.footerBaseline)
  ok(both.clearance > footerOnly.clearance)

  const none = footerMetrics(600, 1800, 16, false, false)
  close(none.clearance, 16)
  close(none.dateBaseline, 1784)
})

test('formatDateStamp renders a local YYYY-MM-DD', () => {
  ok(formatDateStamp(new Date(2026, 0, 5)) === '2026-01-05')
  ok(formatDateStamp(new Date(2026, 11, 31)) === '2026-12-31')
})

test('normalizeScale defaults to 1 for missing or invalid scales', () => {
  close(normalizeScale(), 1)
  close(normalizeScale(0), 1)
  close(normalizeScale(-2), 1)
  close(normalizeScale(Number.NaN), 1)
  close(normalizeScale(3), 3)
})

test('splitTextLines keeps a single line as one entry', () => {
  deepEqual(splitTextLines('Just one line'), ['Just one line'])
})

test('splitTextLines splits multiple LF lines in order', () => {
  deepEqual(splitTextLines('first\nsecond\nthird'), ['first', 'second', 'third'])
})

test('splitTextLines preserves empty lines', () => {
  deepEqual(splitTextLines('top\n\nbottom'), ['top', '', 'bottom'])
  deepEqual(splitTextLines('top\n'), ['top', ''])
  deepEqual(splitTextLines('\n'), ['', ''])
})

test('splitTextLines normalizes CRLF to LF', () => {
  deepEqual(splitTextLines('first\r\nsecond'), ['first', 'second'])
  deepEqual(splitTextLines('a\r\n\r\nb'), ['a', '', 'b'])
})

test('splitTextLines returns one empty line for an empty string', () => {
  deepEqual(splitTextLines(''), [''])
})
