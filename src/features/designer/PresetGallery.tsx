/**
 * Quick add gallery: cozy preset tiles for non-technical users. Each tile is one real
 * button that drops a fully styled element on the canvas; the raw element tools stay in
 * the toolbox's collapsed Custom section.
 */

import { useId } from 'react'
import type { DesignElement, StripDesign } from '../../types/design.ts'
import { ELEMENT_PRESETS } from './presets.ts'
import type { ElementPreset, PresetCategory, PresetSwatchShape } from './presets.ts'
import { sectionHeadingClass } from './ui.ts'

const GROUPS: readonly { category: PresetCategory; label: string }[] = [
  { category: 'text', label: 'Text' },
  { category: 'sticker', label: 'Stickers' },
  { category: 'shape', label: 'Shapes' },
]

const HEART_PATH = 'M20 33 C10 26 6 20 8 15 C10 10 16 10 20 15 C24 10 30 10 32 15 C34 20 30 26 20 33 Z'
const STAR_PATH =
  'M20 6 L23.6 15.4 L33.8 16 L25.8 22.4 L28.5 32.2 L20 26.6 L11.5 32.2 L14.2 22.4 L6.2 16 L16.4 15.4 Z'

function ShapeSwatch({ swatch }: { swatch: PresetSwatchShape }) {
  const paint = (value: string): string => (value.trim() === '' ? 'none' : value)
  const outlineWidth = Math.min(Math.max(0, swatch.strokeWidth), 3)
  const strokePaint = paint(swatch.stroke)

  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className="h-8 w-8">
      {swatch.shape === 'line' && (
        <line
          x1="5"
          y1="20"
          x2="35"
          y2="20"
          stroke={strokePaint === 'none' ? 'currentColor' : strokePaint}
          strokeWidth={Math.max(2, outlineWidth)}
          strokeLinecap="round"
        />
      )}
      {swatch.shape === 'rect' && (
        <rect
          x="5"
          y="13"
          width="30"
          height="14"
          rx="7"
          fill={paint(swatch.fill)}
          stroke={strokePaint}
          strokeWidth={outlineWidth}
        />
      )}
      {(swatch.shape === 'heart' || swatch.shape === 'star') && (
        <path
          d={swatch.shape === 'heart' ? HEART_PATH : STAR_PATH}
          fill={paint(swatch.fill)}
          stroke={strokePaint}
          strokeWidth={outlineWidth}
          strokeLinejoin="round"
        />
      )}
    </svg>
  )
}

function PresetSwatch({ preset }: { preset: ElementPreset }) {
  const { swatch } = preset
  if (swatch.kind === 'emoji') {
    return <span className="text-2xl leading-none">{swatch.emoji}</span>
  }
  if (swatch.kind === 'shape') {
    return <ShapeSwatch swatch={swatch} />
  }
  // Paper chip: the swatch previews the strip's paper, so design inks stay readable in
  // dark mode too (the tile's own surface is dark there).
  return (
    <span
      className="flex h-7 w-full items-center justify-center rounded-sm px-1"
      style={{ backgroundColor: '#fff6f9' }}
    >
      <span
        className="w-full truncate text-center text-[11px] leading-none"
        style={{
          fontFamily: `"${swatch.font}", sans-serif`,
          fontStyle: 'normal',
          fontWeight: swatch.weight,
          color: swatch.color,
          letterSpacing: swatch.letterSpacing > 0 ? Math.min(1.5, swatch.letterSpacing / 2) : undefined,
        }}
      >
        {swatch.text}
      </span>
    </span>
  )
}

function PresetTile({
  preset,
  design,
  onAdd,
}: {
  preset: ElementPreset
  design: StripDesign
  onAdd: (element: DesignElement) => void
}) {
  return (
    <button
      type="button"
      aria-label={`Add ${preset.label}`}
      title={preset.label}
      onClick={() => onAdd(preset.create(design))}
      className="flex min-w-0 flex-col items-center gap-1.5 rounded-lg border border-line bg-surface p-1.5 text-center transition-colors hover:bg-raised"
    >
      <span
        aria-hidden="true"
        className="flex h-10 w-full items-center justify-center overflow-hidden rounded-md bg-sunken px-1"
      >
        <PresetSwatch preset={preset} />
      </span>
      <span className="w-full truncate text-[11px] font-medium text-ink-muted">{preset.label}</span>
    </button>
  )
}

export function PresetGallery({
  design,
  onAdd,
}: {
  design: StripDesign
  onAdd: (element: DesignElement) => void
}) {
  return (
    <div className="space-y-4">
      {GROUPS.map((group) => (
        <PresetGroup key={group.category} group={group} design={design} onAdd={onAdd} />
      ))}
    </div>
  )
}

function PresetGroup({
  group,
  design,
  onAdd,
}: {
  group: { category: PresetCategory; label: string }
  design: StripDesign
  onAdd: (element: DesignElement) => void
}) {
  const headingId = useId()
  const presets = ELEMENT_PRESETS.filter((preset) => preset.category === group.category)
  return (
    <section aria-labelledby={headingId} className="space-y-2">
      <h3 id={headingId} className={sectionHeadingClass}>
        {group.label}
      </h3>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 @5xl:grid-cols-2">
        {presets.map((preset) => (
          <PresetTile key={preset.id} preset={preset} design={design} onAdd={onAdd} />
        ))}
      </div>
    </section>
  )
}
