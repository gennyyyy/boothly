import { useEffect, useRef, useState } from 'react'
import { Stepper } from '../components/Stepper.tsx'
import { useCamera } from '../features/camera/useCamera.ts'
import { CaptureStep } from '../features/booth/CaptureStep.tsx'
import { ReviewStep } from '../features/booth/ReviewStep.tsx'
import { SettingsStep } from '../features/booth/SettingsStep.tsx'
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

  // The live camera belongs to the capture step: leaving it for review or settings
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

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Photo booth</h1>
      <Stepper current={boothStep} />

      {boothStep === 'settings' && <SettingsStep camera={camera} />}
      {boothStep === 'capture' && (
        <CaptureStep key={retakeIndex ?? 'fresh'} camera={camera} retakeIndex={retakeIndex} />
      )}
      {boothStep === 'review' && <ReviewStep onRetake={startRetake} onRetakeAll={startFresh} />}
    </section>
  )
}
