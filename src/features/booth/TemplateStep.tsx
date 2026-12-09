/**
 * Template step: the design is chosen before shooting, so Capture always shoots
 * exactly this design's photo-slot count. Tabs split in-app starters from the
 * user's saved designs; each panel is one centred snap carousel.
 *
 * The applied template is the carousel cursor: it sits centred at full scale
 * while its neighbours peek faded at the sides. The ‹ › buttons move that
 * cursor by one, wrapping at both ends, and apply the template immediately,
 * same as tapping a card; the primary button then advances to Capture.
 * Thumbnails are the generic cached render with no photos, since nothing has
 * been shot yet.
 */

import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { photoSlotCount } from '../../lib/layouts.ts'
import { useBoothStore } from '../../store/boothStore.ts'
import { STARTER_TEMPLATES } from '../../templates/starterTemplates.ts'
import type { Template } from '../../types/design.ts'
import { FILTER_LABELS } from '../camera/filterLabels.ts'
import { primaryButton } from '../camera/styles.ts'
import { TemplateThumbnail } from '../designer/TemplateThumbnail.tsx'

const TABS = [
  { id: 'starters', label: 'In-app templates' },
  { id: 'yours', label: 'Your designs' },
] as const

type TabId = (typeof TABS)[number]['id']

const tabClass =
  'inline-flex min-h-11 items-center justify-center rounded-full px-4 text-sm transition-colors'
const tabActiveClass = 'bg-primary font-semibold text-primary-ink'
const tabIdleClass = 'text-ink-muted hover:bg-raised hover:text-ink'

const cardClass = 'flex w-full flex-col rounded-2xl border p-2 text-left'
const cardIdleClass = 'border-line bg-surface hover:border-line-strong hover:bg-raised'
const cardSelectedClass = 'border-accent bg-raised ring-2 ring-accent'

/** Widest neighbour fan per side; past three it reads as a wall, not a carousel. */
const MAX_NEIGHBOURS = 3

/**
 * Progressive fade for a card `distance` steps from the centre: each step is dimmer
 * and slightly smaller (`max(0.12, 0.45 - 0.12*d)` opacity, `max(0.8, 1 - 0.06*d)`
 * scale), so the fan reads as depth instead of a wall. Static classes, so Tailwind
 * keeps them; the clamp at three is the floor of both curves.
 */
const FADE_CLASSES = [
  '',
  'opacity-[0.33] scale-[0.94]',
  'opacity-[0.21] scale-[0.88]',
  'opacity-[0.12] scale-[0.82]',
] as const
const fadeClass = (distance: number): string => FADE_CLASSES[Math.min(distance, 3)]

/**
 * Fan glide/fade. Animations are always on by product decision, so the OS
 * reduced-motion preference is deliberately ignored; `motion-reduce:duration-300!`
 * stays because index.css zeroes every duration under reduce.
 */
const cardMotionClass =
  'transition-[opacity,scale] duration-300 ease-out motion-reduce:duration-300!'

/**
 * How many faded neighbours fit on each side of the centred card. One pitch is
 * cardWidth + gap; a neighbour counts while any part of it is inside the row, and
 * the row edge sits `(rowWidth + cardWidth) / 2` from the centred card's left edge.
 * Row width is clientWidth only: wrapping clones must never feed the measurement.
 */
function neighboursPerSide(rowWidth: number, cardWidth: number, gap: number): number {
  if (rowWidth <= 0 || cardWidth <= 0) return 1
  const pitch = cardWidth + gap
  const reach = (rowWidth + cardWidth) / 2
  return Math.min(MAX_NEIGHBOURS, Math.max(1, Math.ceil(reach / pitch) - 1))
}

const emptyCtaClass =
  'mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-line-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-raised'

const arrowClass =
  'inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-line bg-surface text-lg leading-none text-ink transition-colors hover:bg-raised disabled:opacity-40'

function TemplateCard({
  template,
  selected,
  distance,
  onSelect,
  clone = false,
}: {
  template: Template
  selected: boolean
  /** Steps from the carousel centre: 0 is the cursor card, n fades and shrinks progressively. */
  distance: number
  onSelect: () => void
  /** Decorative wrap-around duplicate: hidden from assistive tech and the tab order. */
  clone?: boolean
}) {
  const slotCount = photoSlotCount(template.design)
  const suggestedFilter = template.recommendedFilter

  return (
    <li
      aria-hidden={clone || undefined}
      data-card={clone ? undefined : template.id}
      className="w-56 shrink-0 snap-center lg:w-64 xl:w-72"
    >
      <button
        type="button"
        tabIndex={clone ? -1 : undefined}
        aria-pressed={clone ? undefined : selected}
        onClick={onSelect}
        className={`${cardClass} ${selected ? cardSelectedClass : cardIdleClass} ${fadeClass(
          distance,
        )} ${cardMotionClass} focus-visible:scale-100 focus-visible:opacity-100`}
      >
        <span className="flex h-40 lg:h-48 xl:h-56 w-full items-center justify-center overflow-hidden rounded-xl bg-sunken p-1.5">
          <TemplateThumbnail design={template.design} layout={template.layout} />
        </span>
        <span className="mt-2 flex min-w-0 items-center justify-between gap-2">
          <span className="truncate text-sm font-medium text-ink">{template.name}</span>
          {selected && (
            <span
              aria-hidden="true"
              className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold text-accent-ink"
            >
              Selected
            </span>
          )}
        </span>
        <span className="mt-0.5 flex min-w-0 flex-wrap gap-x-2 text-xs text-ink-muted">
          <span>
            {slotCount} {slotCount === 1 ? 'photo' : 'photos'}
          </span>
          {suggestedFilter && <span>Suggests {FILTER_LABELS[suggestedFilter]}</span>}
        </span>
      </button>
    </li>
  )
}

/**
 * One centred snap row. The horizontal padding is `50% - half a card`, so the
 * first and last cards can still sit dead centre; `py-2 pb-3` is the ring/outline
 * margin: the selected ring and the global 2px focus outline draw outside the
 * card's border box and an overflow container would clip them at 0 padding.
 * `scroll-p-2` keeps that margin when a focused card is scrolled into view.
 *
 * The applied template is the cursor when it lives in this tab; otherwise the
 * cursor starts on the first card without applying anything. The arrows move
 * that cursor by one, wrapping at both ends, and apply the landed template, so
 * they double as the keyboard path to selection. The row wraps visually too:
 * as many decorative clones as fit per side surround the real cards, filling
 * the width however few templates exist, while the accessible set stays the
 * real cards only (clones are aria-hidden and untabbable).
 */
function TemplateCarousel({
  templates,
  templateId,
  active,
  onSelect,
}: {
  templates: readonly Template[]
  templateId: string | null
  active: boolean
  onSelect: (template: Template) => void
}) {
  const rowRef = useRef<HTMLUListElement>(null)
  /** Whether this panel has already been centred once since it was shown. */
  const shown = useRef(false)
  /** What the row was last centred on: a resize re-centres instantly, a cursor move glides. */
  const centredId = useRef<string | null>(null)
  /** Faded neighbours per side; null until the visible row has been measured. */
  const [perSide, setPerSide] = useState<number | null>(null)

  const selectedIndex = templates.findIndex((template) => template.id === templateId)
  const centreIndex = Math.max(selectedIndex, 0)
  const centreId = templates[centreIndex]?.id
  const count = templates.length
  const wraps = count > 1
  const sideCount = perSide ?? 1
  const wrapIndex = (index: number): number => ((index % count) + count) % count

  // Measure the real card by id, never by index: the prepended clones shift indices.
  const findCard = (id: string): HTMLElement | undefined => {
    const row = rowRef.current
    return row
      ? Array.from(row.querySelectorAll<HTMLElement>('[data-card]')).find(
          (element) => element.dataset.card === id,
        )
      : undefined
  }

  const centreCard = (id: string, smooth: boolean): void => {
    const row = rowRef.current
    const card = findCard(id)
    if (!row || !card) return
    const left =
      card.getBoundingClientRect().left -
      row.getBoundingClientRect().left +
      row.scrollLeft -
      (row.clientWidth - card.offsetWidth) / 2
    // StrictMode runs effects twice; a settled row makes the second pass a no-op.
    if (Math.abs(row.scrollLeft - left) <= 1) return
    row.scrollTo({ left, behavior: smooth ? 'smooth' : 'auto' })
  }

  // Measure once per row resize (and when the panel reappears). clientWidth is the
  // row viewport, so wrapping clones can never feed back into the count.
  useLayoutEffect(() => {
    if (!active) return
    const row = rowRef.current
    if (!row) return
    const measure = (): void => {
      const card = row.querySelector<HTMLElement>('[data-card]')
      if (!card) return
      const gap = Number.parseFloat(getComputedStyle(row).columnGap) || 0
      setPerSide(neighboursPerSide(row.clientWidth, card.offsetWidth, gap))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(row)
    return () => observer.disconnect()
  }, [active])

  // Jump when the panel (re)appears or the fan is re-measured, glide when the
  // cursor itself moved. Layout effect so the first paint never shows the row still
  // parked on a clone before it lands on the real selected card.
  useLayoutEffect(() => {
    if (!active) {
      shown.current = false
      return
    }
    if (!centreId || perSide === null) return
    centreCard(centreId, shown.current && centredId.current !== centreId)
    shown.current = true
    centredId.current = centreId
  }, [active, centreId, perSide])

  const step = (direction: 1 | -1): void => {
    if (count < 2) return
    // From "nothing applied in this tab" (selectedIndex -1) the centred card is
    // the first: › applies it, ‹ wraps to the clone of the last on its left.
    if (selectedIndex === -1) {
      onSelect(direction === 1 ? templates[0] : templates[count - 1])
      return
    }
    onSelect(templates[(selectedIndex + direction + count) % count])
  }

  /** A clone is only visual: select its real template and put the cursor back on the real card. */
  const selectClone = (template: Template): void => {
    onSelect(template)
    findCard(template.id)?.querySelector('button')?.focus({ preventScroll: true })
    // Recentre explicitly: when the template was already applied, no state change
    // re-runs the centring effect.
    centreCard(template.id, true)
  }

  const canStep = count > 1
  /**
   * Clones fan out from the cursor, wrapping repeatedly, so both sides always match.
   * Distances are visual (from the centred card, across the real cards too), so the
   * fade stays progressive even when the fan repeats a template. The left fan is
   * generated farthest-first because it renders left-to-right before the real cards.
   */
  const leftNeighbours = wraps
    ? Array.from({ length: sideCount }, (_, offset) => {
        const position = sideCount - offset
        return {
          template: templates[wrapIndex(centreIndex - position)],
          distance: centreIndex + position,
        }
      })
    : []
  const rightNeighbours = wraps
    ? Array.from({ length: sideCount }, (_, offset) => ({
        template: templates[wrapIndex(centreIndex + offset + 1)],
        distance: count - 1 - centreIndex + offset + 1,
      }))
    : []

  return (
    <div>
      <div className="mb-1 flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
        <button
          type="button"
          aria-label="Previous template"
          disabled={!canStep}
          onClick={() => step(-1)}
          className={arrowClass}
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next template"
          disabled={!canStep}
          onClick={() => step(1)}
          className={arrowClass}
        >
          ›
        </button>
      </div>
      <ul
        ref={rowRef}
        role="list"
        onFocus={(event) => {
          // Keyboard focus must stay able to see its ring: proximity snapping
          // never yanks the row, so recentre the focused card explicitly.
          const id = (event.target as HTMLElement).closest('li')?.dataset.card
          if (id) centreCard(id, true)
        }}
        className="flex snap-x snap-proximity gap-3 overflow-x-auto overscroll-contain scroll-p-2 pt-2 pb-3 px-[calc(50%_-_7rem)] lg:px-[calc(50%_-_8rem)] xl:px-[calc(50%_-_9rem)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {leftNeighbours.map(({ template, distance }) => (
          <TemplateCard
            clone
            key={`clone-left-${distance}-${template.id}`}
            template={template}
            selected={false}
            distance={distance}
            onSelect={() => selectClone(template)}
          />
        ))}
        {templates.map((template, index) => (
          <TemplateCard
            key={template.id}
            template={template}
            selected={selectedIndex === index}
            distance={Math.abs(index - centreIndex)}
            onSelect={() => onSelect(template)}
          />
        ))}
        {rightNeighbours.map(({ template, distance }) => (
          <TemplateCard
            clone
            key={`clone-right-${distance}-${template.id}`}
            template={template}
            selected={false}
            distance={distance}
            onSelect={() => selectClone(template)}
          />
        ))}
      </ul>
    </div>
  )
}

export function TemplateStep() {
  const templateId = useBoothStore((state) => state.templateId)
  const userTemplates = useBoothStore((state) => state.templates)
  const applyTemplate = useBoothStore((state) => state.applyTemplate)
  const setBoothStep = useBoothStore((state) => state.setBoothStep)

  const [tab, setTab] = useState<TabId>('starters')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const selected =
    [...STARTER_TEMPLATES, ...userTemplates].find((template) => template.id === templateId) ?? null

  const focusTab = (targetIndex: number): void => {
    const index = (targetIndex + TABS.length) % TABS.length
    setTab(TABS[index].id)
    tabRefs.current[index]?.focus()
  }

  const onTabKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      focusTab(index + 1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      focusTab(index - 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      focusTab(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      focusTab(TABS.length - 1)
    }
  }

  return (
    <section aria-labelledby="template-step-heading" className="space-y-4">
      <div className="space-y-1">
        <h2 id="template-step-heading" className="text-xl lg:text-2xl font-semibold text-ink">
          Template
        </h2>
        <p className="text-sm sm:text-base text-ink-muted">
          Every template decides how many photos you'll take.
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Template source"
        className="inline-flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1"
      >
        {TABS.map((item, index) => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              ref={(element) => {
                tabRefs.current[index] = element
              }}
              id={`template-step-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls={`template-step-panel-${item.id}`}
              tabIndex={active ? 0 : -1}
              onClick={() => setTab(item.id)}
              onKeyDown={(event) => onTabKeyDown(event, index)}
              className={`${tabClass} ${active ? tabActiveClass : tabIdleClass}`}
            >
              {item.label}
            </button>
          )
        })}
      </div>

      <div
        id="template-step-panel-starters"
        role="tabpanel"
        aria-labelledby="template-step-tab-starters"
        hidden={tab !== 'starters'}
      >
        <TemplateCarousel
          templates={STARTER_TEMPLATES}
          templateId={templateId}
          active={tab === 'starters'}
          onSelect={applyTemplate}
        />
      </div>

      <div
        id="template-step-panel-yours"
        role="tabpanel"
        aria-labelledby="template-step-tab-yours"
        hidden={tab !== 'yours'}
      >
        {userTemplates.length > 0 ? (
          <TemplateCarousel
            templates={userTemplates}
            templateId={templateId}
            active={tab === 'yours'}
            onSelect={applyTemplate}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-line bg-sunken px-4 py-6 text-center">
            <p className="text-sm text-ink-muted">
              No saved designs yet. Build one in the Design maker and it will appear here.
            </p>
            <Link to="/designer" className={emptyCtaClass}>
              Design your own
            </Link>
          </div>
        )}
      </div>

      <button
        type="button"
        className={primaryButton}
        disabled={!selected}
        onClick={() => setBoothStep('capture')}
      >
        {selected ? `Use ${selected.name}` : 'Choose a template'}
      </button>
    </section>
  )
}
