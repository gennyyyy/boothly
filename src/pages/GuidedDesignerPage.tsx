/**
 * Guided Designer (Task 4 of the guided designer plan): five steps over a local
 * `GuidedConfig`, a live compositor preview, and the store touched only on finish.
 * The full canvas editor stays at `/designer/advanced`.
 */

import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { primaryButtonClass, secondaryButtonClass } from '../components/ui.ts'
import { NameDialog } from '../features/designer/dialogs.tsx'
import { Preview } from '../features/designer/guided/Preview.tsx'
import { ReviewStep } from '../features/designer/guided/ReviewStep.tsx'
import { buildGuidedDesign } from '../features/designer/guided/buildDesign.ts'
import { DEFAULT_GUIDED_CONFIG, guidedReducer } from '../features/designer/guided/config.ts'
import { AccentsStep, FormatStep, PhotosStep, TextStep } from '../features/designer/guided/steps.tsx'
import { YourDesignsDialog } from '../features/designer/YourDesignsDialog.tsx'
import { fitDesign } from '../lib/fit.ts'
import { useBoothStore } from '../store/boothStore.ts'

const STEPS = [
  { short: 'Format', heading: 'Format & background' },
  { short: 'Photos', heading: 'Photos & layout' },
  { short: 'Text', heading: 'Title & footer' },
  { short: 'Accents', heading: 'Frames & extras' },
  { short: 'Review', heading: 'Review' },
] as const

/** Preview height budget in viewport units, so tall formats stay visible whole without scrolling. */
const PREVIEW_HEIGHT_BUDGET_DVH = 60

const railButton =
  'inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50'
const railCurrent = 'border-accent bg-raised font-semibold text-ink'
const railDone = 'border-line bg-surface text-ink-muted hover:bg-raised hover:text-ink'
const railFuture = 'border-line bg-surface text-ink-soft'

const badge =
  'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold'
const badgeCurrent = `${badge} bg-accent text-accent-ink`
const badgeDone = `${badge} bg-accent-soft text-ink`
const badgeFuture = `${badge} border border-line-strong text-ink-soft`

export function GuidedDesignerPage() {
  const [config, dispatch] = useReducer(guidedReducer, DEFAULT_GUIDED_CONFIG)
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)
  const [savedName, setSavedName] = useState<string | null>(null)
  const [designsOpen, setDesignsOpen] = useState(false)
  const replaceDesign = useBoothStore((state) => state.replaceDesign)
  const saveTemplate = useBoothStore((state) => state.saveTemplate)
  const navigate = useNavigate()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const lastStep = useRef(step)

  const built = useMemo(() => buildGuidedDesign(config), [config])
  // The reference canvas stays in the design; the preview and download are fitted.
  const fitted = fitDesign(built.design, built.layout)
  const current = STEPS[step]

  // Focus the step heading on every step change so the new question is announced.
  // First mount is skipped: the shell already focuses `main` for the new route.
  useEffect(() => {
    if (lastStep.current === step) return
    lastStep.current = step
    headingRef.current?.focus()
  }, [step])

  const apply = (): void => replaceDesign(built.layout, built.design)

  const useInBooth = (): void => {
    apply()
    navigate('/booth')
  }
  const openAdvanced = (): void => {
    apply()
    navigate('/designer/advanced')
  }
  const openSave = (): void => {
    apply()
    setSaving(true)
  }
  const confirmSave = (name: string): void => {
    saveTemplate(name)
    setSaving(false)
    setSavedName(name)
  }
  const startOver = (): void => {
    dispatch({ type: 'reset' })
    setStep(0)
    setSavedName(null)
  }

  return (
    <div className="space-y-5 lg:space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl tracking-tight text-ink lg:text-3xl">Design maker</h1>
          <p className="text-sm text-ink-muted">
            Guided setup · Step {step + 1} of {STEPS.length}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className={secondaryButtonClass}
            onClick={() => setDesignsOpen(true)}
          >
            Your designs
          </button>
          <Link to="/designer/advanced" className={secondaryButtonClass}>
            Advanced editor
          </Link>
        </div>
      </header>

      <nav aria-label="Guided setup">
        <ol className="flex flex-wrap items-center gap-2">
          {STEPS.map((item, index) => {
            const state = index === step ? 'current' : index < step ? 'done' : 'future'
            return (
              <li key={item.short}>
                <button
                  type="button"
                  aria-current={state === 'current' ? 'step' : undefined}
                  disabled={state === 'future'}
                  onClick={() => setStep(index)}
                  className={`${railButton} ${
                    state === 'current' ? railCurrent : state === 'done' ? railDone : railFuture
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={
                      state === 'current'
                        ? badgeCurrent
                        : state === 'done'
                          ? badgeDone
                          : badgeFuture
                    }
                  >
                    {index + 1}
                  </span>
                  {item.short}
                  {state === 'done' && <span className="sr-only">, done</span>}
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      {savedName && (
        <p role="status" className="text-sm text-ok">
          Saved “{savedName}” to your templates.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_28rem] 2xl:grid-cols-[minmax(0,1fr)_34rem]">
        <div className="order-2 space-y-4 lg:order-none">
          <section
            aria-labelledby="guided-step-heading"
            className="rounded-2xl border border-line bg-surface p-4 shadow-soft sm:p-5 lg:p-6 xl:p-8"
          >
            <h2
              id="guided-step-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-display text-xl tracking-tight text-ink lg:text-2xl"
            >
              {current.heading}
            </h2>

            <div className="mt-4">
              {step === 0 && <FormatStep config={config} dispatch={dispatch} />}
              {step === 1 && <PhotosStep config={config} dispatch={dispatch} />}
              {step === 2 && <TextStep config={config} dispatch={dispatch} />}
              {step === 3 && (
                <AccentsStep config={config} dispatch={dispatch} onNext={() => setStep(4)} />
              )}
              {step === 4 && (
                <ReviewStep
                  config={config}
                  outputWidth={fitted.canvasWidth}
                  outputHeight={fitted.canvasHeight}
                  onUseInBooth={useInBooth}
                  onSaveAsTemplate={openSave}
                  onOpenAdvanced={openAdvanced}
                  onStartOver={startOver}
                />
              )}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
              className={`${secondaryButtonClass} disabled:cursor-not-allowed disabled:opacity-50`}
            >
              Back
            </button>
            {step < STEPS.length - 1 && (
              <button type="button" className={primaryButtonClass} onClick={() => setStep(step + 1)}>
                Next
              </button>
            )}
          </div>
        </div>

        <div className="order-1 lg:order-none lg:sticky lg:top-24">
          <div
            className="mx-auto w-full overflow-hidden rounded-2xl border border-line shadow-soft"
            style={{
              maxWidth: `${(fitted.canvasWidth / fitted.canvasHeight) * PREVIEW_HEIGHT_BUDGET_DVH}dvh`,
            }}
          >
            <Preview
              design={built.design}
              layout={built.layout}
              titleEditable={step === 2}
              onMoveTitle={(dx, dy) => dispatch({ type: 'moveTitle', dx, dy })}
              footerEditable={step === 2}
              onMoveFooter={(dx, dy) => dispatch({ type: 'moveFooter', dx, dy })}
            />
          </div>
          <p className="mt-2 text-center text-xs text-ink-muted">
            Live preview — your photos fill the frames at the booth.
          </p>
        </div>
      </div>

      <YourDesignsDialog open={designsOpen} onClose={() => setDesignsOpen(false)} />

      <NameDialog
        open={saving}
        title="Save as template"
        label="Template name"
        initialValue="My design"
        confirmLabel="Save template"
        onConfirm={confirmSave}
        onClose={() => setSaving(false)}
      />
    </div>
  )
}
