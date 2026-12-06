import { Link } from 'react-router-dom'
import { Stepper } from '../components/Stepper.tsx'
import { useBoothStore } from '../store/boothStore.ts'

export function BoothPage() {
  const boothStep = useBoothStore((state) => state.boothStep)

  return (
    <section className="space-y-6">
      <Stepper current={boothStep} />

      <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
        Camera preview, the capture sequence, and the review strip mount here.
      </div>

      <Link to="/result" className="text-sm font-medium underline">
        Go to result
      </Link>
    </section>
  )
}
