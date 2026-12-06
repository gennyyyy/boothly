/** Fonts loaded via the single Google Fonts stylesheet in index.html. */
export const GOOGLE_FONTS = [
  'Inter',
  'Poppins',
  'Playfair Display',
  'Bebas Neue',
  'Pacifico',
  'Fredoka',
  'Lobster',
  'Caveat',
] as const

export type GoogleFont = (typeof GOOGLE_FONTS)[number]

export const DEFAULT_FONT: GoogleFont = 'Inter'
