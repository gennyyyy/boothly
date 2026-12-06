import type { BoothStep } from '../store/boothStore.ts'

const STEPS: { id: BoothStep; label: string }[] = [
  { id: 'settings', label: 'Settings' },
  { id: 'capture', label: 'Capture' },
  { id: 'review', label: 'Review' },
]

export function Stepper({ current }: { current: BoothStep }) {
  const currentIndex = STEPS.findIndex((step) => step.id === current)

  return (
    <ol className="flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Booth progress">
      {STEPS.map((step, index) => (
        <li
          key={step.id}
          aria-current={step.id === current ? 'step' : undefined}
          className={index <= currentIndex ? 'font-semibold text-gray-900' : 'text-gray-400'}
        >
          {index + 1}. {step.label}
        </li>
      ))}
    </ol>
  )
}
