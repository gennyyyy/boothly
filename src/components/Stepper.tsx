import type { BoothStep } from '../store/boothStore.ts'
import { BOOTH_STEPS, stepStatus } from './stepperSteps.ts'

const BADGE =
  'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold'

/** Read-only progress: the step machine advances only through its own actions. */
export function Stepper({ current }: { current: BoothStep }) {
  return (
    <nav aria-label="Booth progress">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
        {BOOTH_STEPS.map((step, index) => {
          const status = stepStatus(current, step.id)
          return (
            <li
              key={step.id}
              aria-current={status === 'current' ? 'step' : undefined}
              className="flex items-center gap-2"
            >
              {index > 0 && <span aria-hidden="true" className="h-px w-4 bg-line-strong sm:w-6" />}
              <span
                aria-hidden="true"
                className={
                  status === 'current'
                    ? `${BADGE} bg-accent text-accent-ink`
                    : status === 'done'
                      ? `${BADGE} bg-accent-soft text-ink`
                      : `${BADGE} border border-line-strong text-ink-soft`
                }
              >
                {status === 'done' ? '✓' : index + 1}
              </span>
              <span
                className={
                  status === 'current'
                    ? 'font-semibold text-ink'
                    : status === 'done'
                      ? 'text-ink-muted'
                      : 'text-ink-soft'
                }
              >
                {step.label}
                {status === 'done' && <span className="sr-only">, done</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
