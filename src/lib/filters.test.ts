import { test } from 'node:test'
import { deepEqual, ok } from 'node:assert/strict'
import {
  FILTER_CSS,
  FILTER_MATRICES,
  FILTER_STACKS,
  applyColorMatrix,
  compileFilterStack,
  opToMatrix,
} from './filters.ts'
import type { FilterId } from '../types/design.ts'

const FILTER_IDS: FilterId[] = [
  'none',
  'bw',
  'sepia',
  'vintage',
  'warm',
  'cool',
  'highContrast',
]

const close = (actual: number, expected: number, epsilon = 1e-6): void => {
  ok(Math.abs(actual - expected) <= epsilon, `expected ${actual} ≈ ${expected}`)
}

const pixelClose = (actual: readonly number[], expected: readonly number[]): void => {
  actual.forEach((value, index) => close(value, expected[index]))
}

test('every filter id has a CSS string, a stack, and a compiled matrix', () => {
  deepEqual(Object.keys(FILTER_CSS).sort(), [...FILTER_IDS].sort())
  deepEqual(Object.keys(FILTER_STACKS).sort(), [...FILTER_IDS].sort())
  deepEqual(Object.keys(FILTER_MATRICES).sort(), [...FILTER_IDS].sort())
  ok(FILTER_IDS.every((id) => FILTER_CSS[id].length > 0))
})

test('FILTER_CSS pins the documented strings (valid in CSS filter: and ctx.filter)', () => {
  deepEqual(FILTER_CSS, {
    none: 'none',
    bw: 'grayscale(1)',
    sepia: 'sepia(0.8)',
    vintage: 'sepia(0.5) contrast(1.1) brightness(0.95) saturate(0.8)',
    warm: 'sepia(0.25) saturate(1.2) hue-rotate(-10deg)',
    cool: 'saturate(0.9) hue-rotate(12deg) brightness(1.05)',
    highContrast: 'contrast(1.4)',
  })
})

test('FILTER_MATRICES is the compiled form of FILTER_STACKS', () => {
  for (const id of FILTER_IDS) {
    deepEqual(FILTER_MATRICES[id].matrix, compileFilterStack(FILTER_STACKS[id]).matrix)
    deepEqual(FILTER_MATRICES[id].offset, compileFilterStack(FILTER_STACKS[id]).offset)
  }
})

test('"none" is the identity transform', () => {
  pixelClose(applyColorMatrix([0.25, 0.5, 0.75], FILTER_MATRICES.none), [0.25, 0.5, 0.75])
})

test('grayscale(1) turns red into its luma', () => {
  pixelClose(applyColorMatrix([1, 0, 0], FILTER_MATRICES.bw), [0.2126, 0.2126, 0.2126])
  pixelClose(applyColorMatrix([0, 1, 0], FILTER_MATRICES.bw), [0.7152, 0.7152, 0.7152])
})

test('sepia(1) turns red into the known sepia vector', () => {
  pixelClose(applyColorMatrix([1, 0, 0], opToMatrix({ type: 'sepia', amount: 1 })), [
    0.393, 0.349, 0.272,
  ])
})

test('sepia(0.8) interpolates toward the full sepia matrix', () => {
  pixelClose(applyColorMatrix([1, 0, 0], FILTER_MATRICES.sepia), [
    0.393 + 0.607 * 0.2,
    0.349 - 0.349 * 0.2,
    0.272 - 0.272 * 0.2,
  ])
})

test('brightness scales linearly and keeps black/white fixed', () => {
  pixelClose(applyColorMatrix([0, 0, 0], opToMatrix({ type: 'brightness', amount: 2 })), [0, 0, 0])
  pixelClose(applyColorMatrix([1, 1, 1], opToMatrix({ type: 'brightness', amount: 2 })), [2, 2, 2])
  pixelClose(applyColorMatrix([0.5, 0.5, 0.5], opToMatrix({ type: 'brightness', amount: 2 })), [1, 1, 1])
  pixelClose(applyColorMatrix([0.7, 0.7, 0.7], opToMatrix({ type: 'brightness', amount: 0 })), [0, 0, 0])
})

test('contrast pivots around 0.5, clipping beyond the 0–1 range', () => {
  const contrast = opToMatrix({ type: 'contrast', amount: 1.4 })
  pixelClose(applyColorMatrix([0.5, 0.5, 0.5], contrast), [0.5, 0.5, 0.5])
  pixelClose(applyColorMatrix([0, 0, 0], contrast), [-0.2, -0.2, -0.2])
  pixelClose(applyColorMatrix([1, 1, 1], contrast), [1.2, 1.2, 1.2])
  pixelClose(applyColorMatrix([0, 0, 0], opToMatrix({ type: 'contrast', amount: 0 })), [
    0.5, 0.5, 0.5,
  ])
})

test('saturate(0) collapses color to luma', () => {
  pixelClose(applyColorMatrix([1, 0, 0], opToMatrix({ type: 'saturate', amount: 0 })), [
    0.213, 0.213, 0.213,
  ])
})

test('hue-rotate(360) is the identity within floating-point noise', () => {
  pixelClose(applyColorMatrix([0.2, 0.6, 0.9], opToMatrix({ type: 'hue-rotate', degrees: 360 })), [
    0.2, 0.6, 0.9,
  ])
})

test('compiling a stack equals applying its ops one by one', () => {
  const stack = compileFilterStack([
    { type: 'sepia', amount: 0.5 },
    { type: 'brightness', amount: 0.7 },
    { type: 'hue-rotate', degrees: 33 },
  ])
  let manual: readonly number[] = [0.2, 0.6, 0.9]
  for (const op of [
    { type: 'sepia', amount: 0.5 } as const,
    { type: 'brightness', amount: 0.7 } as const,
    { type: 'hue-rotate', degrees: 33 } as const,
  ]) {
    manual = applyColorMatrix(manual, opToMatrix(op))
  }
  pixelClose(applyColorMatrix([0.2, 0.6, 0.9], stack), manual)
})

test('filter order matters when composing', () => {
  const sepiaThenContrast = compileFilterStack([
    { type: 'sepia', amount: 1 },
    { type: 'contrast', amount: 1.4 },
  ])
  const contrastThenSepia = compileFilterStack([
    { type: 'contrast', amount: 1.4 },
    { type: 'sepia', amount: 1 },
  ])

  const first = applyColorMatrix([1, 0, 0], sepiaThenContrast)[0]
  const second = applyColorMatrix([1, 0, 0], contrastThenSepia)[0]
  ok(Math.abs(first - second) > 0.05, 'stack order should change the result')
})
