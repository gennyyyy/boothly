import type { BoothStep } from '../store/boothStore.ts'

/** The booth's one-way step machine, in display order. Nothing here jumps ahead. */
export const BOOTH_STEPS: readonly { id: BoothStep; label: string }[] = [
  { id: 'settings', label: 'Settings' },
  { id: 'capture', label: 'Capture' },
  { id: 'review', label: 'Review' },
]

export type StepStatus = 'done' | 'current' | 'upcoming'

/** 'done' = behind the current step, 'current' = today's step, 'upcoming' = not yet. */
export function stepStatus(current: BoothStep, step: BoothStep): StepStatus {
  const currentIndex = BOOTH_STEPS.findIndex((item) => item.id === current)
  const stepIndex = BOOTH_STEPS.findIndex((item) => item.id === step)
  if (stepIndex === -1 || currentIndex === -1) return 'upcoming'
  if (stepIndex < currentIndex) return 'done'
  return stepIndex === currentIndex ? 'current' : 'upcoming'
}
