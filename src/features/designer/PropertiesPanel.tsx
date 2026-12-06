import { resolveBrandTokens } from '../../config/brand.ts'
import { GOOGLE_FONTS } from '../../lib/fonts.ts'
import type { ElementPatch } from '../../store/boothStore.ts'
import type {
  BackgroundDesign,
  DesignElement,
  FrameDesign,
  PhotoSlotProps,
  ShapeProps,
  StickerProps,
  TextProps,
} from '../../types/design.ts'
import { BackgroundPanel } from './BackgroundPanel.tsx'
import { SHAPE_LABELS, SHAPES, STICKER_EMOJI, elementLabel } from './elements.ts'
import {
  ColorField,
  ImageUploadField,
  NumberField,
  RangeField,
  SegmentedField,
  SelectField,
  TextAreaField,
  ToggleField,
} from './fields.tsx'
import { FramePanel } from './FramePanel.tsx'
import {
  buttonClass,
  dangerButtonClass,
  headingClass,
  hintClass,
  labelClass,
  panelClass,
} from './ui.ts'

type Stage = (patch: ElementPatch) => void
type Commit = (patch?: ElementPatch) => void

const WEIGHT_OPTIONS = [
  { value: '300', label: 'Light' },
  { value: '400', label: 'Regular' },
  { value: '500', label: 'Medium' },
  { value: '600', label: 'Semibold' },
  { value: '700', label: 'Bold' },
  { value: '800', label: 'Extra bold' },
]

const ALIGN_OPTIONS = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Center' },
  { value: 'right', label: 'Right' },
] as const

const FONT_OPTIONS = GOOGLE_FONTS.map((font) => ({ value: font, label: font }))

/** Mirrors the storage trust boundary (`validateTemplate` rejects longer text). */
const MAX_TEXT_LENGTH = 500

function TextFields({ props, onStage, onCommit }: { props: TextProps; onStage: Stage; onCommit: Commit }) {
  const outline = props.outline
  const shadow = props.shadow
  const resolved = resolveBrandTokens(props.text)

  return (
    <div className="space-y-3">
      <TextAreaField
        label="Text"
        value={props.text}
        rows={2}
        maxLength={MAX_TEXT_LENGTH}
        onChange={(text) => onStage({ props: { text } })}
        onCommit={() => onCommit()}
      />
      {resolved !== props.text && <p className={hintClass}>Renders as: {resolved}</p>}
      <SelectField
        label="Font"
        value={props.font}
        options={FONT_OPTIONS}
        onChange={(font) => onCommit({ props: { font } })}
      />
      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label="Size"
          value={props.size}
          min={8}
          max={400}
          onChange={(size) => onStage({ props: { size: Math.max(8, size) } })}
          onCommit={(size) => onCommit({ props: { size } })}
        />
        <SelectField
          label="Weight"
          value={String(props.weight)}
          options={WEIGHT_OPTIONS}
          onChange={(weight) => onCommit({ props: { weight: Number(weight) } })}
        />
      </div>
      <ColorField
        label="Color"
        value={props.color}
        onChange={(color) => onStage({ props: { color } })}
        onCommit={() => onCommit()}
      />
      <SegmentedField
        label="Align"
        value={props.align}
        options={ALIGN_OPTIONS}
        onChange={(align) => onCommit({ props: { align } })}
      />
      <RangeField
        label="Letter spacing"
        value={props.letterSpacing}
        min={-5}
        max={40}
        onChange={(letterSpacing) => onStage({ props: { letterSpacing } })}
        onCommit={() => onCommit()}
      />
      <ToggleField
        label="Outline"
        checked={outline !== null}
        onChange={(on) => onCommit({ props: { outline: on ? { width: 4, color: '#ffffff' } : null } })}
      />
      {outline && (
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            label="Width"
            value={outline.width}
            min={1}
            max={40}
            onChange={(width) => onStage({ props: { outline: { ...outline, width } } })}
            onCommit={(width) => onCommit({ props: { outline: { ...outline, width } } })}
          />
          <ColorField
            label="Outline"
            value={outline.color}
            onChange={(color) => onStage({ props: { outline: { ...outline, color } } })}
            onCommit={() => onCommit()}
          />
        </div>
      )}
      <ToggleField
        label="Shadow"
        checked={shadow !== null}
        onChange={(on) =>
          onCommit({
            props: {
              shadow: on ? { blur: 8, offsetX: 0, offsetY: 4, color: '#00000080' } : null,
            },
          })
        }
      />
      {shadow && (
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            label="Blur"
            value={shadow.blur}
            min={0}
            max={80}
            onChange={(blur) => onStage({ props: { shadow: { ...shadow, blur } } })}
            onCommit={(blur) => onCommit({ props: { shadow: { ...shadow, blur } } })}
          />
          <ColorField
            label="Shadow"
            value={shadow.color}
            onChange={(color) => onStage({ props: { shadow: { ...shadow, color } } })}
            onCommit={() => onCommit()}
          />
          <NumberField
            label="Offset X"
            value={shadow.offsetX}
            min={-60}
            max={60}
            onChange={(offsetX) => onStage({ props: { shadow: { ...shadow, offsetX } } })}
            onCommit={(offsetX) => onCommit({ props: { shadow: { ...shadow, offsetX } } })}
          />
          <NumberField
            label="Offset Y"
            value={shadow.offsetY}
            min={-60}
            max={60}
            onChange={(offsetY) => onStage({ props: { shadow: { ...shadow, offsetY } } })}
            onCommit={(offsetY) => onCommit({ props: { shadow: { ...shadow, offsetY } } })}
          />
        </div>
      )}
    </div>
  )
}

function StickerFields({ props, onCommit }: { props: StickerProps; onCommit: Commit }) {
  return (
    <div className="space-y-2">
      <p className={labelClass}>Emoji</p>
      {/* `ElementPatch['props']` intersects StickerProps.src with ImageProps.src, so `null`
          is not expressible there; an empty string is falsy for the compositor. */}
      <div className="grid grid-cols-8 gap-1">
        {STICKER_EMOJI.map((emoji) => (
          <button
            key={emoji}
            type="button"
            aria-label={`Use ${emoji}`}
            aria-pressed={props.emoji === emoji && !props.src}
            className="inline-flex h-7 items-center justify-center rounded-md border border-gray-300 bg-white text-base leading-none hover:bg-gray-50 aria-pressed:border-gray-900 aria-pressed:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
            onClick={() => onCommit({ props: { emoji, src: '' } })}
          >
            {emoji}
          </button>
        ))}
      </div>
      <ImageUploadField
        label="Custom image"
        onImage={(image) => onCommit({ props: { emoji: null, src: image.src } })}
      />
      {props.src && (
        <img
          src={props.src}
          alt="Custom sticker preview"
          className="h-16 w-16 rounded border border-gray-200 object-contain"
        />
      )}
    </div>
  )
}

function ShapeFields({ props, onStage, onCommit }: { props: ShapeProps; onStage: Stage; onCommit: Commit }) {
  return (
    <div className="space-y-2">
      <SegmentedField
        label="Shape"
        value={props.shape}
        options={SHAPES.map((shape) => ({ value: shape, label: SHAPE_LABELS[shape] }))}
        onChange={(shape) => onCommit({ props: { shape } })}
      />
      <ToggleField
        label="Fill"
        checked={props.fill !== 'none'}
        onChange={(on) => onCommit({ props: { fill: on ? '#fbcfe8' : 'none' } })}
      />
      {props.fill !== 'none' && (
        <ColorField
          label="Fill color"
          value={props.fill}
          onChange={(fill) => onStage({ props: { fill } })}
          onCommit={() => onCommit()}
        />
      )}
      <ColorField
        label="Stroke"
        value={props.stroke}
        onChange={(stroke) => onStage({ props: { stroke } })}
        onCommit={() => onCommit()}
      />
      <NumberField
        label="Stroke width"
        value={props.strokeWidth}
        min={0}
        max={40}
        onChange={(strokeWidth) => onStage({ props: { strokeWidth } })}
        onCommit={(strokeWidth) => onCommit({ props: { strokeWidth } })}
      />
      {props.shape === 'rect' && (
        <NumberField
          label="Corner radius"
          value={props.cornerRadius}
          min={0}
          max={200}
          onChange={(cornerRadius) => onStage({ props: { cornerRadius } })}
          onCommit={(cornerRadius) => onCommit({ props: { cornerRadius } })}
        />
      )}
    </div>
  )
}

function PhotoSlotFields({
  props,
  onStage,
  onCommit,
}: {
  props: PhotoSlotProps
  onStage: Stage
  onCommit: Commit
}) {
  return (
    <div className="space-y-2">
      <p className={hintClass}>Crop applied to the photo that lands in this slot.</p>
      <RangeField
        label="Offset X"
        value={props.offsetX}
        min={-300}
        max={300}
        onChange={(offsetX) => onStage({ props: { offsetX } })}
        onCommit={() => onCommit()}
      />
      <RangeField
        label="Offset Y"
        value={props.offsetY}
        min={-300}
        max={300}
        onChange={(offsetY) => onStage({ props: { offsetY } })}
        onCommit={() => onCommit()}
      />
      <RangeField
        label="Zoom"
        value={props.zoom}
        min={1}
        max={4}
        step={0.05}
        format={(value) => `${value.toFixed(2)}×`}
        onChange={(zoom) => onStage({ props: { zoom } })}
        onCommit={() => onCommit()}
      />
    </div>
  )
}

function ElementFields({
  element,
  slotNumber,
  onStage,
  onCommit,
  onDuplicate,
  onDelete,
}: {
  element: DesignElement
  slotNumber?: number
  onStage: Stage
  onCommit: Commit
  onDuplicate: () => void
  onDelete: () => void
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`${labelClass} truncate`}>{elementLabel(element, slotNumber)}</p>
        <div className="flex gap-1">
          <button type="button" className={buttonClass} onClick={onDuplicate}>
            Duplicate
          </button>
          <button type="button" className={dangerButtonClass} onClick={onDelete}>
            Delete
          </button>
        </div>
      </div>

      <ToggleField
        label="Locked"
        checked={element.locked}
        onChange={(locked) => onCommit({ locked })}
      />

      <div className="grid grid-cols-2 gap-2">
        <NumberField
          label="X"
          value={element.x}
          onChange={(x) => onStage({ x })}
          onCommit={(x) => onCommit({ x: Math.round(x) })}
        />
        <NumberField
          label="Y"
          value={element.y}
          onChange={(y) => onStage({ y })}
          onCommit={(y) => onCommit({ y: Math.round(y) })}
        />
        <NumberField
          label="Width"
          value={element.width}
          min={8}
          onChange={(width) => onStage({ width: Math.max(8, width) })}
          onCommit={(width) => onCommit({ width: Math.round(width) })}
        />
        <NumberField
          label="Height"
          value={element.height}
          min={8}
          onChange={(height) => onStage({ height: Math.max(8, height) })}
          onCommit={(height) => onCommit({ height: Math.round(height) })}
        />
      </div>

      <RangeField
        label="Rotation"
        value={element.rotation}
        min={0}
        max={359}
        format={(value) => `${Math.round(value)}°`}
        onChange={(rotation) => onStage({ rotation })}
        onCommit={() => onCommit()}
      />

      {element.type === 'text' && (
        <TextFields props={element.props} onStage={onStage} onCommit={onCommit} />
      )}
      {element.type === 'sticker' && <StickerFields props={element.props} onCommit={onCommit} />}
      {element.type === 'shape' && (
        <ShapeFields props={element.props} onStage={onStage} onCommit={onCommit} />
      )}
      {element.type === 'image' && (
        <ImageUploadField
          label="Replace image"
          onImage={(image) => onCommit({ props: { src: image.src } })}
        />
      )}
      {element.type === 'photoSlot' && (
        <PhotoSlotFields props={element.props} onStage={onStage} onCommit={onCommit} />
      )}
    </div>
  )
}

export function PropertiesPanel({
  element,
  slotNumber,
  background,
  frame,
  onStage,
  onCommit,
  onDuplicate,
  onDelete,
  onBackground,
  onFrame,
}: {
  element: DesignElement | null
  slotNumber?: number
  background: BackgroundDesign
  frame: FrameDesign
  onStage: Stage
  onCommit: Commit
  onDuplicate: () => void
  onDelete: () => void
  onBackground: (background: BackgroundDesign) => void
  onFrame: (frame: FrameDesign) => void
}) {
  return (
    <aside aria-labelledby="designer-properties-heading" className={panelClass}>
      <h2 id="designer-properties-heading" className={headingClass}>
        Properties
      </h2>
      <div className="mt-3 space-y-4">
        {element ? (
          <ElementFields
            element={element}
            slotNumber={slotNumber}
            onStage={onStage}
            onCommit={onCommit}
            onDuplicate={onDuplicate}
            onDelete={onDelete}
          />
        ) : (
          <p className={hintClass}>
            Select an element on the canvas or in the layers list to edit it.
          </p>
        )}

        <details className="border-t border-gray-200 pt-3" open>
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-gray-500">
            Background
          </summary>
          <div className="pt-3">
            <BackgroundPanel background={background} onChange={onBackground} />
          </div>
        </details>

        <details className="border-t border-gray-200 pt-3" open>
          <summary className="cursor-pointer text-xs font-semibold uppercase tracking-wide text-gray-500">
            Frame
          </summary>
          <div className="pt-3">
            <FramePanel frame={frame} onChange={onFrame} />
          </div>
        </details>
      </div>
    </aside>
  )
}
