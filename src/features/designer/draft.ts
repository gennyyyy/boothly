/**
 * One-gesture-one-history-entry editing: element changes are staged in a local draft
 * (rendered by the canvas overlay and the panels) and flushed to the store once, so a
 * drag or a slider sweep produces a single undo step instead of fifty micro-steps.
 */

import { useCallback, useMemo, useState } from 'react'
import { useBoothStore } from '../../store/boothStore.ts'
import type { ElementPatch } from '../../store/boothStore.ts'
import type { DesignElement } from '../../types/design.ts'

export interface ElementDraft {
  id: string
  patch: ElementPatch
}

export function mergePatches(a: ElementPatch, b: ElementPatch): ElementPatch {
  const merged: ElementPatch = { ...a, ...b }
  if (a.props || b.props) merged.props = { ...a.props, ...b.props }
  return merged
}

export function applyElementPatch(element: DesignElement, patch: ElementPatch): DesignElement {
  return { ...element, ...patch, props: { ...element.props, ...patch.props } } as DesignElement
}

export function useElementDraft() {
  const design = useBoothStore((state) => state.design)
  const updateElement = useBoothStore((state) => state.updateElement)
  const [draft, setDraft] = useState<ElementDraft | null>(null)

  const preview = useMemo(() => {
    if (!draft) return design
    return {
      ...design,
      elements: design.elements.map((element) =>
        element.id === draft.id ? applyElementPatch(element, draft.patch) : element,
      ),
    }
  }, [design, draft])

  const stage = (id: string, patch: ElementPatch): void => {
    setDraft((previous) =>
      previous && previous.id === id
        ? { id, patch: mergePatches(previous.patch, patch) }
        : { id, patch },
    )
  }

  /** Applies the pending draft (optionally merged with a final value) as one history entry. */
  const flush = (id?: string, patch?: ElementPatch): void => {
    const pending = draft && (id === undefined || draft.id === id) ? draft : null
    const targetId = pending?.id ?? id
    const merged = pending && patch ? mergePatches(pending.patch, patch) : (patch ?? pending?.patch)
    if (targetId !== undefined && merged) updateElement(targetId, merged)
    if (pending) setDraft(null)
  }

  const discard = useCallback((): void => setDraft(null), [])

  return { preview, draft, stage, flush, discard }
}
