import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { BRAND_TOKEN } from '../config/brand.ts'
import { suggestedPhotoCount } from '../lib/layouts.ts'
import { validateTemplate } from '../lib/storage.ts'
import type { DesignElement, Template } from '../types/design.ts'
import { STARTER_TEMPLATES, isStarterTemplate } from './starterTemplates.ts'

const EXPECTED = [
  { id: 'starter-minimal', name: 'Minimal', layout: 'vertical' },
  { id: 'starter-retro-film', name: 'Retro Film', layout: 'vertical' },
  { id: 'starter-kawaii', name: 'Kawaii', layout: 'vertical' },
  { id: 'starter-wedding', name: 'Wedding', layout: 'vertical' },
  { id: 'starter-party', name: 'Party', layout: 'grid-2x2' },
  { id: 'starter-dark', name: 'Dark Mode', layout: 'vertical' },
]

const photoSlots = (template: Template): DesignElement[] =>
  template.design.elements.filter((element) => element.type === 'photoSlot')

test('ships exactly six starter templates', () => {
  equal(STARTER_TEMPLATES.length, 6)
})

test('ids, names and layout types are pinned and unique', () => {
  deepEqual(
    STARTER_TEMPLATES.map((template) => ({
      id: template.id,
      name: template.name,
      layout: template.layout.type,
    })),
    EXPECTED,
  )
  equal(new Set(STARTER_TEMPLATES.map((template) => template.id)).size, 6)
  equal(new Set(STARTER_TEMPLATES.map((template) => template.name)).size, 6)
})

test('every starter passes the storage trust boundary', () => {
  for (const template of STARTER_TEMPLATES) {
    const result = validateTemplate(template)
    ok(result.ok, `${template.id}: ${result.ok ? '' : result.error}`)
    deepEqual(result.value, template)
    equal(template.thumbnail, null)
  }
})

test('every starter keeps the brand token in its footer', () => {
  for (const template of STARTER_TEMPLATES) {
    ok(template.design.footerText.includes(BRAND_TOKEN), template.id)
    equal(template.design.footerText, BRAND_TOKEN)
  }
})

test('photo slots match their layout photo count', () => {
  for (const template of STARTER_TEMPLATES) {
    const slots = photoSlots(template)
    equal(slots.length, suggestedPhotoCount(template.layout), template.id)
    deepEqual(
      slots.map((slot) => slot.zIndex).sort((a, b) => a - b),
      slots.map((_, index) => index),
      template.id,
    )
  }
})

test('decorations paint above the photo slots', () => {
  for (const template of STARTER_TEMPLATES) {
    const maxSlotZ = Math.max(...photoSlots(template).map((slot) => slot.zIndex))
    const decorations = template.design.elements.filter((element) => element.type !== 'photoSlot')
    ok(decorations.length > 0, `${template.id}: expected design elements`)
    ok(
      decorations.every((element) => element.zIndex > maxSlotZ),
      template.id,
    )
  }
})

test('element ids are unique inside each design', () => {
  for (const template of STARTER_TEMPLATES) {
    const ids = template.design.elements.map((element) => element.id)
    equal(new Set(ids).size, ids.length, template.id)
  }
})

test('JSON round-trip stays valid', () => {
  for (const template of STARTER_TEMPLATES) {
    const parsed: unknown = JSON.parse(JSON.stringify(template))
    const result = validateTemplate(parsed)
    ok(result.ok, `${template.id}: ${result.ok ? '' : result.error}`)
    deepEqual(result.value, template)
  }
})

test('isStarterTemplate matches only the built-in objects', () => {
  for (const template of STARTER_TEMPLATES) ok(isStarterTemplate(template))
  const copy: Template = { ...STARTER_TEMPLATES[0] }
  equal(isStarterTemplate(copy), false)
  equal(isStarterTemplate({ ...STARTER_TEMPLATES[0], id: 'imported-copy' }), false)
})
