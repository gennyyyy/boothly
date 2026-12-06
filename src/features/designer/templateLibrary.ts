/** Template-library helpers shared by the library section and the designer's save action. */

import { BRAND } from '../../config/brand.ts'
import { formatDateStamp } from '../../lib/geometry.ts'

/** `${prefix}-templates-YYYY-MM-DD.json` — the one filename both exports use. */
export const templatesFilename = (date: Date = new Date()): string =>
  `${BRAND.exportFilePrefix}-templates-${formatDateStamp(date)}.json`

/** Browser download for a JSON string (same anchor pattern as `lib/export.ts`). */
export function downloadJson(text: string, filename: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}
