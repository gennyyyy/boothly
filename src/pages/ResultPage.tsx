import { useNavigate } from 'react-router-dom'
import { secondaryButtonClass } from '../components/ui.ts'
import { BRAND } from '../config/brand.ts'
import { ExportPanel } from '../features/result/ExportPanel.tsx'
import { QuickEditPanel } from '../features/result/QuickEditPanel.tsx'
import { ResultPreview } from '../features/result/ResultPreview.tsx'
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
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-display text-3xl tracking-tight text-ink sm:text-4xl">Your strip</h1>
          <p className="text-sm text-ink-muted">
            Adjust the look, then download it. {BRAND.privacyNote}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondaryButtonClass} onClick={retake}>
            Retake photos
          </button>
          <button type="button" className={secondaryButtonClass} onClick={startOver}>
            Start over
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,23rem)] lg:items-start">
        <div className="lg:sticky lg:top-24">
          <ResultPreview />
        </div>
        <div className="space-y-4">
          <ExportPanel />
          <QuickEditPanel />
        </div>
      </div>

      <p className="rounded-2xl border border-line bg-raised p-4 text-sm text-ink-muted">
        This session is temporary: refreshing the page clears your photos. Save a template in the
        design maker if you want to keep a look for next time.
      </p>
    </article>
  )
}
