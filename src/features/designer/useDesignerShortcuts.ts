import { useEffect, useRef } from 'react'
import { useBoothStore } from '../../store/boothStore.ts'
import { isEditableTarget, shortcutCommand } from './keyboard.ts'
import { duplicateElementSafely, removeElementSafely } from './slots.ts'

/**
 * Global designer shortcuts. Installed once per editor mount; handlers are kept in a ref
 * so the listener never re-binds while drafts change.
 */
export function useDesignerShortcuts({
  flush,
  discard,
}: {
  flush: () => void
  discard: () => void
}): void {
  const latest = useRef({ flush, discard })

  useEffect(() => {
    latest.current = { flush, discard }
  })

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      const command = shortcutCommand(event, { editable: isEditableTarget(event.target) })
      if (!command) return

      const store = useBoothStore.getState()
      const selected = store.design.elements.find(
        (element) => element.id === store.selectedElementId,
      )

      if (command.type === 'nudge' && (!selected || selected.locked)) return
      event.preventDefault()

      switch (command.type) {
        case 'undo':
          latest.current.discard()
          store.undo()
          return
        case 'redo':
          latest.current.discard()
          store.redo()
          return
        case 'duplicate':
          if (!selected) return
          latest.current.flush()
          duplicateElementSafely(selected.id)
          return
        case 'delete':
          if (!selected || selected.locked) return
          latest.current.flush()
          removeElementSafely(selected.id)
          return
        case 'nudge': {
          if (!selected) return
          latest.current.flush()
          // Re-read after the flush: the committed draft may have moved the element.
          const fresh = useBoothStore
            .getState()
            .design.elements.find((element) => element.id === selected.id)
          if (!fresh) return
          store.updateElement(selected.id, { x: fresh.x + command.dx, y: fresh.y + command.dy })
          return
        }
        case 'deselect':
          latest.current.flush()
          store.selectElement(null)
          return
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
}
