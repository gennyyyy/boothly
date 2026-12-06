import { storageKey } from '../config/brand.ts'
import type {
  BackgroundDesign,
  BoothSettings,
  DesignElement,
  FilterId,
  FrameDesign,
  LayoutConfig,
  LayoutType,
  StripDesign,
  Template,
} from '../types/design.ts'

export type Result<T> = { ok: true; value: T } | { ok: false; error: string }

const ok = <T>(value: T): Result<T> => ({ ok: true, value })
const fail = (error: unknown): { ok: false; error: string } => ({
  ok: false,
  error: error instanceof Error ? error.message : String(error),
})

const FILTER_IDS: readonly FilterId[] = ['none', 'bw', 'sepia', 'vintage', 'warm', 'cool', 'highContrast']
const LAYOUT_TYPES: readonly LayoutType[] = ['vertical', 'horizontal', 'grid-2x2', 'grid-2x3', 'polaroid', 'custom']
const PATTERNS = ['dots', 'stripes', 'checkers', 'hearts', 'stars'] as const
const FRAME_STYLES = ['none', 'solid', 'dashed', 'double', 'film'] as const
const BORDER_STYLES = ['none', 'solid', 'dashed'] as const
const ALIGNS = ['left', 'center', 'right'] as const
const SHAPES = ['rect', 'circle', 'star', 'heart', 'line'] as const
const ELEMENT_TYPES = ['text', 'sticker', 'shape', 'image', 'photoSlot'] as const

const isRecord = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x)
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const isStr = (x: unknown): x is string => typeof x === 'string'
const oneOf = <T extends string>(list: readonly T[], x: unknown): x is T =>
  typeof x === 'string' && (list as readonly string[]).includes(x)
const isPadding = (x: unknown): x is number => isNum(x) && x >= 0
const isInt = (x: unknown, min: number, max: number): x is number =>
  typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max
const isNumIn = (x: unknown, min: number, max: number): x is number =>
  isNum(x) && x >= min && x <= max
const isDimension = (x: unknown): x is number => isNum(x) && x > 0 && x <= 10000

const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n))

function parseSettings(x: unknown): Result<BoothSettings> {
  if (
    !isRecord(x) ||
    !isNum(x.photoCount) || !isNum(x.countdownSeconds) || !isNum(x.intervalSeconds) ||
    typeof x.mirrorPreview !== 'boolean' || typeof x.autoAdvance !== 'boolean' ||
    typeof x.soundEnabled !== 'boolean' || !oneOf(FILTER_IDS, x.filter) ||
    !oneOf(['light', 'dark', 'system'] as const, x.theme)
  ) {
    return { ok: false, error: 'settings: invalid shape' }
  }
  return ok({
    photoCount: clamp(Math.round(x.photoCount), 1, 8),
    countdownSeconds: clamp(x.countdownSeconds, 0, 10),
    intervalSeconds: clamp(x.intervalSeconds, 0, 10),
    mirrorPreview: x.mirrorPreview,
    filter: x.filter,
    autoAdvance: x.autoAdvance,
    soundEnabled: x.soundEnabled,
    theme: x.theme,
  })
}

/** localStorage-backed settings, or `null` when nothing has been saved yet. */
export function loadSettings(storage?: Storage): Result<BoothSettings | null> {
  try {
    // Resolved inside try: some browsers throw on merely touching `localStorage`.
    const raw = (storage ?? globalThis.localStorage).getItem(storageKey('settings'))
    if (raw === null) return ok(null)
    return parseSettings(JSON.parse(raw))
  } catch (error) {
    return fail(error)
  }
}

export function saveSettings(s: BoothSettings, storage?: Storage): Result<void> {
  try {
    const store = storage ?? globalThis.localStorage
    store.setItem(storageKey('settings'), JSON.stringify(s))
    return ok(undefined)
  } catch (error) {
    return fail(error)
  }
}

/** localStorage-backed templates, or `null` when nothing has been saved yet. */
export function loadTemplates(storage?: Storage): Result<Template[] | null> {
  try {
    const raw = (storage ?? globalThis.localStorage).getItem(storageKey('templates'))
    if (raw === null) return ok(null)
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return { ok: false, error: 'templates: not an array' }
    const templates: Template[] = []
    for (const item of parsed) {
      const result = validateTemplate(item)
      if (!result.ok) return result
      templates.push(result.value)
    }
    return ok(templates)
  } catch (error) {
    return fail(error)
  }
}

export function saveTemplates(list: Template[], storage?: Storage): Result<void> {
  try {
    const store = storage ?? globalThis.localStorage
    store.setItem(storageKey('templates'), JSON.stringify(list))
    return ok(undefined)
  } catch (error) {
    return fail(error)
  }
}

function validateLayout(x: unknown): x is LayoutConfig {
  return (
    isRecord(x) &&
    oneOf(LAYOUT_TYPES, x.type) &&
    isInt(x.columns, 1, 8) &&
    isInt(x.rows, 1, 8) &&
    isNumIn(x.gap, 0, 200) &&
    isNumIn(x.padding, 0, 400) &&
    isNumIn(x.slotAspectRatio, 0.1, 10) &&
    isNumIn(x.slotCornerRadius, 0, 200) &&
    isRecord(x.slotBorder) &&
    isStr(x.slotBorder.color) &&
    isPadding(x.slotBorder.width) &&
    oneOf(BORDER_STYLES, x.slotBorder.style)
  )
}

function validateBackground(x: unknown): x is BackgroundDesign {
  if (!isRecord(x)) return false
  switch (x.type) {
    case 'solid':
      return isStr(x.color)
    case 'gradient':
      return (
        isNum(x.angle) &&
        Array.isArray(x.stops) &&
        x.stops.length >= 2 &&
        x.stops.every((stop) => isRecord(stop) && isNum(stop.offset) && isStr(stop.color))
      )
    case 'pattern':
      return oneOf(PATTERNS, x.pattern) && isStr(x.fg) && isStr(x.bg) && isNum(x.size) && x.size > 0
    case 'image':
      return isStr(x.src)
    default:
      return false
  }
}

function validateFrame(x: unknown): x is FrameDesign {
  return (
    isRecord(x) &&
    oneOf(FRAME_STYLES, x.style) &&
    isStr(x.color) &&
    isPadding(x.width) &&
    isPadding(x.cornerRadius)
  )
}

function validateElement(x: unknown): x is DesignElement {
  if (!isRecord(x) || !isStr(x.id) || x.id === '' || !oneOf(ELEMENT_TYPES, x.type)) return false
  if (
    !isNumIn(x.x, -10000, 10000) || !isNumIn(x.y, -10000, 10000) ||
    !isDimension(x.width) || !isDimension(x.height) ||
    !isNumIn(x.rotation, 0, 360) || !isInt(x.zIndex, 0, 10000) ||
    typeof x.locked !== 'boolean' || !isRecord(x.props)
  ) {
    return false
  }
  const props = x.props
  switch (x.type) {
    case 'text':
      return (
        isStr(props.text) && props.text.length <= 500 &&
        isStr(props.font) && isNum(props.size) && isStr(props.color) &&
        isNum(props.weight) && oneOf(ALIGNS, props.align) && isNum(props.letterSpacing) &&
        (props.outline === null ||
          (isRecord(props.outline) && isNum(props.outline.width) && isStr(props.outline.color))) &&
        (props.shadow === null ||
          (isRecord(props.shadow) && isNum(props.shadow.blur) && isNum(props.shadow.offsetX) &&
            isNum(props.shadow.offsetY) && isStr(props.shadow.color)))
      )
    case 'sticker':
      return (props.emoji === null || isStr(props.emoji)) && (props.src === null || isStr(props.src))
    case 'shape':
      return (
        oneOf(SHAPES, props.shape) && isStr(props.fill) && isStr(props.stroke) &&
        isPadding(props.strokeWidth) && isPadding(props.cornerRadius)
      )
    case 'image':
      return isStr(props.src)
    case 'photoSlot':
      return isNum(props.offsetX) && isNum(props.offsetY) && isNum(props.zoom) && props.zoom > 0
    default:
      return false
  }
}

function validateElements(x: unknown): x is DesignElement[] {
  if (!Array.isArray(x)) return false
  const ids = new Set<string>()
  for (const element of x) {
    if (!validateElement(element) || ids.has(element.id)) return false
    ids.add(element.id)
  }
  return true
}

function validateDesign(x: unknown): x is StripDesign {
  return (
    isRecord(x) &&
    isInt(x.canvasWidth, 200, 4000) &&
    isInt(x.canvasHeight, 200, 4000) &&
    isStr(x.footerText) && x.footerText.length <= 200 &&
    typeof x.dateStamp === 'boolean' &&
    validateBackground(x.background) &&
    validateFrame(x.frame) &&
    validateElements(x.elements)
  )
}

/** Trust boundary for anything read back from JSON (import or localStorage). */
export function validateTemplate(x: unknown): Result<Template> {
  if (!isRecord(x)) return { ok: false, error: 'template: not an object' }
  if (!isStr(x.id) || x.id === '') return { ok: false, error: 'template: missing id' }
  if (!isStr(x.name)) return { ok: false, error: 'template: missing name' }
  if (!isStr(x.createdAt)) return { ok: false, error: 'template: missing createdAt' }
  if (x.thumbnail !== null && !isStr(x.thumbnail)) return { ok: false, error: 'template: invalid thumbnail' }
  if (!validateLayout(x.layout)) return { ok: false, error: 'template: invalid layout' }
  if (!validateDesign(x.design)) return { ok: false, error: 'template: invalid design' }
  return ok({
    id: x.id,
    name: x.name,
    layout: x.layout,
    design: x.design,
    thumbnail: x.thumbnail,
    createdAt: x.createdAt,
  })
}
