import type { DesignElement } from '../../types/design.ts'
import { ELEMENT_TYPE_GLYPH, elementLabel } from './elements.ts'
import { headingClass, hintClass, panelClass } from './ui.ts'

const iconButtonClass =
  'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-gray-300 bg-white text-xs text-gray-700 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:h-8 pointer-coarse:w-8'

const iconDangerClass = `${iconButtonClass} text-red-700 hover:bg-red-50`

export function LayersPanel({
  elements,
  selectedId,
  onSelect,
  onReorder,
  onToggleLock,
  onDelete,
}: {
  elements: readonly DesignElement[]
  selectedId: string | null
  onSelect: (id: string) => void
  onReorder: (id: string, direction: 'up' | 'down') => void
  onToggleLock: (id: string) => void
  onDelete: (id: string) => void
}) {
  const ascending = [...elements].sort((a, b) => a.zIndex - b.zIndex)
  const rows = [...ascending].reverse()
  const slotIds = [...elements]
    .filter((element) => element.type === 'photoSlot')
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((element) => element.id)

  return (
    <aside aria-labelledby="designer-layers-heading" className={panelClass}>
      <h2 id="designer-layers-heading" className={headingClass}>
        Layers
      </h2>
      {rows.length === 0 ? (
        <p className={`${hintClass} mt-2`}>No elements yet — add one from the toolbox.</p>
      ) : (
        <ul className="mt-2 space-y-1">
          {rows.map((element) => {
            const position = ascending.findIndex((candidate) => candidate.id === element.id)
            const label = elementLabel(
              element,
              element.type === 'photoSlot' ? slotIds.indexOf(element.id) + 1 : undefined,
            )
            const selected = element.id === selectedId
            return (
              <li
                key={element.id}
                className={`flex items-center gap-0.5 rounded-md border px-1 ${
                  selected ? 'border-sky-400 bg-sky-50' : 'border-gray-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(element.id)}
                  aria-current={selected ? 'true' : undefined}
                  className="flex min-w-0 flex-1 items-center gap-1 rounded px-1 py-1 text-left text-xs text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                >
                  <span aria-hidden="true" className="w-4 shrink-0 text-center text-gray-400">
                    {ELEMENT_TYPE_GLYPH[element.type]}
                  </span>
                  <span className="truncate">{label}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Move ${label} up`}
                  className={iconButtonClass}
                  disabled={position === ascending.length - 1}
                  onClick={() => onReorder(element.id, 'up')}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Move ${label} down`}
                  className={iconButtonClass}
                  disabled={position === 0}
                  onClick={() => onReorder(element.id, 'down')}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label={element.locked ? `Unlock ${label}` : `Lock ${label}`}
                  aria-pressed={element.locked}
                  className={iconButtonClass}
                  onClick={() => onToggleLock(element.id)}
                >
                  <span aria-hidden="true">{element.locked ? '🔒' : '🔓'}</span>
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${label}`}
                  className={iconDangerClass}
                  onClick={() => onDelete(element.id)}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </aside>
  )
}
