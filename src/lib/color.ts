import type { BackgroundDesign } from '../types/design.ts'

/** Footer/date colors picked for contrast against the design background. */
export interface FooterPalette {
  text: string
  date: string
}

const DARK_TEXT = '#111827'
const LIGHT_TEXT = '#f8fafc'

const HEX_COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

const channelToLinear = (value: number): number => {
  const channel = value / 255
  return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
}

/**
 * WCAG 2.x relative luminance of a hex color (`#rgb` or `#rrggbb`, case-insensitive).
 * Returns 0 (black) – 1 (white), or null when the string is not a hex color.
 */
export function relativeLuminance(hex: string): number | null {
  const match = HEX_COLOR.exec(hex.trim())
  if (!match) return null
  const digits =
    match[1].length === 3 ? match[1].replace(/./g, (char) => char + char) : match[1]
  const r = channelToLinear(Number.parseInt(digits.slice(0, 2), 16))
  const g = channelToLinear(Number.parseInt(digits.slice(2, 4), 16))
  const b = channelToLinear(Number.parseInt(digits.slice(4, 6), 16))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Luminance the footer sits on. Gradients average the *luminance values* of their
 * stops (invalid stops are ignored); a photo background is assumed dark because its
 * actual brightness is unknown at draw time.
 */
function backgroundLuminance(background: BackgroundDesign): number | null {
  switch (background.type) {
    case 'solid':
      return relativeLuminance(background.color)
    case 'gradient': {
      const luminances = background.stops
        .map((stop) => relativeLuminance(stop.color))
        .filter((value): value is number => value !== null)
      if (luminances.length === 0) return null
      return luminances.reduce((sum, value) => sum + value, 0) / luminances.length
    }
    case 'pattern':
      return relativeLuminance(background.bg)
    case 'image':
      return 0 // assumed dark; picks the light palette
  }
}

/**
 * Footer + date stamp colors that stay readable on any background.
 * Luminance ≥ 0.5 (or an unreadable/invalid background color) → dark text, else light.
 */
export function footerPalette(background: BackgroundDesign): FooterPalette {
  const luminance = backgroundLuminance(background)
  const text = luminance === null || luminance >= 0.5 ? DARK_TEXT : LIGHT_TEXT
  return { text, date: text }
}
