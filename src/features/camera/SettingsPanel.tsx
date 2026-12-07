import type { ReactNode } from 'react'
import { useBoothStore } from '../../store/boothStore.ts'
import { card, hint } from './styles.ts'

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

/** Photo settings for the capture step's disclosure; every control writes through `setSetting`. */
export function SettingsPanel() {
  const settings = useBoothStore((state) => state.settings)
  const setSetting = useBoothStore((state) => state.setSetting)

  return (
    <section aria-label="Photo settings" className={card}>
      <div className="space-y-5">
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

        <div className="space-y-3">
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
