import type { FilterId } from '../types/design.ts'
import type { Rgb } from './geometry.ts'

/**
 * One CSS filter function, expressed as data so the same stack can drive both
 * `FILTER_CSS` (CSS / ctx.filter) and the per-pixel fallback (Safari).
 */
export type FilterOp =
  | { type: 'grayscale'; amount: number }
  | { type: 'sepia'; amount: number }
  | { type: 'saturate'; amount: number }
  | { type: 'brightness'; amount: number }
  | { type: 'contrast'; amount: number }
  | { type: 'hue-rotate'; degrees: number }

export const FILTER_STACKS: Record<FilterId, readonly FilterOp[]> = {
  none: [],
  bw: [{ type: 'grayscale', amount: 1 }],
  sepia: [{ type: 'sepia', amount: 0.8 }],
  vintage: [
    { type: 'sepia', amount: 0.5 },
    { type: 'contrast', amount: 1.1 },
    { type: 'brightness', amount: 0.95 },
    { type: 'saturate', amount: 0.8 },
  ],
  warm: [
    { type: 'sepia', amount: 0.25 },
    { type: 'saturate', amount: 1.2 },
    { type: 'hue-rotate', degrees: -10 },
  ],
  cool: [
    { type: 'saturate', amount: 0.9 },
    { type: 'hue-rotate', degrees: 12 },
    { type: 'brightness', amount: 1.05 },
  ],
  highContrast: [{ type: 'contrast', amount: 1.4 }],
}

const formatAmount = (value: number): string => String(Math.round(value * 1000) / 1000)

const opToCss = (op: FilterOp): string =>
  op.type === 'hue-rotate'
    ? `hue-rotate(${formatAmount(op.degrees)}deg)`
    : `${op.type}(${formatAmount(op.amount)})`

/** Valid both as a CSS `filter:` value and as `ctx.filter`. */
export const FILTER_CSS: Record<FilterId, string> = Object.fromEntries(
  (Object.keys(FILTER_STACKS) as FilterId[]).map((id) => [
    id,
    FILTER_STACKS[id].map(opToCss).join(' ') || 'none',
  ]),
) as Record<FilterId, string>

/**
 * 3×3 color matrix plus a per-channel offset: `out = M · rgb + offset`.
 * Row-major 9 entries, channels normalised to 0–1.
 */
export interface ColorMatrix {
  matrix: readonly number[]
  offset: readonly number[]
}

const IDENTITY: ColorMatrix = {
  matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
  offset: [0, 0, 0],
}

const matrix = (m: number[], offset: number[] = [0, 0, 0]): ColorMatrix => ({ matrix: m, offset })
const clampAmount = (value: number): number =>
  Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0))

/** Per CSS Filter Effects, grayscale/sepia interpolate toward their full matrix. */
export function opToMatrix(op: FilterOp): ColorMatrix {
  switch (op.type) {
    case 'grayscale': {
      const inverse = 1 - clampAmount(op.amount)
      return matrix([
        0.2126 + 0.7874 * inverse, 0.7152 - 0.7152 * inverse, 0.0722 - 0.0722 * inverse,
        0.2126 - 0.2126 * inverse, 0.7152 + 0.2848 * inverse, 0.0722 - 0.0722 * inverse,
        0.2126 - 0.2126 * inverse, 0.7152 - 0.7152 * inverse, 0.0722 + 0.9278 * inverse,
      ])
    }
    case 'sepia': {
      const inverse = 1 - clampAmount(op.amount)
      return matrix([
        0.393 + 0.607 * inverse, 0.769 - 0.769 * inverse, 0.189 - 0.189 * inverse,
        0.349 - 0.349 * inverse, 0.686 + 0.314 * inverse, 0.168 - 0.168 * inverse,
        0.272 - 0.272 * inverse, 0.534 - 0.534 * inverse, 0.131 + 0.869 * inverse,
      ])
    }
    case 'saturate': {
      const s = Math.max(0, Number.isFinite(op.amount) ? op.amount : 0)
      return matrix([
        0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
        0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
        0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
      ])
    }
    case 'hue-rotate': {
      const radians = ((Number.isFinite(op.degrees) ? op.degrees : 0) * Math.PI) / 180
      const cos = Math.cos(radians)
      const sin = Math.sin(radians)
      return matrix([
        0.213 + cos * 0.787 - sin * 0.213, 0.715 - cos * 0.715 - sin * 0.715,
        0.072 - cos * 0.072 + sin * 0.928,
        0.213 - cos * 0.213 + sin * 0.143, 0.715 + cos * 0.285 + sin * 0.14,
        0.072 - cos * 0.072 - sin * 0.283,
        0.213 - cos * 0.213 - sin * 0.787, 0.715 - cos * 0.715 + sin * 0.715,
        0.072 + cos * 0.928 + sin * 0.072,
      ])
    }
    case 'brightness': {
      const b = Math.max(0, Number.isFinite(op.amount) ? op.amount : 0)
      return matrix([b, 0, 0, 0, b, 0, 0, 0, b])
    }
    case 'contrast': {
      const c = Math.max(0, Number.isFinite(op.amount) ? op.amount : 0)
      return matrix([c, 0, 0, 0, c, 0, 0, 0, c], [0.5 * (1 - c), 0.5 * (1 - c), 0.5 * (1 - c)])
    }
  }
}

/** Composition where `first` runs, then `second`. */
export function composeColorMatrices(first: ColorMatrix, second: ColorMatrix): ColorMatrix {
  const a = first.matrix
  const b = second.matrix
  const out = [
    b[0] * a[0] + b[1] * a[3] + b[2] * a[6], b[0] * a[1] + b[1] * a[4] + b[2] * a[7],
    b[0] * a[2] + b[1] * a[5] + b[2] * a[8],
    b[3] * a[0] + b[4] * a[3] + b[5] * a[6], b[3] * a[1] + b[4] * a[4] + b[5] * a[7],
    b[3] * a[2] + b[4] * a[5] + b[5] * a[8],
    b[6] * a[0] + b[7] * a[3] + b[8] * a[6], b[6] * a[1] + b[7] * a[4] + b[8] * a[7],
    b[6] * a[2] + b[7] * a[5] + b[8] * a[8],
  ]
  const offset = [
    b[0] * first.offset[0] + b[1] * first.offset[1] + b[2] * first.offset[2] + second.offset[0],
    b[3] * first.offset[0] + b[4] * first.offset[1] + b[5] * first.offset[2] + second.offset[1],
    b[6] * first.offset[0] + b[7] * first.offset[1] + b[8] * first.offset[2] + second.offset[2],
  ]
  return { matrix: out, offset }
}

export function compileFilterStack(ops: readonly FilterOp[]): ColorMatrix {
  return ops.reduce<ColorMatrix>((acc, op) => composeColorMatrices(acc, opToMatrix(op)), IDENTITY)
}

export const FILTER_MATRICES: Record<FilterId, ColorMatrix> = Object.fromEntries(
  (Object.keys(FILTER_STACKS) as FilterId[]).map((id) => [
    id,
    compileFilterStack(FILTER_STACKS[id]),
  ]),
) as Record<FilterId, ColorMatrix>

/** Raw (unclamped) matrix application; the pixel writer clamps to 0–255. */
export function applyColorMatrix(rgb: readonly number[], colorMatrix: ColorMatrix): Rgb {
  const m = colorMatrix.matrix
  const { offset } = colorMatrix
  return [
    m[0] * rgb[0] + m[1] * rgb[1] + m[2] * rgb[2] + offset[0],
    m[3] * rgb[0] + m[4] * rgb[1] + m[5] * rgb[2] + offset[1],
    m[6] * rgb[0] + m[7] * rgb[1] + m[8] * rgb[2] + offset[2],
  ]
}

const ctxFilterSupport = new WeakMap<CanvasRenderingContext2D, boolean>()

/** Feature-detects `ctx.filter` by setting, reading back, then restoring the value. */
function supportsCtxFilter(ctx: CanvasRenderingContext2D): boolean {
  const cached = ctxFilterSupport.get(ctx)
  if (cached !== undefined) return cached
  const previous = ctx.filter
  let supported = false
  try {
    ctx.filter = 'grayscale(1)'
    supported = ctx.filter !== 'none' && ctx.filter.includes('grayscale')
  } catch {
    supported = false
  } finally {
    ctx.filter = previous
  }
  ctxFilterSupport.set(ctx, supported)
  return supported
}

/**
 * Applies a capture filter to everything already drawn on the context.
 * Draw the frame first, then call this; on return `ctx.filter` is back to its
 * previous value. Uses `ctx.filter` where supported (Chrome/Firefox), otherwise a
 * per-pixel matrix pass (Safari). Tainted canvases are left untouched instead of
 * throwing — same "draw nothing" rule as missing images.
 */
export function applyFilter(ctx: CanvasRenderingContext2D, filter: FilterId): void {
  const css = FILTER_CSS[filter]
  if (!css || css === 'none') return
  if (supportsCtxFilter(ctx)) applyViaCtxFilter(ctx, css)
  else applyViaPixels(ctx, FILTER_MATRICES[filter])
}

function applyViaCtxFilter(ctx: CanvasRenderingContext2D, css: string): void {
  const { canvas } = ctx
  if (canvas.width === 0 || canvas.height === 0 || typeof document === 'undefined') return
  const snapshot = document.createElement('canvas')
  snapshot.width = canvas.width
  snapshot.height = canvas.height
  const snapshotCtx = snapshot.getContext('2d')
  if (!snapshotCtx) return
  snapshotCtx.drawImage(canvas, 0, 0)

  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.filter = css
  ctx.drawImage(snapshot, 0, 0)
  ctx.restore()
}

function applyViaPixels(ctx: CanvasRenderingContext2D, colorMatrix: ColorMatrix): void {
  const { width, height } = ctx.canvas
  if (width === 0 || height === 0) return
  let image: ImageData
  try {
    image = ctx.getImageData(0, 0, width, height)
  } catch {
    return // tainted canvas — nothing safe to filter
  }
  const data = image.data
  const m = colorMatrix.matrix
  const { offset } = colorMatrix
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255
    const g = data[i + 1] / 255
    const b = data[i + 2] / 255
    // Uint8ClampedArray rounds and clamps on assignment.
    data[i] = (m[0] * r + m[1] * g + m[2] * b + offset[0]) * 255
    data[i + 1] = (m[3] * r + m[4] * g + m[5] * b + offset[1]) * 255
    data[i + 2] = (m[6] * r + m[7] * g + m[8] * b + offset[2]) * 255
  }
  ctx.putImageData(image, 0, 0)
}
