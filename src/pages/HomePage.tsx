import { BRAND } from '../config/brand.ts'
import { TemplateLibrary } from '../features/designer/TemplateLibrary.tsx'
import { TemplateThumbnail } from '../features/designer/TemplateThumbnail.tsx'
import { STARTER_TEMPLATES } from '../templates/starterTemplates.ts'

/** Hero decoration: Retro Film, Kawaii, four-cut — tilted into a fanned trio. */
const HERO_PREVIEWS = ['starter-retro-film', 'starter-kawaii', 'starter-four-cut']
  .map((id) => STARTER_TEMPLATES.find((template) => template.id === id))
  .filter((template) => template !== undefined)

/** Staircase fan for the hero previews, one entry per slot. */
const FAN_CLASSES = [
  'origin-top rotate-[4deg]',
  '-ml-10 mt-3 origin-top rotate-[7deg]',
  '-ml-10 mt-6 origin-top rotate-[10deg]',
]

export function HomePage() {
  return (
    <div className="space-y-10 lg:space-y-14">
      <section
        aria-labelledby="home-heading"
        className="relative overflow-hidden rounded-2xl border border-line bg-raised px-5 py-8 shadow-soft sm:px-10 sm:py-10 lg:px-16 lg:py-12 2xl:px-24 2xl:py-16"
      >
        {/* Decorative backdrop: hidden from assistive tech, never interactive. */}
        <img
          src="/hero-bg.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover dark:opacity-40"
        />

        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-center lg:gap-12 xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_28rem] xl:gap-16">
          <div>
            <h1
              id="home-heading"
              className="max-w-[20ch] font-display text-4xl leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-6xl xl:text-7xl 2xl:text-8xl"
            >
              {BRAND.tagline}
            </h1>

            <p className="mt-5 max-w-xl text-pretty text-base text-ink-muted sm:text-lg xl:max-w-3xl xl:text-xl">
              Shoot with your camera or upload photos you already have, then pick a layout and a
              filter. Your strip is ready to download in under a minute.
            </p>
          </div>

          {/* Decorative only: the previews never take focus or input. */}
          <div
            aria-hidden="true"
            className="pointer-events-none flex select-none flex-row items-center justify-center lg:justify-end lg:pr-4 xl:pr-8 2xl:pr-10"
          >
            {HERO_PREVIEWS.map((template, index) => (
              <div
                key={template.id}
                className={`flex h-64 aspect-[1/3] items-center justify-center rounded-sm shadow-soft [&>canvas]:h-full [&>canvas]:max-w-none lg:h-80 xl:h-96 2xl:h-[26rem] ${
                  FAN_CLASSES[index] ?? FAN_CLASSES[FAN_CLASSES.length - 1]
                }`}
              >
                <TemplateThumbnail design={template.design} layout={template.layout} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <TemplateLibrary />
    </div>
  )
}
