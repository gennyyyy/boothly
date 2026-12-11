import { test } from 'node:test'
import { deepEqual, equal, ok } from 'node:assert/strict'
import { BRAND_TOKEN } from '../config/brand.ts'
import { footerMetrics } from '../lib/geometry.ts'
import { FILTER_CSS } from '../lib/filters.ts'
import { slotRects } from '../lib/layouts.ts'
import { validateTemplate } from '../lib/storage.ts'
import type { DesignElement, Template } from '../types/design.ts'
import { STARTER_TEMPLATES, isStarterTemplate } from './starterTemplates.ts'

const EXPECTED = [
  { id: 'starter-minimal', name: 'Minimal', layout: 'vertical', slots: 4 },
  { id: 'starter-retro-film', name: 'Retro Film', layout: 'vertical', slots: 4 },
  { id: 'starter-kawaii', name: 'Kawaii', layout: 'vertical', slots: 4 },
  { id: 'starter-wedding', name: 'Wedding', layout: 'vertical', slots: 4 },
  { id: 'starter-party', name: 'Party', layout: 'grid-2x2', slots: 4 },
  { id: 'starter-dark', name: 'Dark Mode', layout: 'vertical', slots: 4 },
  { id: 'starter-twin-strip', name: 'Twin Strip', layout: 'custom', slots: 8 },
  { id: 'starter-five-up', name: 'Five Up', layout: 'vertical', slots: 5 },
  { id: 'starter-contact-sheet', name: 'Contact Sheet', layout: 'custom', slots: 8 },
  { id: 'starter-wide-room', name: 'Wide Room', layout: 'custom', slots: 3 },
  { id: 'starter-story', name: 'Story', layout: 'vertical', slots: 2 },
  { id: 'starter-four-cut', name: 'Four Cut', layout: 'vertical', slots: 4 },
  { id: 'starter-mono-glam', name: 'Monochrome Glam', layout: 'vertical', slots: 4 },
  { id: 'starter-scrapbook', name: 'Scrapbook', layout: 'grid-2x2', slots: 4 },
  { id: 'starter-postcard-solo', name: 'Postcard Solo', layout: 'custom', slots: 1 },
  { id: 'starter-magazine-cover', name: 'Magazine Cover', layout: 'custom', slots: 1 },
  { id: 'starter-trading-card', name: 'Trading Card', layout: 'custom', slots: 1 },
  { id: 'starter-large-format', name: 'Large Format', layout: 'grid-2x2', slots: 4 },
  { id: 'starter-logo-strip', name: 'Logo Strip', layout: 'custom', slots: 3 },
  { id: 'starter-two-up', name: 'Two Up', layout: 'custom', slots: 2 },
  { id: 'starter-quince-blush', name: 'Quinceañera Blush', layout: 'vertical', slots: 4 },
  { id: 'starter-quince-butterfly', name: 'Quinceañera Butterfly', layout: 'custom', slots: 3 },
  { id: 'starter-art-deco', name: 'Art Deco', layout: 'vertical', slots: 4 },
  { id: 'starter-newsprint', name: 'Newsprint', layout: 'custom', slots: 3 },
  { id: 'starter-sage-wedding', name: 'Sage Wedding', layout: 'grid-2x2', slots: 4 },
  { id: 'starter-graduation', name: 'Graduation', layout: 'vertical', slots: 4 },
]

const photoSlots = (template: Template): DesignElement[] =>
  template.design.elements.filter((element) => element.type === 'photoSlot')

test('ships exactly the full starter set', () => {
  equal(STARTER_TEMPLATES.length, EXPECTED.length)
  equal(STARTER_TEMPLATES[0].id, 'starter-minimal')
})

test('ids, names and layout types are pinned and unique', () => {
  deepEqual(
    STARTER_TEMPLATES.map((template) => ({
      id: template.id,
      name: template.name,
      layout: template.layout.type,
    })),
    EXPECTED.map(({ id, name, layout }) => ({ id, name, layout })),
  )
  equal(new Set(STARTER_TEMPLATES.map((template) => template.id)).size, EXPECTED.length)
  equal(new Set(STARTER_TEMPLATES.map((template) => template.name)).size, EXPECTED.length)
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

test('photo slots match the authored slot count', () => {
  STARTER_TEMPLATES.forEach((template, index) => {
    const slots = photoSlots(template)
    equal(slots.length, EXPECTED[index].slots, template.id)
    deepEqual(
      slots.map((slot) => slot.zIndex).sort((a, b) => a - b),
      slots.map((_, slotIndex) => slotIndex),
      template.id,
    )
  })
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

test('every starter carries trend metadata', () => {
  const packs = new Map<string, number>()

  for (const template of STARTER_TEMPLATES) {
    const tags = template.tags
    ok(tags !== undefined && tags.length >= 1 && tags.length <= 6, `${template.id}: tags`)
    for (const tag of tags) {
      ok(/^[a-z0-9-]+:[a-z0-9-]+$/.test(tag), `${template.id}: tag ${tag}`)
    }

    const pack = template.pack
    ok(pack !== undefined, `${template.id}: pack`)
    ok(Number.isInteger(pack.order), `${template.id}: pack order`)
    packs.set(pack.id, pack.order)

    const filter = template.recommendedFilter
    ok(
      filter === null || (filter !== undefined && filter in FILTER_CSS),
      `${template.id}: recommendedFilter ${String(filter)}`,
    )
  }

  deepEqual(Object.fromEntries(packs), {
    classics: 0,
    formats: 3,
    'mono-glam': 1,
    scrapbook: 2,
    occasions: 4,
  })
})

test('starter packs are declared and ordered', () => {
  const packOrder = (id: string): number | undefined =>
    STARTER_TEMPLATES.find((template) => template.pack?.id === id)?.pack?.order

  equal(packOrder('classics'), 0)
  equal(packOrder('mono-glam'), 1)
  equal(packOrder('scrapbook'), 2)
  equal(packOrder('occasions'), 4)
  for (const template of STARTER_TEMPLATES) {
    ok(Number.isInteger(template.pack?.order), `${template.id}: pack order`)
  }
  equal(STARTER_TEMPLATES[0].id, 'starter-minimal')
})

test('photo slots stay clear of the footer band', () => {
  for (const template of STARTER_TEMPLATES) {
    const slots = slotRects(template.design, template.layout, photoSlots(template).length)
    const clearance = footerMetrics(
      template.design.canvasWidth,
      template.design.canvasHeight,
      template.layout.padding,
      true,
      template.design.dateStamp,
    ).clearance
    const bottom = Math.max(...slots.map((rect) => rect.y + rect.height))
    ok(bottom <= template.design.canvasHeight - clearance, `${template.id}: footer overlap`)
  }
})

test('isStarterTemplate matches only the built-in objects', () => {
  for (const template of STARTER_TEMPLATES) ok(isStarterTemplate(template))
  const copy: Template = { ...STARTER_TEMPLATES[0] }
  equal(isStarterTemplate(copy), false)
  equal(isStarterTemplate({ ...STARTER_TEMPLATES[0], id: 'imported-copy' }), false)
})
