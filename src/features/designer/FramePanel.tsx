import type { FrameDesign } from '../../types/design.ts'
import { ColorField, NumberField, SegmentedField } from './fields.tsx'

const STYLE_OPTIONS: readonly { value: FrameDesign['style']; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'solid', label: 'Solid' },
  { value: 'dashed', label: 'Dashed' },
  { value: 'double', label: 'Double' },
  { value: 'film', label: 'Film' },
]

export function FramePanel({
  frame,
  onChange,
}: {
  frame: FrameDesign
  onChange: (frame: FrameDesign) => void
}) {
  return (
    <div className="space-y-3">
      <SegmentedField
        label="Style"
        value={frame.style}
        options={STYLE_OPTIONS}
        onChange={(style) => onChange({ ...frame, style })}
      />
      <ColorField
        label="Color"
        value={frame.color}
        onChange={(color) => onChange({ ...frame, color })}
        onCommit={() => undefined}
      />
      <NumberField
        label="Width"
        value={frame.width}
        min={0}
        max={80}
        onChange={() => undefined}
        onCommit={(width) => onChange({ ...frame, width })}
      />
      <NumberField
        label="Corner radius"
        value={frame.cornerRadius}
        min={0}
        max={200}
        onChange={() => undefined}
        onCommit={(cornerRadius) => onChange({ ...frame, cornerRadius })}
      />
    </div>
  )
}
