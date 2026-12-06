import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { footerPalette, relativeLuminance } from './color.ts'
import type { BackgroundDesign } from '../types/design.ts'

const DARK = { text: '#111827', date: '#111827' }
const LIGHT = { text: '#f8fafc', date: '#f8fafc' }

const close = (actual: number, expected: number, epsilon = 1e-6): void => {
  ok(Math.abs(actual - expected) <= epsilon, `expected ${actual} ≈ ${expected}`)
}

const solid = (color: string): BackgroundDesign => ({ type: 'solid', color })

const pattern = (bg: string): BackgroundDesign => ({
  type: 'pattern',
  pattern: 'dots',
  fg: '#ffffff',
  bg,
  size: 24,
})

const gradient = (...colors: string[]): BackgroundDesign => ({
  type: 'gradient',
  angle: 0,
  stops: colors.map((color, index) => ({
    offset: colors.length === 1 ? 0 : index / (colors.length - 1),
    color,
  })),
})

test('relativeLuminance: black is 0 and white is 1', () => {
  equal(relativeLuminance('#000'), 0)
  equal(relativeLuminance('#ffffff'), 1)
})

test('relativeLuminance: known primaries and mid grays', () => {
  close(relativeLuminance('#f00') ?? Number.NaN, 0.2126)
  close(relativeLuminance('#0f0') ?? Number.NaN, 0.7152)
  close(relativeLuminance('#00f') ?? Number.NaN, 0.0722)
  close(relativeLuminance('#808080') ?? Number.NaN, 0.2158605001, 1e-9)
  close(relativeLuminance('#c0c0c0') ?? Number.NaN, 0.5271151257, 1e-9)
})

test('relativeLuminance: #rgb shorthand and case-insensitivity', () => {
  equal(relativeLuminance('#fff'), 1)
  equal(relativeLuminance('#FFF'), 1)
  close(relativeLuminance('#F00') ?? Number.NaN, 0.2126)
  close(relativeLuminance(' #fff ') ?? Number.NaN, 1)
})

test('relativeLuminance: invalid input returns null', () => {
  for (const value of ['red', '#12', '#12345', '#1234567', '#ggg', '#gggggg', '', '   ', 'rgb(0,0,0)']) {
    equal(relativeLuminance(value), null, `expected null for ${JSON.stringify(value)}`)
  }
})

test('footerPalette: light solid backgrounds use dark text', () => {
  deepEqual(footerPalette(solid('#ffffff')), DARK)
  deepEqual(footerPalette(solid('#f8fafc')), DARK)
})

test('footerPalette: near-black backgrounds use light text', () => {
  deepEqual(footerPalette(solid('#000000')), LIGHT)
  deepEqual(footerPalette(solid('#111827')), LIGHT)
  deepEqual(footerPalette(solid('#0b0b0b')), LIGHT)
})

test('footerPalette: mid-gray crosses the 0.5 luminance threshold', () => {
  // #bbb ≈ 0.497 luminance (below threshold), #bcbcbc ≈ 0.503 (at/above).
  deepEqual(footerPalette(solid('#808080')), LIGHT)
  deepEqual(footerPalette(solid('#bbb')), LIGHT)
  deepEqual(footerPalette(solid('#bcbcbc')), DARK)
})

test('footerPalette: gradient averages stop luminances', () => {
  deepEqual(footerPalette(gradient('#ffffff', '#ffffff')), DARK)
  // (1 + 0) / 2 = 0.5 → dark text at the boundary.
  deepEqual(footerPalette(gradient('#ffffff', '#000000')), DARK)
  deepEqual(footerPalette(gradient('#000000', '#000000')), LIGHT)
  // (0.7152 + 0) / 2 = 0.3576 → light text.
  deepEqual(footerPalette(gradient('#00ff00', '#000000')), LIGHT)
})

test('footerPalette: gradient ignores invalid stops when averaging', () => {
  deepEqual(footerPalette(gradient('#ffffff', '#zzzzzz')), DARK)
  deepEqual(footerPalette(gradient('#000000', '#zzzzzz')), LIGHT)
})

test('footerPalette: pattern backgrounds use the bg color', () => {
  deepEqual(footerPalette(pattern('#000000')), LIGHT)
  deepEqual(footerPalette(pattern('#ffffff')), DARK)
})

test('footerPalette: image backgrounds are assumed dark → light text', () => {
  deepEqual(footerPalette({ type: 'image', src: 'data:image/png;base64,abc' }), LIGHT)
})

test('footerPalette: invalid solid colors fall back to dark text', () => {
  deepEqual(footerPalette(solid('not-a-color')), DARK)
  deepEqual(footerPalette(solid('#12345')), DARK)
})
