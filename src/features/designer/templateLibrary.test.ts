import { test } from 'node:test'
import { equal } from 'node:assert/strict'
import { BRAND } from '../../config/brand.ts'
import { templatesFilename } from './templateLibrary.ts'

test('template export filename follows the branding contract', () => {
  equal(
    templatesFilename(new Date(2026, 11, 7)),
    `${BRAND.exportFilePrefix}-templates-2026-12-07.json`,
  )
  equal(
    templatesFilename(new Date(2026, 0, 9)),
    `${BRAND.exportFilePrefix}-templates-2026-01-09.json`,
  )
})
