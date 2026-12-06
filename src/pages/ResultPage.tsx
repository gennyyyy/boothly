import { Link } from 'react-router-dom'
import { BRAND } from '../config/brand.ts'
import { useBoothStore } from '../store/boothStore.ts'

export function ResultPage() {
  const photos = useBoothStore((state) => state.photos)

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Your strip</h1>
      <p className="text-gray-600">
        {photos.length} photo{photos.length === 1 ? '' : 's'} captured.
      </p>

      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
        Live preview, quick edits, download, and print sheet mount here.
      </div>

      <div className="flex flex-wrap gap-4 text-sm font-medium">
        <Link to="/booth" className="underline">
          Back to the booth
        </Link>
        <Link to="/" className="underline">
          Start over
        </Link>
      </div>

      <p className="text-sm text-gray-500">{BRAND.privacyNote}</p>
    </section>
  )
}
