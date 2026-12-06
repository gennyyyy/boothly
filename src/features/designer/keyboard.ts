/**
 * Keyboard shortcut mapping for the designer. Pure: the caller passes the event fields
 * and whether the event originated in a text field, which suppresses every shortcut.
 */

export interface ShortcutKey {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  shiftKey?: boolean
  altKey?: boolean
}

export type Shortcut =
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'duplicate' }
  | { type: 'delete' }
  | { type: 'nudge'; dx: number; dy: number }
  | { type: 'deselect' }

export function shortcutCommand(
  event: ShortcutKey,
  options: { editable?: boolean } = {},
): Shortcut | null {
  if (options.editable) return null
  if (event.altKey) return null

  const accel = Boolean(event.ctrlKey || event.metaKey)
  const lower = event.key.length === 1 ? event.key.toLowerCase() : event.key

  if (accel) {
    if (lower === 'z') return event.shiftKey ? { type: 'redo' } : { type: 'undo' }
    if (lower === 'y') return { type: 'redo' }
    if (lower === 'd') return { type: 'duplicate' }
    return null
  }

  if (event.key === 'Delete' || event.key === 'Backspace') return { type: 'delete' }
  if (event.key === 'Escape') return { type: 'deselect' }

  const step = event.shiftKey ? 10 : 1
  switch (event.key) {
    case 'ArrowLeft':
      return { type: 'nudge', dx: -step, dy: 0 }
    case 'ArrowRight':
      return { type: 'nudge', dx: step, dy: 0 }
    case 'ArrowUp':
      return { type: 'nudge', dx: 0, dy: -step }
    case 'ArrowDown':
      return { type: 'nudge', dx: 0, dy: step }
    default:
      return null
  }
}

/** True for text-entry targets; duck-typed so the module also imports under Node. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false
  const element = target as { tagName?: string; isContentEditable?: boolean }
  const tag = element.tagName?.toUpperCase()
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || element.isContentEditable === true
}
