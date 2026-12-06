import { useId, useState } from 'react'
import type { DesignElement, StripDesign } from '../../types/design.ts'
import {
  CANVAS_PRESETS,
  MAX_CANVAS_SIZE,
  MIN_CANVAS_SIZE,
  clampCanvasSize,
  matchCanvasPreset,
} from './canvasPresets.ts'
import { ImageUploadField, SegmentedField } from './fields.tsx'
import type { UploadedImage } from './imageUpload.ts'
import { PresetGallery } from './PresetGallery.tsx'
import {
  buttonClass,
  hintClass,
  inputClass,
  labelClass,
  panelClass,
  sectionHeadingClass,
} from './ui.ts'

interface ToolboxProps {
  design: StripDesign
  onAddPreset: (element: DesignElement) => void
  onAddText: () => void
  onAddSticker: () => void
  onAddShape: () => void
  onAddSlot: () => void
  onAddImage: (image: UploadedImage) => void
  onResizeCanvas: (width: number, height: number) => void
}

function CanvasSizeForm({
  width,
  height,
  onResize,
}: {
  width: number
  height: number
  onResize: (width: number, height: number) => void
}) {
  const id = useId()
  return (
    <form
      key={`${width}x${height}`}
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        onResize(clampCanvasSize(Number(data.get('width'))), clampCanvasSize(Number(data.get('height'))))
      }}
    >
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <label htmlFor={`${id}-width`} className={labelClass}>
            Width
          </label>
          <input
            id={`${id}-width`}
            name="width"
            type="number"
            inputMode="numeric"
            min={MIN_CANVAS_SIZE}
            max={MAX_CANVAS_SIZE}
            step={10}
            defaultValue={width}
            className={`${inputClass} w-full text-left`}
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={`${id}-height`} className={labelClass}>
            Height
          </label>
          <input
            id={`${id}-height`}
            name="height"
            type="number"
            inputMode="numeric"
            min={MIN_CANVAS_SIZE}
            max={MAX_CANVAS_SIZE}
            step={10}
            defaultValue={height}
            className={`${inputClass} w-full text-left`}
          />
        </div>
      </div>
      <button type="submit" className={buttonClass}>
        Apply size
      </button>
    </form>
  )
}

export function Toolbox({
  design,
  onAddPreset,
  onAddText,
  onAddSticker,
  onAddShape,
  onAddSlot,
  onAddImage,
  onResizeCanvas,
}: ToolboxProps) {
  const slotCount = design.elements.filter((element) => element.type === 'photoSlot').length
  const preset = matchCanvasPreset(design.canvasWidth, design.canvasHeight)
  const [customOpen, setCustomOpen] = useState(false)
  const customId = useId()

  return (
    <aside aria-labelledby="designer-toolbox-heading" className={`${panelClass} space-y-4`}>
      <h2 id="designer-toolbox-heading" className={sectionHeadingClass}>
        Quick add
      </h2>

      <PresetGallery design={design} onAdd={onAddPreset} />

      <div className="space-y-2 border-t border-gray-200 pt-3">
        <button
          type="button"
          aria-expanded={customOpen}
          aria-controls={customId}
          onClick={() => setCustomOpen((open) => !open)}
          className={`${buttonClass} w-full justify-between`}
        >
          <span>Custom</span>
          <span aria-hidden="true" className="text-base leading-none">
            {customOpen ? '−' : '+'}
          </span>
        </button>

        <div id={customId} hidden={!customOpen} className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button type="button" className={buttonClass} onClick={onAddText}>
              Text
            </button>
            <button type="button" className={buttonClass} onClick={onAddSticker}>
              Sticker
            </button>
            <button type="button" className={buttonClass} onClick={onAddShape}>
              Shape
            </button>
            <ImageUploadField label="Image" className="w-full" onImage={onAddImage} />
            <button
              type="button"
              className={`${buttonClass} col-span-2`}
              disabled={slotCount >= 8}
              onClick={onAddSlot}
            >
              Photo slot ({slotCount}/8)
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2 border-t border-gray-200 pt-3">
        <h3 className={sectionHeadingClass}>Canvas</h3>
        <SegmentedField
          label="Preset"
          value={preset ?? 'custom'}
          options={CANVAS_PRESETS.map((item) => ({ value: item.id, label: item.label }))}
          onChange={(value) => {
            const next = CANVAS_PRESETS.find((item) => item.id === value)
            if (next) onResizeCanvas(next.width, next.height)
          }}
        />
        <CanvasSizeForm width={design.canvasWidth} height={design.canvasHeight} onResize={onResizeCanvas} />
        <p className={hintClass}>
          {design.canvasWidth} × {design.canvasHeight} px. Resizing keeps every element where it
          is — positions are not scaled.
        </p>
      </div>
    </aside>
  )
}
