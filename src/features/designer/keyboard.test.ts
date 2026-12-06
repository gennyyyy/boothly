import { test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'
import { isEditableTarget, shortcutCommand } from './keyboard.ts'

test('ctrl/cmd+z is undo, ctrl/cmd+shift+z is redo', () => {
  deepEqual(shortcutCommand({ key: 'z', ctrlKey: true }), { type: 'undo' })
  deepEqual(shortcutCommand({ key: 'Z', metaKey: true }), { type: 'undo' })
  deepEqual(shortcutCommand({ key: 'z', ctrlKey: true, shiftKey: true }), { type: 'redo' })
  deepEqual(shortcutCommand({ key: 'y', ctrlKey: true }), { type: 'redo' })
})

test('ctrl+d duplicates, delete/backspace removes, escape deselects', () => {
  deepEqual(shortcutCommand({ key: 'd', ctrlKey: true }), { type: 'duplicate' })
  deepEqual(shortcutCommand({ key: 'D', metaKey: true }), { type: 'duplicate' })
  deepEqual(shortcutCommand({ key: 'Delete' }), { type: 'delete' })
  deepEqual(shortcutCommand({ key: 'Backspace' }), { type: 'delete' })
  deepEqual(shortcutCommand({ key: 'Escape' }), { type: 'deselect' })
})

test('arrows nudge 1 px, shift nudge 10 px', () => {
  deepEqual(shortcutCommand({ key: 'ArrowLeft' }), { type: 'nudge', dx: -1, dy: 0 })
  deepEqual(shortcutCommand({ key: 'ArrowRight' }), { type: 'nudge', dx: 1, dy: 0 })
  deepEqual(shortcutCommand({ key: 'ArrowUp' }), { type: 'nudge', dx: 0, dy: -1 })
  deepEqual(shortcutCommand({ key: 'ArrowDown' }), { type: 'nudge', dx: 0, dy: 1 })
  deepEqual(shortcutCommand({ key: 'ArrowUp', shiftKey: true }), { type: 'nudge', dx: 0, dy: -10 })
  deepEqual(shortcutCommand({ key: 'ArrowLeft', shiftKey: true }), {
    type: 'nudge',
    dx: -10,
    dy: 0,
  })
})

test('typing in a field suppresses every shortcut', () => {
  equal(shortcutCommand({ key: 'Delete' }, { editable: true }), null)
  equal(shortcutCommand({ key: 'z', ctrlKey: true }, { editable: true }), null)
  equal(shortcutCommand({ key: 'ArrowLeft' }, { editable: true }), null)
})

test('unrelated keys, alt combos and lone letters map to nothing', () => {
  equal(shortcutCommand({ key: 'a' }), null)
  equal(shortcutCommand({ key: 'z', altKey: true }), null)
  equal(shortcutCommand({ key: 'z', ctrlKey: true, altKey: true }), null)
  equal(shortcutCommand({ key: 'Enter' }), null)
  equal(shortcutCommand({ key: ' ' }), null)
  equal(shortcutCommand({ key: 'k', ctrlKey: true }), null)
})

test('isEditableTarget recognizes form fields and contenteditable', () => {
  equal(isEditableTarget({ tagName: 'INPUT' } as unknown as EventTarget), true)
  equal(isEditableTarget({ tagName: 'textarea' } as unknown as EventTarget), true)
  equal(isEditableTarget({ tagName: 'SELECT' } as unknown as EventTarget), true)
  equal(isEditableTarget({ isContentEditable: true } as unknown as EventTarget), true)
  equal(isEditableTarget({ tagName: 'BUTTON' } as unknown as EventTarget), false)
  equal(isEditableTarget(null), false)
  equal(isEditableTarget({} as unknown as EventTarget), false)
})
