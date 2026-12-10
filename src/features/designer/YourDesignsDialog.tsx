/**
 * Gallery of the user's saved templates. Clicking a card opens it in the
 * advanced editor through the existing `/designer/:templateId` deep link.
 * The header trash button turns the grid into a multi-select for batch delete.
 * Rename/duplicate stay in the Home template library.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBoothStore } from '../../store/boothStore.ts'
import { ConfirmDialog, Modal } from './dialogs.tsx'
import { TemplateThumbnail } from './TemplateThumbnail.tsx'
import { buttonClass, dangerButtonClass, hintClass } from './ui.ts'

export function YourDesignsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const templates = useBoothStore((state) => state.templates)
  const deleteTemplate = useBoothStore((state) => state.deleteTemplate)
  const navigate = useNavigate()
  const [selecting, setSelecting] = useState(false)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [pendingDeleteIds, setPendingDeleteIds] = useState<string[] | null>(null)

  const cancelSelection = (): void => {
    setSelecting(false)
    setSelectedIds([])
  }

  const close = (): void => {
    cancelSelection()
    onClose()
  }

  const openDesign = (id: string): void => {
    close()
    navigate(`/designer/${id}`)
  }

  const toggleSelecting = (): void => {
    setSelecting((value) => !value)
    setSelectedIds([])
  }

  const toggleSelected = (id: string): void => {
    setSelectedIds((ids) =>
      ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id],
    )
  }

  const confirmDelete = (): void => {
    pendingDeleteIds?.forEach((id) => deleteTemplate(id))
    setPendingDeleteIds(null)
    cancelSelection()
  }

  const count = pendingDeleteIds?.length ?? 0

  return (
    <>
      <Modal
        open={open}
        title="Your designs"
        onClose={close}
        panelClassName="w-[min(44rem,calc(100vw-2rem))] max-h-[80vh] overflow-y-auto"
        action={
          templates.length > 0 ? (
            <button
              type="button"
              aria-label={selecting ? 'Cancel design selection' : 'Select designs to delete'}
              aria-pressed={selecting}
              onClick={toggleSelecting}
              // Bypasses dangerButtonClass: the unlayered bridge repaint (.bg-white/.text-red-700) would beat the pressed utilities.
              className="inline-flex items-center justify-center gap-1 rounded-md border border-line-strong bg-surface px-2 py-1 text-xs font-medium text-danger hover:bg-danger-surface aria-pressed:border-danger aria-pressed:bg-danger aria-pressed:text-danger-ink aria-pressed:hover:bg-danger pointer-coarse:min-h-9 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4h8v2" />
                <path d="M19 6l-1 14H6L5 6" />
                <path d="M10 11v5M14 11v5" />
              </svg>
            </button>
          ) : null
        }
      >
        {templates.length === 0 ? (
          <p className={hintClass}>
            No saved designs yet — finish a design and choose Save as template.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {templates.map((template) => {
              const selected = selecting && selectedIds.includes(template.id)
              return (
                <li
                  key={template.id}
                  className="flex flex-col gap-2 rounded-lg border border-gray-200 bg-white p-2"
                >
                  <button
                    type="button"
                    aria-label={
                      selecting
                        ? `${selected ? 'Deselect' : 'Select'} ${template.name} for deletion`
                        : `Open ${template.name}`
                    }
                    aria-pressed={selecting ? selected : undefined}
                    onClick={() =>
                      selecting ? toggleSelected(template.id) : openDesign(template.id)
                    }
                    className={`relative w-full rounded text-left transition-colors hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1 ${selected ? 'ring-2 ring-danger ring-offset-1' : ''}`}
                  >
                    <span className="relative flex h-40 items-center justify-center overflow-hidden rounded bg-gray-50 p-1">
                      <TemplateThumbnail design={template.design} layout={template.layout} />
                      {selected && (
                        <span className="absolute left-1 top-1 rounded bg-danger px-1.5 py-0.5 text-xs font-semibold text-danger-ink">
                          Selected
                        </span>
                      )}
                    </span>
                    <span
                      className="mt-2 block min-w-0 truncate text-sm font-medium text-gray-900"
                      title={template.name}
                    >
                      {template.name}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        {selecting && (
          <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
            <button type="button" className={buttonClass} onClick={cancelSelection}>
              Cancel
            </button>
            <button
              type="button"
              className={dangerButtonClass}
              disabled={selectedIds.length === 0}
              onClick={() => setPendingDeleteIds([...selectedIds])}
            >
              Delete selected ({selectedIds.length})
            </button>
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button type="button" className={buttonClass} onClick={close}>
            Close
          </button>
        </div>
      </Modal>

      <ConfirmDialog
        open={open && pendingDeleteIds !== null}
        title="Delete designs"
        message={`Delete ${count} design${count === 1 ? '' : 's'}? They will be removed from this device.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onClose={() => setPendingDeleteIds(null)}
      />
    </>
  )
}
