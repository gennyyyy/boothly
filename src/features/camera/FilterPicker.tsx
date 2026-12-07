import { FILTER_CSS } from '../../lib/filters.ts'
import { useBoothStore } from '../../store/boothStore.ts'
import type { FilterId } from '../../types/design.ts'

const FILTERS: FilterId[] = ['none', 'bw', 'sepia', 'vintage', 'warm', 'cool', 'highContrast']

const FILTER_LABELS: Record<FilterId, string> = {
  none: 'None',
  bw: 'B&W',
  sepia: 'Sepia',
  vintage: 'Vintage',
  warm: 'Warm',
  cool: 'Cool',
  highContrast: 'Contrast',
}

const SWATCH = 'linear-gradient(135deg, #fbbf24 0%, #f472b6 45%, #38bdf8 100%)'

/**
 * Filter swatches. Chosen on Review, where the filter is baked into every photo, so
 * Capture stays raw and switching filters never stacks.
 */
export function FilterPicker() {
  const filter = useBoothStore((state) => state.settings.filter)
  const setSetting = useBoothStore((state) => state.setSetting)

  return (
    <fieldset>
      <legend className="sr-only">Filter</legend>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {FILTERS.map((id) => (
          <label key={id} className="cursor-pointer">
            <input
              type="radio"
              name="review-filter"
              value={id}
              checked={filter === id}
              onChange={() => setSetting('filter', id)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="block h-10 rounded-md ring-offset-1 peer-checked:ring-2 peer-checked:ring-gray-900 peer-focus-visible:ring-2 peer-focus-visible:ring-gray-500"
              style={{ background: SWATCH, filter: FILTER_CSS[id] }}
            />
            <span className="mt-1 block text-center text-xs text-gray-700 peer-checked:font-semibold peer-checked:text-gray-900">
              {FILTER_LABELS[id]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
