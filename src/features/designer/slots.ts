/**
 * Photo-slot mutations that keep the store invariant `settings.photoCount === slot count`
 * while preserving hand-placed slot geometry.
 */

import { slotRects } from '../../lib/layouts.ts'
import { useBoothStore } from '../../store/boothStore.ts'
import type { DesignElement } from '../../types/design.ts'
import { nextZIndex } from './elements.ts'

const MAX_SLOTS = 8

const slotElements = (elements: readonly DesignElement[]): DesignElement[] =>
  elements.filter((element) => element.type === 'photoSlot')

const nextSlotId = (elements: readonly DesignElement[]): string => {
  const used = new Set(slotElements(elements).map((element) => element.id))
  let index = 0
  while (used.has(`slot-${index}`)) index += 1
  return `slot-${index}`
}

/**
 * Re-applies the authored element list and syncs the photo count.
 *
 * ponytail: the store exposes no "change photoCount without regenerating slots" action,
 * so `setPhotoCount` (the only invariant funnel) rebuilds the slots from the layout and
 * the authored list is restored immediately afterwards. Side effect: a slot add/remove
 * resets undo history, because a count change does. A dedicated store action would
 * replace this pair.
 */
function applyAuthoredSlots(elements: DesignElement[]): void {
  const store = useBoothStore.getState()
  store.setPhotoCount(slotElements(elements).length)
  store.updateDesign({ elements }, false)
}

/** Adds one photo slot in the next grid position of the current layout (max 8). */
export function addPhotoSlot(): void {
  const store = useBoothStore.getState()
  const { design, layout } = store
  const slots = slotElements(design.elements)
  if (slots.length >= MAX_SLOTS) return

  const rects = slotRects(design, layout, slots.length + 1)
  const rect = rects[rects.length - 1]
  const element: DesignElement = {
    id: nextSlotId(design.elements),
    type: 'photoSlot',
    ...rect,
    rotation: 0,
    zIndex: nextZIndex(design.elements),
    locked: false,
    props: { offsetX: 0, offsetY: 0, zoom: 1 },
  }
  const elements = [...design.elements, element]
  store.addElement(element)
  applyAuthoredSlots(elements)
}

/** Deletes any element; slot deletion keeps at least one slot alive. */
export function removeElementSafely(id: string): void {
  const store = useBoothStore.getState()
  const element = store.design.elements.find((candidate) => candidate.id === id)
  if (!element) return

  if (element.type !== 'photoSlot') {
    store.removeElement(id)
    return
  }
  if (slotElements(store.design.elements).length <= 1) return

  const elements = store.design.elements.filter((candidate) => candidate.id !== id)
  store.removeElement(id)
  applyAuthoredSlots(elements)
}

/** Duplicates any element; a slot duplicate stays inside the 1–8 invariant. */
export function duplicateElementSafely(id: string): void {
  const store = useBoothStore.getState()
  const element = store.design.elements.find((candidate) => candidate.id === id)
  if (!element) return

  if (element.type === 'photoSlot') {
    if (slotElements(store.design.elements).length >= MAX_SLOTS) return
    store.duplicateElement(id)
    applyAuthoredSlots(useBoothStore.getState().design.elements)
    return
  }
  store.duplicateElement(id)
}
