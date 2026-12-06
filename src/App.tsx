import type { ReactNode } from 'react'
import { HashRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Logo } from './components/Logo.tsx'
import { BoothPage } from './pages/BoothPage.tsx'
import { DesignerPage } from './pages/DesignerPage.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { ResultPage } from './pages/ResultPage.tsx'
import { useBoothStore } from './store/boothStore.ts'

const navLinkClass = ({ isActive }: { isActive: boolean }): string =>
  isActive ? 'font-semibold text-gray-900' : 'text-gray-500 hover:text-gray-900'

function RequirePhotos({ children }: { children: ReactNode }) {
  const hasPhotos = useBoothStore((state) => state.photos.length > 0)
  return hasPhotos ? children : <Navigate to="/" replace />
}

function AppShell() {
  const { pathname } = useLocation()
  // The design maker needs the full viewport width; every other route stays narrow.
  const wide = pathname === '/designer' || pathname.startsWith('/designer/')

  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b border-gray-200">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-4 p-4">
          <NavLink to="/" className="text-base">
            <Logo />
          </NavLink>
          <nav className="flex gap-4 text-sm" aria-label="Main">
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
        </div>
      </header>

      <main className={`mx-auto w-full flex-1 p-4 ${wide ? '' : 'max-w-3xl'}`}>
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
          <Route path="/designer" element={<DesignerPage />} />
          <Route path="/designer/:templateId" element={<DesignerPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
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
