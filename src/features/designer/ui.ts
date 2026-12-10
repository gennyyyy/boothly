/** Shared class strings for the designer chrome (single place to keep panels consistent). */

export const panelClass = 'rounded-lg border border-gray-200 bg-white p-3'

export const headingClass = 'text-sm font-semibold text-gray-900'

export const sectionHeadingClass = 'text-xs font-semibold uppercase tracking-wide text-gray-500'

export const labelClass = 'text-xs font-medium text-gray-600'

export const hintClass = 'text-xs text-gray-500'

export const errorClass = 'text-xs text-red-600'

const focusRing = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1'

export const buttonClass = `inline-flex items-center justify-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 pointer-coarse:min-h-9 ${focusRing}`

export const segmentedButtonClass = `${buttonClass} aria-pressed:border-gray-900 aria-pressed:bg-gray-900 aria-pressed:text-white`

export const dangerButtonClass = `${buttonClass} text-red-700 hover:bg-red-50`

export const inputClass = `rounded-md border border-gray-300 bg-white px-2 py-1 text-xs tabular-nums text-gray-900 disabled:opacity-50 ${focusRing}`

export const rangeClass = `w-full accent-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-1`

/** Value usable by `<input type="color">`; unknown/`none` colors fall back to black. */
export function colorInputValue(value: string): string {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value.trim())
  if (!match) return '#000000'
  const hex = match[1]
  return hex.length === 3 ? `#${hex.replace(/./g, (char) => char + char)}` : `#${hex}`
}
