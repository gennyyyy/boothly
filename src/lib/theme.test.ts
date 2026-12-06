import { test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'
import { THEME_ORDER, nextTheme, resolveTheme } from './theme.ts'

test('resolveTheme: explicit light and dark ignore the system preference', () => {
  equal(resolveTheme('light', false), 'light')
  equal(resolveTheme('light', true), 'light')
  equal(resolveTheme('dark', false), 'dark')
  equal(resolveTheme('dark', true), 'dark')
})

test('resolveTheme: system follows the OS preference', () => {
  equal(resolveTheme('system', false), 'light')
  equal(resolveTheme('system', true), 'dark')
})

test('resolveTheme: unknown or missing values fall back to the system preference', () => {
  equal(resolveTheme('sepia', false), 'light')
  equal(resolveTheme('sepia', true), 'dark')
  equal(resolveTheme(null, true), 'dark')
  equal(resolveTheme(undefined, false), 'light')
  equal(resolveTheme(42, true), 'dark')
})

test('nextTheme cycles light → dark → system → light', () => {
  equal(nextTheme('light'), 'dark')
  equal(nextTheme('dark'), 'system')
  equal(nextTheme('system'), 'light')
})

test('nextTheme: unknown values restart the cycle at light', () => {
  equal(nextTheme('sepia'), 'light')
  equal(nextTheme(null), 'light')
})

test('THEME_ORDER is the single source for the toggle cycle', () => {
  deepEqual([...THEME_ORDER], ['light', 'dark', 'system'])
})
