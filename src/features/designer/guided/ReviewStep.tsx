/**
 * Finish step: a plain-language summary of the draft plus the four ways out.
 * The page owns the store calls; this component only reports intent.
 */

import { primaryButtonClass, secondaryButtonClass } from '../../../components/ui.ts'
import { resolveBrandTokens } from '../../../config/brand.ts'
import type { GuidedConfig, GuidedFrameId } from './config.ts'
import {
  GUIDED_ACCENTS,
  GUIDED_BACKGROUNDS,
  GUIDED_FORMATS,
  GUIDED_LAYOUTS,
  GUIDED_TITLE_STYLES,
} from './config.ts'

/** Same wording as the Accents step; typed so a new frame id breaks both places. */
const FRAME_LABELS: Record<GuidedFrameId, string> = {
  none: 'None',
  'thin-white': 'Thin white',
  'double-brass': 'Double brass',
  film: 'Film',
}

const startOverClass =
  'inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium text-ink-muted underline underline-offset-2 transition-colors hover:bg-raised hover:text-ink'

export function ReviewStep({
  config,
  outputWidth,
  outputHeight,
  onUseInBooth,
  onSaveAsTemplate,
  onOpenAdvanced,
  onStartOver,
}: {
  config: GuidedConfig
  outputWidth: number
  outputHeight: number
  onUseInBooth: () => void
  onSaveAsTemplate: () => void
  onOpenAdvanced: () => void
  onStartOver: () => void
}) {
  const format = GUIDED_FORMATS.find((option) => option.id === config.format)
  const background = GUIDED_BACKGROUNDS.find((option) => option.id === config.background)
  const accent = GUIDED_ACCENTS.find((option) => option.id === config.accents)
  const layout = GUIDED_LAYOUTS[config.layout]
  const titleStyle = GUIDED_TITLE_STYLES[config.title.style]
  const title = config.title.text.trim()
  const footer = resolveBrandTokens(config.footerText).trim()

  return (
    <div className="space-y-6">
      <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[9rem_minmax(0,1fr)]">
        <dt className="text-ink-muted">Format</dt>
        <dd className="text-ink">
          {format?.label} · Output {outputWidth} × {outputHeight} px
        </dd>

        <dt className="text-ink-muted">Background</dt>
        <dd className="text-ink">{background?.label}</dd>

        <dt className="text-ink-muted">Photos</dt>
        <dd className="text-ink">{layout.label}</dd>

        <dt className="text-ink-muted">Title</dt>
        <dd className="text-ink">
          {title ? `“${title}” · ${titleStyle.label}` : 'None'}
        </dd>

        <dt className="text-ink-muted">Footer</dt>
        <dd className="text-ink">{footer || 'Hidden'}</dd>

        <dt className="text-ink-muted">Date stamp</dt>
        <dd className="text-ink">{config.dateStamp ? 'On' : 'Off'}</dd>

        <dt className="text-ink-muted">Frame</dt>
        <dd className="text-ink">{FRAME_LABELS[config.frame]}</dd>

        <dt className="text-ink-muted">Accents</dt>
        <dd className="text-ink">{accent?.label}</dd>
      </dl>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={primaryButtonClass} onClick={onUseInBooth}>
          Use in booth
        </button>
        <button type="button" className={secondaryButtonClass} onClick={onSaveAsTemplate}>
          Save as template
        </button>
        <button type="button" className={secondaryButtonClass} onClick={onOpenAdvanced}>
          Open advanced editor
        </button>
        <button type="button" className={startOverClass} onClick={onStartOver}>
          Start over
        </button>
      </div>

      <p className="text-xs text-ink-muted">
        Use in booth and Save both replace the current design; Start over keeps your saved
        templates and clears this draft.
      </p>
    </div>
  )
}
