/**
 * Guided designer steps: curated choices only, edited through the local config reducer.
 * Nothing here touches the store — the host page applies the built design on finish.
 */

import { useId } from 'react'
import type { CSSProperties, Dispatch, ReactNode } from 'react'
import { secondaryButtonClass } from '../../../components/ui.ts'
import { BRAND, BRAND_TOKEN } from '../../../config/brand.ts'
import type { BackgroundDesign, FrameDesign } from '../../../types/design.ts'
import type {
  GuidedAction,
  GuidedConfig,
  GuidedFrameId,
  GuidedLayoutId,
  GuidedTitleStyleId,
} from './config.ts'
import {
  GUIDED_ACCENTS,
  GUIDED_BACKGROUNDS,
  GUIDED_FORMATS,
  GUIDED_FRAMES,
  GUIDED_LAYOUTS,
  GUIDED_TITLE_STYLES,
} from './config.ts'

export interface StepProps {
  config: GuidedConfig
  dispatch: Dispatch<GuidedAction>
}

const groupLegend = 'text-sm font-semibold text-ink'
const noteClass = 'text-xs text-ink-muted'
const inputClass =
  'w-full rounded-xl border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-soft'

const choiceCard = 'flex w-full flex-col rounded-2xl border p-3 text-left transition-colors'
const choiceIdle = 'border-line bg-surface hover:border-line-strong hover:bg-raised'
const choiceSelected = 'border-accent bg-raised ring-2 ring-accent'

/** Labels stay local so this module exports components only (Fast Refresh). */
const FRAME_LABELS: Record<GuidedFrameId, string> = {
  none: 'None',
  'thin-white': 'Thin white',
  'double-brass': 'Double brass',
  film: 'Film',
}

const FRAME_IDS = Object.keys(GUIDED_FRAMES) as GuidedFrameId[]
const TITLE_STYLE_IDS = Object.keys(GUIDED_TITLE_STYLES) as GuidedTitleStyleId[]
const LAYOUT_IDS = Object.keys(GUIDED_LAYOUTS) as GuidedLayoutId[]

function ChoiceCard({
  selected,
  onClick,
  children,
}: {
  selected: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`${choiceCard} ${selected ? choiceSelected : choiceIdle}`}
    >
      {children}
    </button>
  )
}

/** Swatch approximation of the design background; the compositor draws the real one. */
function backgroundCss(background: BackgroundDesign): CSSProperties {
  switch (background.type) {
    case 'solid':
      return { backgroundColor: background.color }
    case 'gradient':
      return {
        backgroundImage: `linear-gradient(${background.angle}deg, ${background.stops
          .map((stop) => `${stop.color} ${stop.offset * 100}%`)
          .join(', ')})`,
      }
    case 'pattern':
      return {
        backgroundColor: background.bg,
        backgroundImage: `radial-gradient(${background.fg} 2px, transparent 2px)`,
        backgroundSize: `${background.size / 2}px ${background.size / 2}px`,
      }
    case 'image':
      return { backgroundImage: `url(${background.src})`, backgroundSize: 'cover' }
  }
}

/** Frame preview border, scaled down from the design-space width. */
function frameCss(frame: FrameDesign): CSSProperties {
  if (frame.style === 'none') {
    return { borderStyle: 'dashed', borderColor: 'var(--color-line)', borderWidth: 1 }
  }
  return {
    borderStyle: frame.style === 'film' ? 'solid' : frame.style,
    borderColor: frame.color,
    borderWidth: Math.max(2, Math.round(frame.width / 4)),
  }
}

export function FormatStep({ config, dispatch }: StepProps) {
  return (
    <div className="space-y-6">
      <fieldset className="space-y-2">
        <legend className={groupLegend}>Format</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {GUIDED_FORMATS.map((format) => (
            <ChoiceCard
              key={format.id}
              selected={config.format === format.id}
              onClick={() => dispatch({ type: 'format', format: format.id })}
            >
              <span className="text-sm font-semibold text-ink">{format.label}</span>
              <span className={`mt-0.5 tabular-nums ${noteClass}`}>
                {format.width} × {format.height}
              </span>
            </ChoiceCard>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className={groupLegend}>Background</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {GUIDED_BACKGROUNDS.map((option) => (
            <ChoiceCard
              key={option.id}
              selected={config.background === option.id}
              onClick={() => dispatch({ type: 'background', background: option.id })}
            >
              <span
                aria-hidden="true"
                className="block h-12 w-full rounded-xl border border-line"
                style={backgroundCss(option.background)}
              />
              <span className="mt-2 block text-xs font-medium text-ink">{option.label}</span>
            </ChoiceCard>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

export function PhotosStep({ config, dispatch }: StepProps) {
  const layouts = LAYOUT_IDS.filter((id) => GUIDED_LAYOUTS[id].format === config.format)

  return (
    <fieldset className="space-y-2">
      <legend className={groupLegend}>Photos &amp; layout</legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {layouts.map((id) => {
          const option = GUIDED_LAYOUTS[id]
          return (
            <ChoiceCard
              key={id}
              selected={config.layout === id}
              onClick={() => dispatch({ type: 'layout', layout: id })}
            >
              <span className="text-sm font-semibold text-ink">{option.label}</span>
              <span className={`mt-0.5 ${noteClass}`}>
                {option.photoCount} photo{option.photoCount === 1 ? '' : 's'}
              </span>
            </ChoiceCard>
          )
        })}
      </div>
    </fieldset>
  )
}

export function TextStep({ config, dispatch }: StepProps) {
  const titleId = useId()
  const footerId = useId()
  const dateId = useId()

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label htmlFor={titleId} className={groupLegend}>
          Title
        </label>
        <input
          id={titleId}
          type="text"
          maxLength={60}
          value={config.title.text}
          placeholder="Say it with a title"
          className={inputClass}
          onChange={(event) => dispatch({ type: 'titleText', text: event.currentTarget.value })}
        />
        <p className={noteClass}>
          Drag the title in the live preview, or focus its outline and use the arrow keys.
        </p>
        <button
          type="button"
          className={secondaryButtonClass}
          onClick={() => dispatch({ type: 'resetTitlePosition' })}
        >
          Reset position
        </button>
      </div>

      <fieldset className="space-y-2">
        <legend className={groupLegend}>Title style</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {TITLE_STYLE_IDS.map((id) => {
            const style = GUIDED_TITLE_STYLES[id]
            return (
              <ChoiceCard
                key={id}
                selected={config.title.style === id}
                onClick={() => dispatch({ type: 'titleStyle', style: id })}
              >
                <span
                  className="text-lg leading-tight text-ink"
                  style={{ fontFamily: `"${style.font}", serif`, fontStyle: 'normal' }}
                >
                  {style.label}
                </span>
              </ChoiceCard>
            )
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <label htmlFor={footerId} className={groupLegend}>
          Footer
        </label>
        <input
          id={footerId}
          type="text"
          maxLength={60}
          value={config.footerText}
          className={inputClass}
          onChange={(event) => dispatch({ type: 'footerText', text: event.currentTarget.value })}
        />
        <p className={noteClass}>
          {BRAND_TOKEN} becomes {BRAND.name}. Leave it empty to hide the footer. Drag the
          footer in the live preview to place it.
        </p>
        <button
          type="button"
          className={secondaryButtonClass}
          onClick={() => dispatch({ type: 'resetFooterPosition' })}
        >
          Reset footer position
        </button>
      </div>

      <div className="flex items-center gap-2">
        <input
          id={dateId}
          type="checkbox"
          checked={config.dateStamp}
          className="h-4 w-4 rounded border-line-strong accent-accent"
          onChange={(event) => dispatch({ type: 'dateStamp', value: event.currentTarget.checked })}
        />
        <label htmlFor={dateId} className="text-sm text-ink">
          Add a date stamp
        </label>
      </div>
    </div>
  )
}

export function AccentsStep({ config, dispatch, onNext }: StepProps & { onNext: () => void }) {
  return (
    <div className="space-y-6">
      <fieldset className="space-y-2">
        <legend className={groupLegend}>Frame</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {FRAME_IDS.map((id) => (
            <ChoiceCard
              key={id}
              selected={config.frame === id}
              onClick={() => dispatch({ type: 'frame', frame: id })}
            >
              <span
                aria-hidden="true"
                className="mx-auto block h-10 w-10 rounded-md bg-sunken"
                style={frameCss(GUIDED_FRAMES[id])}
              />
              <span className="mt-2 block text-center text-xs font-medium text-ink">
                {FRAME_LABELS[id]}
              </span>
            </ChoiceCard>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className={groupLegend}>Accents</legend>
        <div className="grid grid-cols-3 gap-2">
          {GUIDED_ACCENTS.map((option) => (
            <ChoiceCard
              key={option.id}
              selected={config.accents === option.id}
              onClick={() => dispatch({ type: 'accents', accents: option.id })}
            >
              <span className="text-center text-sm font-medium text-ink">{option.label}</span>
            </ChoiceCard>
          ))}
        </div>
      </fieldset>

      <button type="button" className={secondaryButtonClass} onClick={onNext}>
        Skip
      </button>
    </div>
  )
}
