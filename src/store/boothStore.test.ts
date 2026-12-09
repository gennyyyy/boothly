import { test } from 'node:test'
import { deepEqual, equal, notEqual, ok } from 'node:assert/strict'
import { useBoothStore } from './boothStore.ts'
import { photoSlotCount } from '../lib/layouts.ts'
import { STARTER_TEMPLATES } from '../templates/starterTemplates.ts'
import type { LayoutConfig, StripDesign } from '../types/design.ts'

const photoSlots = () =>
  useBoothStore.getState().design.elements.filter((element) => element.type === 'photoSlot')

/** Must stay first: the tests below mutate the store singleton. */
test('a fresh store starts on the first starter template', () => {
  const state = useBoothStore.getState()
  const minimal = STARTER_TEMPLATES[0]
  const slotCount = minimal.design.elements.filter((element) => element.type === 'photoSlot').length

  equal(state.boothStep, 'template')
  equal(state.templateId, minimal.id)
  equal(state.layout, minimal.layout)
  equal(state.design, minimal.design)
  equal(photoSlotCount(state.design), slotCount)
  equal(photoSlots().length, photoSlotCount(state.design))
  equal(Object.hasOwn(state.settings, 'photoCount'), false)
})

test('applyLayoutPreset sets the preset layout and its slot count', () => {
  useBoothStore.getState().applyLayoutPreset('grid-2x3')

  const state = useBoothStore.getState()
  equal(state.layout.type, 'grid-2x3')
  equal(photoSlotCount(state.design), 6)
  equal(photoSlots().length, 6)
})

test('updateDesign is undoable', () => {
  const store = useBoothStore
  const before = store.getState().design

  store.getState().updateDesign({ footerText: 'Custom footer' })
  notEqual(store.getState().design, before)
  equal(store.getState().design.footerText, 'Custom footer')

  store.getState().undo()
  deepEqual(store.getState().design, before)
})

test('a new design change after undo clears the redo stack', () => {
  const store = useBoothStore

  store.getState().updateDesign({ dateStamp: true })
  store.getState().undo()
  ok(store.getState().history.future.length > 0)

  store.getState().updateDesign({ dateStamp: false })
  equal(store.getState().history.future.length, 0)
})

test('replaceDesign applies a snapshot and clears template, selection, and history', () => {
  const store = useBoothStore
  const layout: LayoutConfig = {
    type: 'custom',
    columns: 1,
    rows: 4,
    gap: 12,
    padding: 40,
    slotAspectRatio: 4 / 3,
    slotCornerRadius: 6,
    slotBorder: { color: '#111827', width: 0, style: 'none' },
  }
  const design: StripDesign = {
    canvasWidth: 600,
    canvasHeight: 1800,
    background: { type: 'solid', color: '#FFFFFF' },
    frame: { style: 'none', color: '#111827', width: 0, cornerRadius: 0 },
    elements: [
      {
        id: 'guided-title',
        type: 'text',
        x: 40,
        y: 12,
        width: 520,
        height: 46,
        rotation: 0,
        zIndex: 100,
        locked: false,
        props: {
          text: 'Hello',
          font: 'Inter',
          size: 34,
          color: '#111827',
          weight: 600,
          align: 'center',
          letterSpacing: 8,
          outline: null,
          shadow: null,
        },
      },
    ],
    footerText: '{{brand}}',
    dateStamp: false,
  }

  // Dirty the store first so the reset assertions below mean something.
  store.getState().updateDesign({ footerText: 'before replaceDesign' })
  store.getState().selectElement('guided-title')
  ok(store.getState().history.past.length > 0)

  store.getState().replaceDesign(layout, design)

  const state = store.getState()
  equal(state.layout, layout)
  equal(state.design, design)
  equal(state.templateId, null)
  equal(state.selectedElementId, null)
  deepEqual(state.history, { past: [], future: [] })
})
