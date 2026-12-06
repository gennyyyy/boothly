import { test } from 'node:test'
import { equal } from 'node:assert/strict'
import { useBoothStore } from '../../store/boothStore.ts'

/**
 * Store-owned behaviour, checked here because the P1c acceptance names an undo-depth
 * test and `store/boothStore.test.ts` belongs to the Architect pass. One editor gesture
 * maps to one store action (see `draft.ts`), so depth 50 is 50 undoable gestures.
 */
test('design history is capped at 50 snapshots', () => {
  const { updateDesign } = useBoothStore.getState()
  for (let index = 0; index < 60; index += 1) {
    updateDesign({ footerText: `line ${index}` })
  }

  equal(useBoothStore.getState().history.past.length, 50)
  equal(useBoothStore.getState().history.future.length, 0)

  for (let index = 0; index < 50; index += 1) useBoothStore.getState().undo()

  // The oldest surviving snapshot is the state before the 11th change.
  equal(useBoothStore.getState().design.footerText, 'line 9')
  equal(useBoothStore.getState().history.past.length, 0)

  useBoothStore.getState().undo() // empty stack: no-op
  equal(useBoothStore.getState().design.footerText, 'line 9')
})
