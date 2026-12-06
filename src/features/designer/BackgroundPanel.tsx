import type { BackgroundDesign } from '../../types/design.ts'
import { ImageUploadField, RangeField, SegmentedField } from './fields.tsx'
import { buttonClass, colorInputValue, labelClass, rangeClass } from './ui.ts'

const TYPE_OPTIONS: readonly { value: BackgroundDesign['type']; label: string }[] = [
  { value: 'solid', label: 'Solid' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'pattern', label: 'Pattern' },
  { value: 'image', label: 'Image' },
]

const PATTERN_OPTIONS = [
  { value: 'dots', label: 'Dots' },
  { value: 'stripes', label: 'Stripes' },
  { value: 'checkers', label: 'Checkers' },
  { value: 'hearts', label: 'Hearts' },
  { value: 'stars', label: 'Stars' },
] as const

const newGradient = (): BackgroundDesign => ({
  type: 'gradient',
  angle: 180,
  stops: [
    { offset: 0, color: '#fbcfe8' },
    { offset: 1, color: '#c7d2fe' },
  ],
})

const swatchClass =
  'h-7 w-9 cursor-pointer rounded border border-gray-300 bg-white p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600'

export function BackgroundPanel({
  background,
  onChange,
}: {
  background: BackgroundDesign
  onChange: (background: BackgroundDesign) => void
}) {
  const switchType = (type: BackgroundDesign['type']): void => {
    if (type === background.type) return
    if (type === 'solid') onChange({ type: 'solid', color: '#ffffff' })
    else if (type === 'gradient') onChange(newGradient())
    else if (type === 'pattern')
      onChange({ type: 'pattern', pattern: 'dots', fg: '#f9a8d4', bg: '#ffffff', size: 24 })
    else onChange({ type: 'image', src: '' })
  }

  return (
    <div className="space-y-3">
      <SegmentedField
        label="Background"
        value={background.type}
        options={TYPE_OPTIONS}
        onChange={switchType}
      />

      {background.type === 'solid' && (
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="designer-bg-color" className={labelClass}>
            Color
          </label>
          <input
            id="designer-bg-color"
            type="color"
            className={swatchClass}
            value={colorInputValue(background.color)}
            onChange={(event) => onChange({ type: 'solid', color: event.currentTarget.value })}
          />
        </div>
      )}

      {background.type === 'gradient' && (
        <div className="space-y-2">
          <RangeField
            label="Angle"
            value={background.angle}
            min={0}
            max={360}
            format={(value) => `${Math.round(value)}°`}
            onChange={(angle) => onChange({ ...background, angle })}
          />
          <ol className="space-y-2">
            {background.stops.map((stop, index) => (
              <li key={index} className="flex items-center gap-2">
                <span className={`${labelClass} w-12 shrink-0`}>Stop {index + 1}</span>
                <input
                  type="range"
                  aria-label={`Stop ${index + 1} position`}
                  className={rangeClass}
                  min={0}
                  max={100}
                  step={1}
                  value={Math.round(stop.offset * 100)}
                  onChange={(event) =>
                    onChange({
                      ...background,
                      stops: background.stops.map((candidate, position) =>
                        position === index
                          ? { ...candidate, offset: event.currentTarget.valueAsNumber / 100 }
                          : candidate,
                      ),
                    })
                  }
                />
                <input
                  type="color"
                  aria-label={`Stop ${index + 1} color`}
                  className={`${swatchClass} shrink-0`}
                  value={colorInputValue(stop.color)}
                  onChange={(event) =>
                    onChange({
                      ...background,
                      stops: background.stops.map((candidate, position) =>
                        position === index
                          ? { ...candidate, color: event.currentTarget.value }
                          : candidate,
                      ),
                    })
                  }
                />
                <button
                  type="button"
                  aria-label={`Remove stop ${index + 1}`}
                  className={`${buttonClass} shrink-0`}
                  disabled={background.stops.length <= 2}
                  onClick={() =>
                    onChange({
                      ...background,
                      stops: background.stops.filter((_, position) => position !== index),
                    })
                  }
                >
                  ×
                </button>
              </li>
            ))}
          </ol>
          <button
            type="button"
            className={buttonClass}
            onClick={() =>
              onChange({
                ...background,
                stops: [
                  ...background.stops,
                  { offset: 0.5, color: background.stops.at(-1)?.color ?? '#ffffff' },
                ],
              })
            }
          >
            Add stop
          </button>
        </div>
      )}

      {background.type === 'pattern' && (
        <div className="space-y-2">
          <SegmentedField
            label="Pattern"
            value={background.pattern}
            options={PATTERN_OPTIONS}
            onChange={(pattern) => onChange({ ...background, pattern })}
          />
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="designer-pattern-fg" className={labelClass}>
              Motif
            </label>
            <input
              id="designer-pattern-fg"
              type="color"
              className={swatchClass}
              value={colorInputValue(background.fg)}
              onChange={(event) => onChange({ ...background, fg: event.currentTarget.value })}
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="designer-pattern-bg" className={labelClass}>
              Surface
            </label>
            <input
              id="designer-pattern-bg"
              type="color"
              className={swatchClass}
              value={colorInputValue(background.bg)}
              onChange={(event) => onChange({ ...background, bg: event.currentTarget.value })}
            />
          </div>
          <RangeField
            label="Tile size"
            value={background.size}
            min={6}
            max={120}
            step={2}
            onChange={(size) => onChange({ ...background, size })}
          />
        </div>
      )}

      {background.type === 'image' && (
        <div className="space-y-2">
          {background.src ? (
            <img
              src={background.src}
              alt="Background preview"
              className="h-20 w-full rounded-md border border-gray-200 object-cover"
            />
          ) : (
            <p className="text-xs text-gray-500">Pick an image for the background.</p>
          )}
          <div className="flex flex-wrap items-start gap-2">
            <ImageUploadField
              label={background.src ? 'Replace image' : 'Choose image'}
              onImage={(image) => onChange({ type: 'image', src: image.src })}
            />
            {background.src && (
              <button
                type="button"
                className={buttonClass}
                onClick={() => onChange({ type: 'solid', color: '#ffffff' })}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
