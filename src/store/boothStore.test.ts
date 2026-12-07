import { test } from 'node:test'
import { deepEqual, equal, notEqual, ok } from 'node:assert/strict'
import { useBoothStore } from './boothStore.ts'
import { STARTER_TEMPLATES } from '../templates/starterTemplates.ts'

const photoSlots = () =>
  useBoothStore.getState().design.elements.filter((element) => element.type === 'photoSlot')

/** Must stay first: the tests below mutate the store singleton. */
test('a fresh store starts on the first starter template', () => {
  const state = useBoothStore.getState()
  const minimal = STARTER_TEMPLATES[0]
  const slotCount = minimal.design.elements.filter((element) => element.type === 'photoSlot').length

  equal(state.templateId, minimal.id)
  equal(state.layout, minimal.layout)
  equal(state.design, minimal.design)
  equal(state.settings.photoCount, slotCount)
  equal(photoSlots().length, state.settings.photoCount)
})

test('setPhotoCount keeps photo slots in sync', () => {
  useBoothStore.getState().setPhotoCount(6)

  equal(useBoothStore.getState().settings.photoCount, 6)
  equal(photoSlots().length, 6)
})

test('applyLayoutPreset sets the preset layout and its suggested count', () => {
  useBoothStore.getState().applyLayoutPreset('grid-2x3')

  const state = useBoothStore.getState()
  equal(state.layout.type, 'grid-2x3')
  equal(state.settings.photoCount, 6)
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
