import { useId } from 'react'
import { uploadLabel } from './styles.ts'

interface Props {
  label: string
  onFiles: (files: File[]) => void
  /** Maximum files accepted in one selection. */
  max: number
}

/**
 * Upload fallback: works without any camera permission. The input is visually hidden
 * but keyboard-focusable; the label is the visible button and shows the focus ring.
 */
export function UploadFallback({ label, onFiles, max }: Props) {
  const inputId = useId()

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
      <input
        id={inputId}
        type="file"
        accept="image/*"
        multiple
        aria-describedby={`${inputId}-hint`}
        className="peer sr-only"
        onChange={(event) => {
          const files = event.target.files ? Array.from(event.target.files).slice(0, max) : []
          event.target.value = '' // re-selecting the same file must still fire change
          if (files.length > 0) onFiles(files)
        }}
      />
      <label htmlFor={inputId} className={uploadLabel}>
        {label}
      </label>
      <span id={`${inputId}-hint`} className="text-xs text-gray-500">
        Up to {max} photo{max === 1 ? '' : 's'}
      </span>
    </div>
  )
}
