import { useNavigate } from 'react-router-dom'
import { BRAND } from '../config/brand.ts'
import { ExportPanel } from '../features/result/ExportPanel.tsx'
import { QuickEditPanel } from '../features/result/QuickEditPanel.tsx'
import { ResultPreview } from '../features/result/ResultPreview.tsx'
import { secondaryButton } from '../features/camera/styles.ts'
import { useBoothStore } from '../store/boothStore.ts'

export function ResultPage() {
  const setPhotos = useBoothStore((state) => state.setPhotos)
  const setBoothStep = useBoothStore((state) => state.setBoothStep)
  const navigate = useNavigate()

  const retake = (): void => {
    setBoothStep('review')
    navigate('/booth')
  }

  const startOver = (): void => {
    setPhotos([])
    navigate('/')
  }

  return (
    <article className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">Your strip</h1>
        <p className="text-gray-600">
          Adjust the look, then download it. Everything happens on this device.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <ResultPreview />
        <div className="space-y-4">
          <ExportPanel />
          <QuickEditPanel />
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" className={secondaryButton} onClick={retake}>
          Retake photos
        </button>
        <button type="button" className={secondaryButton} onClick={startOver}>
          Start over
        </button>
      </div>

      <p className="text-sm text-gray-500">{BRAND.privacyNote}</p>
    </article>
  )
}
