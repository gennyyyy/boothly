import { Link } from 'react-router-dom'
import { Logo } from '../components/Logo.tsx'
import { primaryButtonClass, secondaryButtonClass } from '../components/ui.ts'
import { BRAND } from '../config/brand.ts'
import { TemplateLibrary } from '../features/designer/TemplateLibrary.tsx'

export function HomePage() {
  return (
    <div className="space-y-10">
      <section
        aria-labelledby="home-heading"
        className="relative overflow-hidden rounded-2xl border border-line bg-raised px-5 py-8 shadow-soft sm:px-10 sm:py-12"
      >
        {/* Decorative backdrop: hidden from assistive tech, never interactive. */}
        <img
          src="/hero-bg.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover dark:opacity-40"
        />

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-end lg:gap-12">
          <div>
            <Logo className="inline-flex items-center gap-2 font-display text-base font-semibold text-ink-muted" />

            <h1
              id="home-heading"
              className="mt-4 max-w-[20ch] font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl"
            >
              {BRAND.tagline}
            </h1>

            <p className="mt-4 max-w-xl text-base text-ink-muted">
              Shoot with your camera or upload photos you already have, then pick a layout and a
              filter. Your strip is ready to download in under a minute.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Link to="/booth" className={`${primaryButtonClass} w-full`}>
              Start photo booth
            </Link>
            <Link to="/designer" className={`${secondaryButtonClass} w-full`}>
              Design your own
            </Link>
          </div>
        </div>
      </section>

      <TemplateLibrary />
    </div>
  )
}
