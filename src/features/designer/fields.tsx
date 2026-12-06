/** Small labeled form controls shared by the designer panels. */

import { useId, useRef, useState } from 'react'
import { readImageFile } from './imageUpload.ts'
import type { UploadedImage } from './imageUpload.ts'
import {
  buttonClass,
  errorClass,
  hintClass,
  inputClass,
  labelClass,
  rangeClass,
  segmentedButtonClass,
} from './ui.ts'

const round = (value: number): number => Math.round(value * 100) / 100
const clamp = (value: number, min?: number, max?: number): number => {
  let next = value
  if (min !== undefined) next = Math.max(min, next)
  if (max !== undefined) next = Math.min(max, next)
  return next
}

export function NumberField({
  label,
  value,
  min,
  max,
  step = 1,
  disabled = false,
  onChange,
  onCommit,
}: {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  onChange: (value: number) => void
  onCommit: (value: number) => void
}) {
  const id = useId()
  const [text, setText] = useState<string | null>(null)
  const display = text ?? (Number.isFinite(value) ? String(round(value)) : '')

  return (
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        className={`${inputClass} w-20 text-right`}
        value={display}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        onChange={(event) => {
          setText(event.currentTarget.value)
          const next = event.currentTarget.valueAsNumber
          if (Number.isFinite(next)) onChange(next)
        }}
        onBlur={(event) => {
          if (text === null) return
          const next = event.currentTarget.valueAsNumber
          setText(null)
          onCommit(Number.isFinite(next) ? clamp(next, min, max) : clamp(value, min, max))
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
      />
    </div>
  )
}

export function RangeField({
  label,
  value,
  min,
  max,
  step = 1,
  disabled = false,
  format,
  onChange,
  onCommit,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  disabled?: boolean
  format?: (value: number) => string
  onChange: (value: number) => void
  onCommit?: () => void
}) {
  const id = useId()
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className={labelClass}>
          {label}
        </label>
        <span className={`${hintClass} tabular-nums`}>{format ? format(value) : round(value)}</span>
      </div>
      <input
        id={id}
        type="range"
        className={rangeClass}
        min={min}
        max={max}
        step={step}
        value={clamp(value, min, max)}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
        onPointerUp={() => onCommit?.()}
        onKeyUp={() => onCommit?.()}
        onBlur={() => onCommit?.()}
      />
    </div>
  )
}

const expandHex = (value: string): string | null => {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim())
  if (!match) return null
  const hex = match[1]
  return hex.length === 3 ? `#${hex.replace(/./g, (char) => char + char)}` : `#${hex}`
}

export function ColorField({
  label,
  value,
  disabled = false,
  onChange,
  onCommit,
}: {
  label: string
  value: string
  disabled?: boolean
  onChange: (value: string) => void
  onCommit: () => void
}) {
  const id = useId()
  const swatch = expandHex(value) ?? '#000000'
  return (
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <span className="flex items-center gap-1">
        <span className={`${hintClass} font-mono uppercase`}>{value === 'none' ? 'none' : swatch}</span>
        <input
          id={id}
          type="color"
          className="h-7 w-9 cursor-pointer rounded border border-gray-300 bg-white p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
          value={swatch}
          disabled={disabled}
          onChange={(event) => onChange(event.currentTarget.value)}
          onBlur={onCommit}
        />
      </span>
    </div>
  )
}

export function SelectField({
  label,
  value,
  options,
  disabled = false,
  onChange,
}: {
  label: string
  value: string
  options: readonly { value: string; label: string }[]
  disabled?: boolean
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <select
        id={id}
        className={`${inputClass} min-w-0 flex-1 text-left`}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}

export function ToggleField({
  label,
  checked,
  disabled = false,
  onChange,
}: {
  label: string
  checked: boolean
  disabled?: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-center gap-2 text-xs font-medium text-gray-600">
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-gray-300 accent-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      {label}
    </label>
  )
}

export function TextAreaField({
  label,
  value,
  rows = 3,
  maxLength,
  onChange,
  onCommit,
}: {
  label: string
  value: string
  rows?: number
  maxLength?: number
  onChange: (value: string) => void
  onCommit: () => void
}) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <textarea
        id={id}
        className={`${inputClass} w-full resize-y text-left`}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        onBlur={onCommit}
      />
    </div>
  )
}

export function SegmentedField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: readonly { value: T; label: string }[]
  onChange: (value: T) => void
}) {
  const id = useId()
  return (
    <div className="space-y-1">
      <p id={id} className={labelClass}>
        {label}
      </p>
      <div role="group" aria-labelledby={id} className="flex flex-wrap gap-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={segmentedButtonClass}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export function FileButton({
  label,
  onFile,
  accept = 'image/*',
  disabled = false,
  className = '',
}: {
  label: string
  onFile: (file: File) => void
  accept?: string
  disabled?: boolean
  className?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <>
      <button
        type="button"
        className={`${buttonClass} ${className}`}
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          if (file) onFile(file)
        }}
      />
    </>
  )
}

/** File button + inline error: read, validate and downscale an image in one place. */
export function ImageUploadField({
  label,
  onImage,
  className = '',
}: {
  label: string
  onImage: (image: UploadedImage) => void
  className?: string
}) {
  const [error, setError] = useState<string | null>(null)
  return (
    <div className="space-y-1">
      <FileButton
        label={label}
        className={className}
        onFile={(file) => {
          void readImageFile(file)
            .then((image) => {
              setError(null)
              onImage(image)
            })
            .catch((reason: unknown) => {
              setError(reason instanceof Error ? reason.message : 'Could not read that image.')
            })
        }}
      />
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
    </div>
  )
}
