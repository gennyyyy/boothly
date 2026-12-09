import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EditorCanvas } from '../features/designer/EditorCanvas.tsx'
import { LayersPanel } from '../features/designer/LayersPanel.tsx'
import { PropertiesPanel } from '../features/designer/PropertiesPanel.tsx'
import { Toolbox } from '../features/designer/Toolbox.tsx'
import { useElementDraft } from '../features/designer/draft.ts'
import {
  createImageElement,
  createShapeElement,
  createStickerElement,
  createTextElement,
} from '../features/designer/elements.ts'
import type { UploadedImage } from '../features/designer/imageUpload.ts'
import { NameDialog } from '../features/designer/dialogs.tsx'
import { YourDesignsDialog } from '../features/designer/YourDesignsDialog.tsx'
import { addPhotoSlot, duplicateElementSafely, removeElementSafely } from '../features/designer/slots.ts'
import { buttonClass, hintClass, segmentedButtonClass } from '../features/designer/ui.ts'
import { useDesignerShortcuts } from '../features/designer/useDesignerShortcuts.ts'
import { fitDesign } from '../lib/fit.ts'
import { useBoothStore } from '../store/boothStore.ts'
import { STARTER_TEMPLATES } from '../templates/starterTemplates.ts'
import type { ElementPatch } from '../store/boothStore.ts'
import type { BackgroundDesign, DesignElement, FrameDesign } from '../types/design.ts'

type Tab = 'add' | 'properties' | 'layers'

const TABS: readonly { id: Tab; label: string }[] = [
  { id: 'add', label: 'Add' },
  { id: 'properties', label: 'Properties' },
  { id: 'layers', label: 'Layers' },
]

/** Sticky shell header + breathing room; mirrors `scroll-mt-24` on the editor stage. */
const STAGE_SCROLL_MARGIN = 96

/**
 * A Quick add tile lives below the canvas in the stacked layout, so the new element can
 * land off-screen. Bring the stage back into view — but only when it isn't already
 * substantially visible, so the 3-column desktop layout never jumps.
 */
function revealEditorStage(): void {
  requestAnimationFrame(() => {
    const stage = document.querySelector<HTMLElement>('[data-designer-stage]')
    if (!stage) return

    const rect = stage.getBoundingClientRect()
    const visibleTop = Math.max(rect.top, STAGE_SCROLL_MARGIN)
    const visibleBottom = Math.min(rect.bottom, window.innerHeight)
    const visibleRatio = rect.height > 0 ? Math.max(0, visibleBottom - visibleTop) / rect.height : 1
    if (visibleRatio >= 0.5) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    stage.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
  })
}

export function DesignerPage() {
  const { templateId } = useParams<{ templateId: string }>()
  const design = useBoothStore((state) => state.design)
  const layout = useBoothStore((state) => state.layout)
  const selectedElementId = useBoothStore((state) => state.selectedElementId)
  const history = useBoothStore((state) => state.history)
  const undo = useBoothStore((state) => state.undo)
  const redo = useBoothStore((state) => state.redo)
  const selectElement = useBoothStore((state) => state.selectElement)
  const addElement = useBoothStore((state) => state.addElement)
  const updateElement = useBoothStore((state) => state.updateElement)
  const reorderElement = useBoothStore((state) => state.reorderElement)
  const updateDesign = useBoothStore((state) => state.updateDesign)
  const saveTemplate = useBoothStore((state) => state.saveTemplate)
  const templates = useBoothStore((state) => state.templates)
  const applyTemplate = useBoothStore((state) => state.applyTemplate)
  const { preview, stage, flush, discard } = useElementDraft()
  const [tab, setTab] = useState<Tab>('add')
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [savedTemplate, setSavedTemplate] = useState<string | null>(null)
  const [designsOpen, setDesignsOpen] = useState(false)

  const appliedTemplate = useRef<string | null>(null)
  const resolvedTemplate = templateId
    ? (templates.find((candidate) => candidate.id === templateId) ??
      STARTER_TEMPLATES.find((candidate) => candidate.id === templateId))
    : undefined

  // Loads `/designer/:templateId` once per param, before paint so the current design
  // never flashes. User templates win over starters with the same id.
  useLayoutEffect(() => {
    if (!templateId) {
      appliedTemplate.current = null
      return
    }
    if (!resolvedTemplate || appliedTemplate.current === templateId) return
    appliedTemplate.current = templateId
    discard() // a staged element edit belongs to the design being replaced
    applyTemplate(resolvedTemplate)
  }, [templateId, resolvedTemplate, applyTemplate, discard])

  const missingTemplate = templateId !== undefined && resolvedTemplate === undefined

  // The editor keeps the reference canvas; outputs (preview, download) are fitted.
  const fitted = fitDesign(preview, layout)

  const element = preview.elements.find((candidate) => candidate.id === selectedElementId) ?? null
  const slotIds = preview.elements
    .filter((candidate) => candidate.type === 'photoSlot')
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .map((candidate) => candidate.id)
  const slotNumber = element && element.type === 'photoSlot' ? slotIds.indexOf(element.id) + 1 : undefined

  useDesignerShortcuts({ flush, discard })

  const stageElement = (patch: ElementPatch): void => {
    if (element) stage(element.id, patch)
  }
  const commitElement = (patch?: ElementPatch): void => {
    if (element) flush(element.id, patch)
    else flush()
  }
  const select = (id: string | null): void => {
    flush()
    selectElement(id)
    if (id) setTab('properties')
  }
  const handleUndo = (): void => {
    discard()
    undo()
  }
  const handleRedo = (): void => {
    discard()
    redo()
  }
  const handleDuplicate = (): void => {
    if (!element) return
    flush()
    duplicateElementSafely(element.id)
  }
  const handleDelete = (): void => {
    if (!element) return
    flush()
    removeElementSafely(element.id)
  }
  const handleBackground = (background: BackgroundDesign): void => {
    updateDesign({ background })
  }
  const handleFrame = (frame: FrameDesign): void => {
    updateDesign({ frame })
  }
  const handleResizeCanvas = (canvasWidth: number, canvasHeight: number): void => {
    flush()
    updateDesign({ canvasWidth, canvasHeight })
  }
  const addText = (): void => {
    flush()
    addElement(createTextElement(preview))
  }
  const addSticker = (): void => {
    flush()
    addElement(createStickerElement(preview))
  }
  const addShape = (): void => {
    flush()
    addElement(createShapeElement(preview))
  }
  const addImage = (image: UploadedImage): void => {
    flush()
    addElement(createImageElement(image, preview))
  }
  const addSlot = (): void => {
    flush()
    addPhotoSlot()
  }
  const addPreset = (element: DesignElement): void => {
    flush()
    addElement(element)
    revealEditorStage()
  }

  return (
    <div className="@container space-y-4">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          <li>
            <Link
              to="/"
              className="rounded-full px-1 underline underline-offset-2 transition-colors hover:bg-raised hover:text-ink"
            >
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-ink">
            Design maker
          </li>
        </ol>
      </nav>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl tracking-tight text-ink xl:text-3xl">Design maker</h1>
          <p className={hintClass}>
            Reference {preview.canvasWidth} × {preview.canvasHeight} px · Output{' '}
            {fitted.canvasWidth} × {fitted.canvasHeight} px · {preview.elements.length} elements
            {templateId ? ` · template ${templateId}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex gap-2" role="group" aria-label="History">
            <button
              type="button"
              className={buttonClass}
              onClick={handleUndo}
              disabled={history.past.length === 0}
            >
              Undo
            </button>
            <button
              type="button"
              className={buttonClass}
              onClick={handleRedo}
              disabled={history.future.length === 0}
            >
              Redo
            </button>
          </div>
          <Link to="/designer" className={buttonClass}>
            Guided setup
          </Link>
          <button type="button" className={buttonClass} onClick={() => setDesignsOpen(true)}>
            Your designs
          </button>
          <button
            type="button"
            className={buttonClass}
            onClick={() => setSavingTemplate(true)}
          >
            Save as template
          </button>
        </div>
      </header>

      {missingTemplate && (
        <p
          role="status"
          className="rounded-lg border border-line bg-raised px-3 py-2 text-xs text-ink-muted"
        >
          Template not found — editing current design
        </p>
      )}

      {savedTemplate && (
        <p role="status" className="text-xs text-emerald-700">
          Saved “{savedTemplate}” to your templates.
        </p>
      )}

      <div className="flex gap-1 @5xl:hidden" role="group" aria-label="Editor panels">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={segmentedButtonClass}
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 @5xl:grid @5xl:grid-cols-[15rem_minmax(0,1fr)_18rem] @5xl:items-start @7xl:grid-cols-[17rem_minmax(0,1fr)_20rem]">
        <div
          className={`order-2 @5xl:order-none @5xl:col-start-1 @5xl:row-start-1 ${
            tab === 'add' ? '' : 'hidden @5xl:block'
          }`}
        >
          <Toolbox
            design={preview}
            onAddPreset={addPreset}
            onAddText={addText}
            onAddSticker={addSticker}
            onAddShape={addShape}
            onAddSlot={addSlot}
            onAddImage={addImage}
            onResizeCanvas={handleResizeCanvas}
          />
        </div>

        <div className="order-1 @5xl:order-none @5xl:col-start-2 @5xl:row-start-1">
          <EditorCanvas
            design={preview}
            layout={layout}
            selectedId={selectedElementId}
            onSelect={select}
            onStage={stage}
            onCommit={() => flush()}
            onCancel={discard}
          />
        </div>

        <div className="order-3 flex flex-col gap-3 @5xl:order-none @5xl:col-start-3 @5xl:row-start-1">
          <div className={tab === 'properties' ? '' : 'hidden @5xl:block'}>
            <PropertiesPanel
              element={element}
              slotNumber={slotNumber}
              background={design.background}
              frame={design.frame}
              onStage={stageElement}
              onCommit={commitElement}
              onDuplicate={handleDuplicate}
              onDelete={handleDelete}
              onBackground={handleBackground}
              onFrame={handleFrame}
            />
          </div>
          <div className={tab === 'layers' ? '' : 'hidden @5xl:block'}>
            <LayersPanel
              elements={preview.elements}
              selectedId={selectedElementId}
              onSelect={select}
              onReorder={(id, direction) => {
                flush()
                reorderElement(id, direction)
              }}
              onToggleLock={(id) => {
                flush()
                const target = preview.elements.find((candidate) => candidate.id === id)
                if (target) updateElement(id, { locked: !target.locked })
              }}
              onDelete={(id) => {
                flush()
                removeElementSafely(id)
              }}
            />
          </div>
        </div>
      </div>

      <YourDesignsDialog open={designsOpen} onClose={() => setDesignsOpen(false)} />

      <NameDialog
        open={savingTemplate}
        title="Save as template"
        label="Template name"
        initialValue="My template"
        confirmLabel="Save template"
        onConfirm={(name) => {
          flush()
          saveTemplate(name)
          setSavingTemplate(false)
          setSavedTemplate(name)
        }}
        onClose={() => setSavingTemplate(false)}
      />
    </div>
  )
}
