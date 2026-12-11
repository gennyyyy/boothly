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
import { ConfirmDialog, Modal, NameDialog } from './dialogs.tsx'
import { TemplateThumbnail } from './TemplateThumbnail.tsx'
import { buttonClass, dangerButtonClass, hintClass } from './ui.ts'

type DialogState =
  | { kind: 'preview'; template: Template }
  | { kind: 'rename'; template: Template }
  | { kind: 'delete'; template: Template }
  | null

type Notice = { tone: 'ok' | 'error'; text: string } | null

function TemplateCard({
  template,
  onPreview,
  onRename,
  onDuplicate,
  onDelete,
}: {
  template: Template
  onPreview: () => void
  onRename: () => void
  onDuplicate: () => void
  onDelete: () => void
}) {
  const starter = isStarterTemplate(template)
  return (
    <li className="flex flex-col rounded-lg border border-gray-200 bg-white p-2 lg:p-3">
      <div className="flex h-40 items-center justify-center overflow-hidden rounded bg-gray-50 p-1 lg:h-48 xl:h-56 2xl:h-64">
        <TemplateThumbnail design={template.design} layout={template.layout} />
      </div>

      <div className="mt-2 flex flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-1">
          <h3 className="min-w-0 truncate text-sm font-medium text-gray-900 lg:text-base" title={template.name}>
            {template.name}
          </h3>
          {starter && (
            <span className="shrink-0 rounded bg-gray-100 px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wide text-gray-500">
              Starter
            </span>
          )}
        </div>

        <div className="mt-auto flex flex-wrap gap-1">
          <button
            type="button"
            className={buttonClass}
            aria-label={`Preview template: ${template.name}`}
            onClick={onPreview}
          >
            Preview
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
  const applyTemplate = useBoothStore((state) => state.applyTemplate)
  const renameTemplate = useBoothStore((state) => state.renameTemplate)
  const duplicateTemplate = useBoothStore((state) => state.duplicateTemplate)
  const deleteTemplate = useBoothStore((state) => state.deleteTemplate)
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
    setBoothStep('capture')
    navigate('/booth')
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

  /** Preview's primary action: apply the template and jump to the booth. */
  const usePreviewTemplate = (): void => {
    if (dialog?.kind !== 'preview') return
    startWithTemplate(dialog.template)
    setDialog(null)
  }

  return (
    <section aria-labelledby="template-library-heading" className="space-y-4 lg:space-y-6">
      <div className="space-y-1">
        <h2 id="template-library-heading" className="text-xl font-semibold tracking-tight lg:text-2xl">
          Templates
        </h2>
        <p className={hintClass}>
          Pick a starter or one of your saved designs. Templates live on this device.
        </p>
      </div>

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

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4 xl:grid-cols-5 2xl:grid-cols-6">
        {templates.map(({ key, template }) => (
          <TemplateCard
            key={key}
            template={template}
            onPreview={() => setDialog({ kind: 'preview', template })}
            onRename={() => setDialog({ kind: 'rename', template })}
            onDuplicate={() => {
              duplicateTemplate(template.id)
              setNotice({ tone: 'ok', text: `Duplicated “${template.name}”.` })
            }}
            onDelete={() => setDialog({ kind: 'delete', template })}
          />
        ))}
      </ul>

      {userTemplates.length === 0 && (
        <p className={hintClass}>
          No saved templates yet — design one from scratch.
        </p>
      )}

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

      <Modal
        open={dialog?.kind === 'preview'}
        title={dialog?.kind === 'preview' ? dialog.template.name : ''}
        panelClassName="w-[min(30rem,calc(100vw-2rem))]"
        onClose={() => setDialog(null)}
      >
        {/* Definite height: TemplateThumbnail measures its parent to render large. */}
        <div className="flex h-[60vh] max-h-[36rem] items-center justify-center overflow-hidden rounded bg-gray-50 p-2">
          {dialog?.kind === 'preview' && (
            <TemplateThumbnail design={dialog.template.design} layout={dialog.template.layout} />
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={() => setDialog(null)}>
            Close
          </button>
          <button type="button" className={buttonClass} onClick={usePreviewTemplate}>
            Use template
          </button>
        </div>
      </Modal>
    </section>
  )
}
