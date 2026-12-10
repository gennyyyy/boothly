import { useEffect, useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { HashRouter, Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { BRAND } from './config/brand.ts'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { AmbientDecor } from './components/AmbientDecor.tsx'
import { Logo } from './components/Logo.tsx'
import { StorageBanner } from './components/StorageBanner.tsx'
import { ThemeToggle } from './components/ThemeToggle.tsx'
import { DARK_QUERY, resolveTheme } from './lib/theme.ts'
import { BoothPage } from './pages/BoothPage.tsx'
import { DesignerPage } from './pages/DesignerPage.tsx'
import { GuidedDesignerPage } from './pages/GuidedDesignerPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { ResultPage } from './pages/ResultPage.tsx'
import { useBoothStore } from './store/boothStore.ts'

const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
  isActive
    ? 'rounded-full bg-primary px-3 py-1.5 font-semibold text-primary-ink'
    : 'rounded-full px-3 py-1.5 text-ink-muted transition-colors hover:bg-raised hover:text-ink'

function RequirePhotos({ children }: { children: ReactNode }) {
  const hasPhotos = useBoothStore((state) => state.photos.length > 0)
  return hasPhotos ? children : <Navigate to="/" replace />
}

/**
 * Applies settings.theme to <html> before paint, and follows the OS while theme is
 * `system`. useLayoutEffect (not useEffect) avoids a light flash on first render.
 */
function useAppliedTheme(): void {
  const theme = useBoothStore((state) => state.settings.theme)

  useLayoutEffect(() => {
    const media = window.matchMedia(DARK_QUERY)
    const apply = (): void => {
      const resolved = resolveTheme(theme, media.matches)
      document.documentElement.classList.toggle('dark', resolved === 'dark')
      document.documentElement.style.colorScheme = resolved
    }
    apply()
    if (theme !== 'system') return
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
}

function AppShell() {
  const { pathname } = useLocation()
  const mainRef = useRef<HTMLElement>(null)
  const lastPath = useRef(pathname)

  useAppliedTheme()

  // HashRouter cannot use #main anchors, so the skip link moves focus by hand.
  // On route changes, focus the main landmark so screen readers land on the new page,
  // and reset the window scroll (instant, not smooth) so the new page starts at the top.
  useEffect(() => {
    if (lastPath.current === pathname) return
    lastPath.current = pathname
    window.scrollTo(0, 0)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  const skipToContent = (): void => {
    mainRef.current?.focus()
    mainRef.current?.scrollIntoView({ block: 'start' })
  }

  return (
    /* No bg on this div: html/body carry --color-page in index.css, and a background
       here would paint over the fixed -z-10 AmbientDecor layer rendered as first child. */
    <div className="flex min-h-svh flex-col text-ink">
      <AmbientDecor />
      <a
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          skipToContent()
        }}
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-ink"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div
          className="mx-auto flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6"
        >
          <Link to="/" className="rounded-full py-1">
            <Logo className="inline-flex items-center gap-2 font-display text-lg font-semibold tracking-tight" />
          </Link>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <nav aria-label="Main" className="flex items-center gap-0.5 text-sm">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/booth" className={navLinkClass}>
                Booth
              </NavLink>
              <NavLink to="/designer" className={navLinkClass}>
                Designer
              </NavLink>
            </nav>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <StorageBanner />

      <main
        id="main"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full flex-1 px-4 py-6 sm:px-6 sm:py-8"
      >
        <ErrorBoundary>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/booth" element={<BoothPage />} />
            <Route
              path="/result"
              element={
                <RequirePhotos>
                  <ResultPage />
                </RequirePhotos>
              }
            />
            <Route path="/designer" element={<GuidedDesignerPage />} />
            <Route path="/designer/advanced" element={<DesignerPage />} />
            <Route path="/designer/:templateId" element={<DesignerPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ErrorBoundary>
      </main>

      <footer className="border-t border-line bg-surface">
        <div
          className="mx-auto flex w-full flex-wrap items-baseline justify-between gap-2 px-4 py-4 text-sm sm:px-6"
        >
          <p className="text-ink-muted">{BRAND.privacyNote}</p>
          <p className="text-ink-soft">Made for strips, stickers, and silly faces.</p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  )
}
