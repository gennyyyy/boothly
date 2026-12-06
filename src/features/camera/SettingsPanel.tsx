import type { ReactNode } from 'react'
import { FILTER_CSS } from '../../lib/filters.ts'
import { useBoothStore } from '../../store/boothStore.ts'
import type { FilterId } from '../../types/design.ts'
import { card, hint } from './styles.ts'

const FILTERS: FilterId[] = ['none', 'bw', 'sepia', 'vintage', 'warm', 'cool', 'highContrast']

const FILTER_LABELS: Record<FilterId, string> = {
  none: 'None',
  bw: 'B&W',
  sepia: 'Sepia',
  vintage: 'Vintage',
  warm: 'Warm',
  cool: 'Cool',
  highContrast: 'Contrast',
}

const SWATCH = 'linear-gradient(135deg, #fbbf24 0%, #f472b6 45%, #38bdf8 100%)'

function RangeSetting({
  id,
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  suffix: string
  onChange: (value: number) => void
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-gray-900">
          {label}
        </label>
        <output htmlFor={id} className="text-sm tabular-nums text-gray-600">
          {value}
          {suffix}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 w-full accent-gray-900"
      />
    </div>
  )
}

function Toggle({
  id,
  label,
  description,
  checked,
  onChange,
}: {
  id: string
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
}): ReactNode {
  const hintId = `${id}-hint`
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-sm font-medium text-gray-900">
          {label}
        </label>
        <p id={hintId} className={hint}>
          {description}
        </p>
      </div>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        aria-describedby={hintId}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 accent-gray-900"
      />
    </div>
  )
}

/** Settings panel for the settings step; every control writes through `setSetting`. */
export function SettingsPanel() {
  const settings = useBoothStore((state) => state.settings)
  const setSetting = useBoothStore((state) => state.setSetting)

  return (
    <section aria-labelledby="photo-settings-heading" className={card}>
      <h3 id="photo-settings-heading" className="text-base font-semibold">
        Photo settings
      </h3>

      <div className="mt-4 space-y-5">
        <RangeSetting
          id="setting-photo-count"
          label="Photos per strip"
          value={settings.photoCount}
          min={1}
          max={8}
          suffix=""
          onChange={(value) => setSetting('photoCount', value)}
        />
        <RangeSetting
          id="setting-countdown"
          label="Countdown"
          value={settings.countdownSeconds}
          min={0}
          max={10}
          suffix="s"
          onChange={(value) => setSetting('countdownSeconds', value)}
        />
        <RangeSetting
          id="setting-interval"
          label="Time between photos"
          value={settings.intervalSeconds}
          min={0}
          max={10}
          suffix="s"
          onChange={(value) => setSetting('intervalSeconds', value)}
        />

        <fieldset>
          <legend className="text-sm font-medium text-gray-900">Filter</legend>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-7">
            {FILTERS.map((id) => (
              <label key={id} className="cursor-pointer">
                <input
                  type="radio"
                  name="capture-filter"
                  value={id}
                  checked={settings.filter === id}
                  onChange={() => setSetting('filter', id)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className="block h-10 rounded-md ring-offset-1 peer-checked:ring-2 peer-checked:ring-gray-900 peer-focus-visible:ring-2 peer-focus-visible:ring-gray-500"
                  style={{ background: SWATCH, filter: FILTER_CSS[id] }}
                />
                <span className="mt-1 block text-center text-xs text-gray-700 peer-checked:font-semibold peer-checked:text-gray-900">
                  {FILTER_LABELS[id]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="space-y-3">
          <Toggle
            id="setting-mirror"
            label="Mirror preview"
            description="Show the preview and the captured photo flipped, like a mirror."
            checked={settings.mirrorPreview}
            onChange={(value) => setSetting('mirrorPreview', value)}
          />
          <Toggle
            id="setting-auto-advance"
            label="Auto-advance"
            description="Start the next countdown automatically after each photo."
            checked={settings.autoAdvance}
            onChange={(value) => setSetting('autoAdvance', value)}
          />
          <Toggle
            id="setting-sound"
            label="Shutter sound"
            description="Play a short click when a photo is taken."
            checked={settings.soundEnabled}
            onChange={(value) => setSetting('soundEnabled', value)}
          />
        </div>
      </div>
    </section>
  )
}
