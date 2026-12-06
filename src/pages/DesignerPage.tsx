import { Link, useParams } from 'react-router-dom'

export function DesignerPage() {
  const { templateId } = useParams<{ templateId: string }>()

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Design maker</h1>
      <p className="text-sm text-gray-500">
        {templateId ? `Editing template ${templateId}.` : 'Starting a blank design.'}
      </p>

      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
        Editor canvas, toolbox, and properties panel mount here.
      </div>

      <Link to="/" className="text-sm font-medium underline">
        Back home
      </Link>
    </section>
  )
}
