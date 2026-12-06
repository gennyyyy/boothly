/**
 * Theme resolution for the class-based dark mode. Pure: no DOM access, so it also
 * runs under `node --test`.
 */

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

/** Cycle order for the header toggle: light → dark → system. */
export const THEME_ORDER: readonly ThemePreference[] = ['light', 'dark', 'system']

export const DARK_QUERY = '(prefers-color-scheme: dark)'

/**
 * `theme` is whatever storage handed back: an explicit preference wins, everything
 * else (including a hand-edited or outdated value) behaves like `system`.
 */
export function resolveTheme(theme: unknown, systemDark: boolean): ResolvedTheme {
  if (theme === 'light' || theme === 'dark') return theme
  return systemDark ? 'dark' : 'light'
}

/** Next preference in the toggle cycle; unknown values start the cycle at light. */
export function nextTheme(theme: unknown): ThemePreference {
  const index = THEME_ORDER.indexOf(theme as ThemePreference)
  return THEME_ORDER[(index + 1) % THEME_ORDER.length]
}
