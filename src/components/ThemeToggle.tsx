import type { ReactElement } from 'react'
import { useBoothStore } from '../store/boothStore.ts'
import { nextTheme } from '../lib/theme.ts'
import type { ThemePreference } from '../lib/theme.ts'

const LABELS: Record<ThemePreference, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
}

function SunIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
    >
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
    </svg>
  )
}

function SystemIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <rect x="3" y="4.5" width="18" height="12" rx="2" />
      <path d="M9 20h6M12 16.5V20" />
    </svg>
  )
}

const ICONS: Record<ThemePreference, () => ReactElement> = {
  light: SunIcon,
  dark: MoonIcon,
  system: SystemIcon,
}

/** Cycles light → dark → system; the preference itself persists through the store. */
export function ThemeToggle() {
  const theme = useBoothStore((state) => state.settings.theme)
  const setSetting = useBoothStore((state) => state.setSetting)

  const current: ThemePreference =
    theme === 'light' || theme === 'dark' || theme === 'system' ? theme : 'system'
  const next = nextTheme(current)
  const Icon = ICONS[current]

  return (
    <button
      type="button"
      onClick={() => setSetting('theme', next)}
      aria-label={`Theme: ${LABELS[current]}. Switch to ${LABELS[next]}.`}
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-surface px-3 text-sm font-medium text-ink transition-colors hover:bg-raised"
    >
      <Icon />
      <span className="hidden sm:inline">{LABELS[current]}</span>
    </button>
  )
}
