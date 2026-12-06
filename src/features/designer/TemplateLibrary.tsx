/**
 * Template library: built-in starters + the user's saved templates. Thumbnails are
 * rendered live through the compositor (no stored dataURLs), and every action goes
 * through the store's template actions so persistence/storage errors stay in one place.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBoothStore } from '../../store/boothStore.ts'
import { STARTER_TEMPLATES, isStarterTemplate } from '../../templates/starterTemplates.ts'
import type { Template } from '../../types/design.ts'
import { ConfirmDialog, NameDialog } from './dialogs.tsx'
import { FileButton } from './fields.tsx'
import { TemplateThumbnail } from './TemplateThumbnail.tsx'
import { downloadJson, templatesFilename } from './templateLibrary.ts'
import { buttonClass, dangerButtonClass, hintClass } from './ui.ts'

type DialogState =
  | { kind: 'save' }
  | { kind: 'rename'; template: Template }
  | { kind: 'delete'; template: Template }
  | null

type Notice = { tone: 'ok' | 'error'; text: string } | null

function TemplateCard({
  template,
  onUse,
  onRename,
  onDuplicate,
  onDelete,
  onExport,
}: {
  template: Template
  onUse: () => void
  onRename: () => void
  onDuplicate: () => void
  onDelete: () => void
  onExport: () => void
}) {
  const starter = isStarterTemplate(template)
  return (
    <li className="flex flex-col rounded-lg border border-gray-200 bg-white p-2">
      <div className="flex h-40 items-center justify-center overflow-hidden rounded bg-gray-50 p-1">
        <TemplateThumbnail design={template.design} layout={template.layout} />
      </div>

      <div className="mt-2 flex flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-1">
          <h3 className="min-w-0 truncate text-sm font-medium text-gray-900" title={template.name}>
            {template.name}
          </h3>
          {starter && (
            <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-gray-500">
              Starter
            </span>
          )}
        </div>

        <div className="mt-auto flex flex-wrap gap-1">
          <button
            type="button"
            className={buttonClass}
            aria-label={`Use template: ${template.name}`}
            onClick={onUse}
          >
            Use template
          </button>
          {!starter && (
            <>
              <button
                type="button"
                className={buttonClass}
                aria-label={`Rename ${template.name}`}
                onClick={onRename}
              >
                Rename
              </button>
              <button
                type="button"
                className={buttonClass}
                aria-label={`Duplicate ${template.name}`}
                onClick={onDuplicate}
              >
                Duplicate
              </button>
              <button
                type="button"
                className={buttonClass}
                aria-label={`Export JSON for ${template.name}`}
                onClick={onExport}
              >
                Export JSON
              </button>
              <button
                type="button"
                className={dangerButtonClass}
                aria-label={`Delete ${template.name}`}
                onClick={onDelete}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  )
}

export function TemplateLibrary() {
  const userTemplates = useBoothStore((state) => state.templates)
  const storageError = useBoothStore((state) => state.storageError)
  const applyTemplate = useBoothStore((state) => state.applyTemplate)
  const saveTemplate = useBoothStore((state) => state.saveTemplate)
  const renameTemplate = useBoothStore((state) => state.renameTemplate)
  const duplicateTemplate = useBoothStore((state) => state.duplicateTemplate)
  const deleteTemplate = useBoothStore((state) => state.deleteTemplate)
  const importTemplates = useBoothStore((state) => state.importTemplates)
  const exportTemplates = useBoothStore((state) => state.exportTemplates)
  const setStorageError = useBoothStore((state) => state.setStorageError)
  const setBoothStep = useBoothStore((state) => state.setBoothStep)
  const navigate = useNavigate()
  const [dialog, setDialog] = useState<DialogState>(null)
  const [notice, setNotice] = useState<Notice>(null)

  const templates = [
    ...STARTER_TEMPLATES.map((template) => ({ key: `starter:${template.id}`, template })),
    ...userTemplates.map((template) => ({ key: `user:${template.id}`, template })),
  ]

  const startWithTemplate = (template: Template): void => {
    applyTemplate(template)
    setBoothStep('settings')
    navigate('/booth')
  }

  const confirmSave = (name: string): void => {
    saveTemplate(name)
    setNotice({ tone: 'ok', text: `Saved “${name}” to your templates.` })
    setDialog(null)
  }

  const confirmRename = (name: string): void => {
    if (dialog?.kind !== 'rename') return
    renameTemplate(dialog.template.id, name)
    setNotice({ tone: 'ok', text: `Renamed to “${name}”.` })
    setDialog(null)
  }

  const confirmDelete = (): void => {
    if (dialog?.kind !== 'delete') return
    const { template } = dialog
    deleteTemplate(template.id)
    setNotice({ tone: 'ok', text: `Deleted “${template.name}”.` })
    setDialog(null)
  }

  const exportAll = (): void => {
    downloadJson(exportTemplates(), templatesFilename())
    setNotice({ tone: 'ok', text: 'Exported your templates as JSON.' })
  }

  const exportOne = (template: Template): void => {
    downloadJson(JSON.stringify([template], null, 2), templatesFilename())
    setNotice({ tone: 'ok', text: `Exported “${template.name}”.` })
  }

  const handleImport = (file: File): void => {
    void file
      .text()
      .then((text) => {
        const result = importTemplates(text)
        if (result.ok) {
          const count = result.value.length
          setNotice({
            tone: 'ok',
            text: `Imported ${count} template${count === 1 ? '' : 's'}.`,
          })
        } else {
          setNotice({ tone: 'error', text: `Import failed: ${result.error}` })
        }
      })
      .catch(() => {
        setNotice({ tone: 'error', text: 'That file could not be read as JSON.' })
      })
  }

  return (
    <section aria-labelledby="template-library-heading" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h2 id="template-library-heading" className="text-xl font-semibold tracking-tight">
            Templates
          </h2>
          <p className={hintClass}>
            Pick a starter or one of your saved designs. Templates live on this device.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={buttonClass}
            onClick={() => setDialog({ kind: 'save' })}
          >
            Save current design as template
          </button>
          <FileButton
            label="Import JSON"
            accept="application/json,.json"
            onFile={handleImport}
          />
          <button
            type="button"
            className={buttonClass}
            onClick={exportAll}
            disabled={userTemplates.length === 0}
          >
            Export all
          </button>
        </div>
      </div>

      {storageError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-red-200 bg-red-50 p-2 text-xs text-red-800"
        >
          <span>Storage problem: {storageError}</span>
          <button
            type="button"
            className={buttonClass}
            onClick={() => setStorageError(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      {notice &&
        (notice.tone === 'ok' ? (
          <p role="status" className="text-sm text-emerald-700">
            {notice.text}
          </p>
        ) : (
          <p role="alert" className="text-sm text-red-700">
            {notice.text}
          </p>
        ))}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {templates.map(({ key, template }) => (
          <TemplateCard
            key={key}
            template={template}
            onUse={() => startWithTemplate(template)}
            onRename={() => setDialog({ kind: 'rename', template })}
            onDuplicate={() => {
              duplicateTemplate(template.id)
              setNotice({ tone: 'ok', text: `Duplicated “${template.name}”.` })
            }}
            onExport={() => exportOne(template)}
            onDelete={() => setDialog({ kind: 'delete', template })}
          />
        ))}
      </ul>

      {userTemplates.length === 0 && (
        <p className={hintClass}>
          No saved templates yet — save the current design, or design one from scratch.
        </p>
      )}

      <NameDialog
        open={dialog?.kind === 'save'}
        title="Save current design"
        label="Template name"
        initialValue="My template"
        confirmLabel="Save template"
        onConfirm={confirmSave}
        onClose={() => setDialog(null)}
      />

      <NameDialog
        open={dialog?.kind === 'rename'}
        title="Rename template"
        label="Template name"
        initialValue={dialog?.kind === 'rename' ? dialog.template.name : ''}
        confirmLabel="Rename"
        onConfirm={confirmRename}
        onClose={() => setDialog(null)}
      />

      <ConfirmDialog
        open={dialog?.kind === 'delete'}
        title="Delete template"
        message={`Delete “${dialog?.kind === 'delete' ? dialog.template.name : ''}”? It will be removed from this device.`}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onClose={() => setDialog(null)}
      />
    </section>
  )
}
