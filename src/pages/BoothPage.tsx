import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { BOOTH_STEPS } from '../components/stepperSteps.ts'
import { Stepper } from '../components/Stepper.tsx'
import { useCamera } from '../features/camera/useCamera.ts'
import { CaptureStep } from '../features/booth/CaptureStep.tsx'
import { ReviewStep } from '../features/booth/ReviewStep.tsx'
import { TemplateStep } from '../features/booth/TemplateStep.tsx'
import { useBoothStore } from '../store/boothStore.ts'

export function BoothPage() {
  const boothStep = useBoothStore((state) => state.boothStep)
  const setBoothStep = useBoothStore((state) => state.setBoothStep)
  const setPhotos = useBoothStore((state) => state.setPhotos)
  const camera = useCamera()
  const { status, request, stop } = camera

  /** null = a full run; a number = re-shoot only that photo index. */
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null)
  const hadCamera = useRef(false)
  const autoRequested = useRef(false)

  useEffect(() => {
    if (status === 'ready') hadCamera.current = true
  }, [status])

  // The live camera belongs to the capture step: leaving it for review
  // must never leave the camera light on.
  useEffect(() => {
    if (boothStep !== 'capture') stop()
  }, [boothStep, stop])

  // Retakes re-enter capture: re-acquire the stream only when the user already granted
  // it on this page, and at most once per entry so an error cannot prompt in a loop.
  useEffect(() => {
    if (boothStep !== 'capture') {
      autoRequested.current = false
      return
    }
    if (!hadCamera.current || autoRequested.current) return
    if (status === 'ready' || status === 'requesting') return
    autoRequested.current = true
    void request()
  }, [boothStep, status, request])

  const startRetake = (index: number): void => {
    setRetakeIndex(index)
    setBoothStep('capture')
  }

  const startFresh = (): void => {
    setRetakeIndex(null)
    setPhotos([])
    setBoothStep('capture')
  }

  const stepIndex = BOOTH_STEPS.findIndex((step) => step.id === boothStep)
  const stepLabel = BOOTH_STEPS[stepIndex]?.label ?? boothStep

  return (
    <div className="mx-auto w-full space-y-6 lg:space-y-8">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-display text-3xl tracking-tight text-ink sm:text-4xl lg:text-5xl">
            Photo booth
          </h1>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-medium text-ink-muted underline underline-offset-2 transition-colors hover:bg-raised hover:text-ink"
          >
            Leave booth
          </Link>
        </div>
        <p className="text-sm sm:text-base text-ink-muted">Set up, shoot, and review — all on this device.</p>

        <Stepper
          current={boothStep}
          onStepSelect={(step) => {
            setRetakeIndex(null)
            setBoothStep(step)
          }}
        />
        <p aria-live="polite" className="sr-only">
          Step {stepIndex + 1} of {BOOTH_STEPS.length}: {stepLabel}
        </p>
      </header>

      {boothStep === 'template' && <TemplateStep />}
      {boothStep === 'capture' && (
        <CaptureStep key={retakeIndex ?? 'fresh'} camera={camera} retakeIndex={retakeIndex} />
      )}
      {boothStep === 'review' && <ReviewStep onRetake={startRetake} onRetakeAll={startFresh} />}
    </div>
  )
}
