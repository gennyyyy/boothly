/** Canvas size presets for the design maker (custom sizes are validated 200–3000). */

export type CanvasPresetId = 'strip' | 'postcard' | 'square'

export interface CanvasPreset {
  id: CanvasPresetId
  label: string
  width: number
  height: number
}

export const CANVAS_PRESETS: readonly CanvasPreset[] = [
  { id: 'strip', label: 'Strip', width: 600, height: 1800 },
  { id: 'postcard', label: 'Postcard', width: 1200, height: 1800 },
  { id: 'square', label: 'Square', width: 1200, height: 1200 },
]

export const MIN_CANVAS_SIZE = 200
export const MAX_CANVAS_SIZE = 3000

export function clampCanvasSize(value: number): number {
  const size = Number.isFinite(value) ? Math.round(value) : MIN_CANVAS_SIZE
  return Math.min(MAX_CANVAS_SIZE, Math.max(MIN_CANVAS_SIZE, size))
}

/** Preset matching the current canvas, or `null` for a custom size. */
export function matchCanvasPreset(width: number, height: number): CanvasPresetId | null {
  return CANVAS_PRESETS.find((preset) => preset.width === width && preset.height === height)?.id ?? null
}
