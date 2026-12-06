import { useId } from 'react'
import { BRAND } from '../../config/brand.ts'
import { UploadFallback } from './UploadFallback.tsx'
import { card, primaryButton } from './styles.ts'
import type { CameraApi } from './useCamera.ts'

interface Props {
  camera: CameraApi
  onFiles: (files: File[]) => void
  maxFiles: number
  /** Upload processing indicator, owned by the step that reads the files. */
  busy?: boolean
}

/**
 * Pre-permission screen. The camera is requested only from the explicit button —
 * never on mount — and every failure state keeps both retry and upload available.
 */
export function CameraSetup({ camera, onFiles, maxFiles, busy = false }: Props) {
  const headingId = useId()
  const requesting = camera.status === 'requesting'
  const ready = camera.status === 'ready'

  return (
    <section aria-labelledby={headingId} className={card}>
      <h3 id={headingId} className="text-base font-semibold">
        Camera
      </h3>

      {ready ? (
        <p role="status" className="mt-1 text-sm text-gray-600">
          Camera is on. You can turn it off from the browser at any time.
        </p>
      ) : (
        <>
          <p className="mt-1 text-sm text-gray-600">
            The booth needs your camera to take the photos for your strip. Frames are processed
            in this browser tab.
          </p>
          <p className="mt-1 text-sm font-medium text-gray-700">{BRAND.privacyNote}</p>
          {camera.error && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {camera.error.message}
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              className={primaryButton}
              onClick={() => void camera.request()}
              disabled={requesting}
              aria-busy={requesting}
            >
              {requesting ? 'Starting camera…' : camera.error ? 'Try again' : 'Enable camera'}
            </button>
          </div>
        </>
      )}

      <div className="mt-3">
        <UploadFallback label="Use photos instead" onFiles={onFiles} max={maxFiles} />
      </div>

      {busy && (
        <p role="status" className="mt-2 text-sm text-gray-600">
          Processing photos…
        </p>
      )}
    </section>
  )
}
