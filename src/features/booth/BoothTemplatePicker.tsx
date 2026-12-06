/**
 * Booth template picker: starters and the user's saved designs behind accessible tabs.
 * Lives in Review, after capture, so every card previews the photos just taken.
 *
 * Selecting a card runs the store's `applyTemplate`, so design, layout, photo count, and
 * photo slots move together. Re-selecting the already-applied template is a no-op: a user
 * who changed the photo count after applying must not have it reset by a stray click.
 */

import { useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { useBoothStore } from '../../store/boothStore.ts'
import { STARTER_TEMPLATES } from '../../templates/starterTemplates.ts'
import type { Template } from '../../types/design.ts'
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

const cardClass = 'flex w-full flex-col rounded-2xl border p-2 text-left transition-colors'
const cardIdleClass = 'border-line bg-surface hover:border-line-strong hover:bg-raised'
const cardSelectedClass = 'border-accent bg-raised ring-2 ring-accent'

const emptyCtaClass =
  'mt-3 inline-flex min-h-11 items-center justify-center rounded-full border border-line-strong bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:bg-raised'

function TemplateCard({
  template,
  photos,
  selected,
  onSelect,
}: {
  template: Template
  photos: readonly ImageBitmap[]
  selected: boolean
  onSelect: () => void
}) {
  return (
    <li>
      <button
        type="button"
        aria-pressed={selected}
        title={template.name}
        onClick={onSelect}
        className={`${cardClass} ${selected ? cardSelectedClass : cardIdleClass}`}
      >
        <span className="flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-sunken p-1.5">
          <TemplateThumbnail design={template.design} layout={template.layout} photos={photos} />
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
      </button>
    </li>
  )
}

function TemplateGrid({
  templates,
  photos,
  templateId,
  onSelect,
}: {
  templates: readonly Template[]
  photos: readonly ImageBitmap[]
  templateId: string | null
  onSelect: (template: Template) => void
}) {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {templates.map((template) => (
        <TemplateCard
          key={template.id}
          template={template}
          photos={photos}
          selected={templateId === template.id}
          onSelect={() => onSelect(template)}
        />
      ))}
    </ul>
  )
}

export function BoothTemplatePicker() {
  const templateId = useBoothStore((state) => state.templateId)
  const userTemplates = useBoothStore((state) => state.templates)
  const applyTemplate = useBoothStore((state) => state.applyTemplate)
  const capturedPhotos = useBoothStore((state) => state.photos)

  // Stable per capture set: a fresh array each render would repaint every card.
  const photos = useMemo(() => capturedPhotos.map((photo) => photo.bitmap), [capturedPhotos])

  const [tab, setTab] = useState<TabId>('starters')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

  const choose = (template: Template): void => {
    if (templateId === template.id) return // keep post-apply tweaks (e.g. photo count)
    applyTemplate(template)
  }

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
    <section aria-labelledby="booth-template-heading" className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="booth-template-heading" className="text-base font-semibold text-ink">
            Choose a template
          </h3>
          <p className="text-sm text-ink-muted">Each preview shows your photos in it.</p>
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
                id={`booth-template-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`booth-template-panel-${item.id}`}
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
      </div>

      <div
        id="booth-template-panel-starters"
        role="tabpanel"
        aria-labelledby="booth-template-tab-starters"
        hidden={tab !== 'starters'}
      >
        <TemplateGrid
          templates={STARTER_TEMPLATES}
          photos={photos}
          templateId={templateId}
          onSelect={choose}
        />
      </div>

      <div
        id="booth-template-panel-yours"
        role="tabpanel"
        aria-labelledby="booth-template-tab-yours"
        hidden={tab !== 'yours'}
      >
        {userTemplates.length > 0 ? (
          <TemplateGrid
            templates={userTemplates}
            photos={photos}
            templateId={templateId}
            onSelect={choose}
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
    </section>
  )
}
