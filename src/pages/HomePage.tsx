import { Link } from 'react-router-dom'
import { BRAND } from '../config/brand.ts'
import { TemplateLibrary } from '../features/designer/TemplateLibrary.tsx'

export function HomePage() {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Photo booth</h1>
        <p className="text-gray-600">
          Snap a strip in seconds, or design your own template first.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/booth"
          className="rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
        >
          Start the booth
        </Link>
        <Link
          to="/designer"
          className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Open the design maker
        </Link>
      </div>

      <TemplateLibrary />

      <p className="text-sm text-gray-500">{BRAND.privacyNote}</p>
    </section>
  )
}
