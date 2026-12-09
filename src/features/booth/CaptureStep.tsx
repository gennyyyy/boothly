import { useCallback, useRef, useState } from 'react'
import { BRAND } from '../../config/brand.ts'
import { photoSlotAspect, photoSlotCount } from '../../lib/layouts.ts'
import { useBoothStore } from '../../store/boothStore.ts'
import type { CapturedPhoto } from '../../types/design.ts'
import { CameraSetup } from '../camera/CameraSetup.tsx'
import { MAX_UPLOAD_FILES, photosFromFiles } from '../camera/captureFrame.ts'
import { shotLabel } from '../camera/sequence.ts'
import { SettingsPanel } from '../camera/SettingsPanel.tsx'
import { primaryButton } from '../camera/styles.ts'
import { UploadFallback } from '../camera/UploadFallback.tsx'
import { useCaptureSequence } from '../camera/useCaptureSequence.ts'
import type { CameraApi } from '../camera/useCamera.ts'

interface Props {
  camera: CameraApi
  /** When set, only this photo index is being re-shot. */
  retakeIndex: number | null
}

/** Capture step: live preview, countdown/flash overlays, sequence controls, upload fallback. */
export function CaptureStep({ camera, retakeIndex }: Props) {
  const settings = useBoothStore((state) => state.settings)
  const design = useBoothStore((state) => state.design)
  const layout = useBoothStore((state) => state.layout)
  const setSetting = useBoothStore((state) => state.setSetting)
  const setPhotos = useBoothStore((state) => state.setPhotos)
  const retakeSlot = useBoothStore((state) => state.retakeSlot)
  const setBoothStep = useBoothStore((state) => state.setBoothStep)
  const { stop } = camera

  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const collected = useRef<(CapturedPhoto | undefined)[]>([])
  const photoCount = photoSlotCount(design)
  const limit = Math.min(MAX_UPLOAD_FILES, photoCount)

  const finish = useCallback(() => {
    stop()
    setBoothStep('review')
  }, [stop, setBoothStep])

  const onPhoto = useCallback(
    (photo: CapturedPhoto, index: number) => {
      if (retakeIndex !== null) {
        retakeSlot(retakeIndex, photo) // only this slot changes; siblings are preserved
        return
      }
      collected.current[index] = photo
      setPhotos(collected.current.filter((item): item is CapturedPhoto => item !== undefined))
    },
    [retakeIndex, retakeSlot, setPhotos],
  )

  const { state, begin } = useCaptureSequence({
    settings,
    photoCount,
    retakeIndex,
    videoEl: camera.videoEl,
    onPhoto,
    onComplete: finish,
    onError: setNotice,
  })

  const handleBegin = useCallback(() => {
    if (state.phase === 'idle' && retakeIndex === null) {
      collected.current = []
      setPhotos([])
      setNotice(null)
    }
    begin()
  }, [state.phase, retakeIndex, setPhotos, begin])

  const handleFiles = useCallback(
    async (files: File[]) => {
      setBusy(true)
      setNotice(null)
      try {
        const next = await photosFromFiles(files, retakeIndex === null ? limit : 1)
        if (next.length === 0) {
          setNotice('Those files could not be read as images. Try a JPG, PNG, or WebP file.')
          return
        }
        if (retakeIndex !== null) {
          retakeSlot(retakeIndex, next[0])
          finish()
          return
        }
        // Full-set upload: keep the template's slots; missing shots stay as placeholders.
        setPhotos(next)
        finish()
      } finally {
        setBusy(false)
      }
    },
    [retakeIndex, limit, retakeSlot, setPhotos, finish],
  )

  const cancel = (): void => setBoothStep('review')
  const uploadMax = retakeIndex === null ? limit : 1
  const running =
    state.phase === 'countdown' || state.phase === 'interval' || state.phase === 'flash'
  const previewAspect = photoSlotAspect(design, layout, state.index)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl lg:text-2xl font-semibold">
          {retakeIndex === null ? 'Capture' : `Retake photo ${retakeIndex + 1}`}
        </h2>
        {retakeIndex !== null && (
          <button
            type="button"
            onClick={cancel}
            className="rounded-sm text-sm font-medium text-gray-700 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
          >
            Cancel retake
          </button>
        )}
      </div>

      {camera.status === 'ready' ? (
        <div className="space-y-3">
          <div
            className="relative mx-auto max-h-[70vh] overflow-hidden rounded-xl bg-black"
            style={{
              aspectRatio: previewAspect,
              maxWidth: `calc(70vh * ${previewAspect})`,
            }}
          >
            <video
              ref={camera.attachVideo}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ transform: settings.mirrorPreview ? 'scaleX(-1)' : undefined }}
              autoPlay
              muted
              playsInline
              aria-label="Live camera preview"
            />
            {state.phase === 'countdown' && state.remaining > 0 && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid place-items-center"
              >
                <span className="text-8xl font-bold text-white drop-shadow-lg motion-safe:animate-pulse">
                  {state.remaining}
                </span>
              </div>
            )}
            {state.phase === 'flash' && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-white" />
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm lg:text-base">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={settings.mirrorPreview}
                onChange={(event) => setSetting('mirrorPreview', event.target.checked)}
                className="h-5 w-5 accent-gray-900"
              />
              Mirror preview
            </label>

            {camera.devices.length > 1 && (
              <span className="flex items-center gap-2">
                <label htmlFor="capture-device" className="text-gray-700">
                  Camera
                </label>
                <select
                  id="capture-device"
                  value={camera.deviceId ?? ''}
                  onChange={(event) => void camera.switchDevice(event.target.value)}
                  className="min-h-11 rounded-lg border border-gray-300 bg-white px-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900"
                >
                  {camera.devices.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.label}
                    </option>
                  ))}
                </select>
              </span>
            )}
          </div>

          {state.phase !== 'idle' && (
            <p aria-live="polite" className="text-sm font-medium text-gray-900">
              {shotLabel(state)}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {(state.phase === 'idle' || state.phase === 'awaiting') && (
              <button type="button" className={primaryButton} onClick={handleBegin} disabled={busy}>
                {state.phase === 'awaiting'
                  ? 'Take next photo'
                  : retakeIndex === null
                    ? 'Start shooting'
                    : 'Retake photo'}
              </button>
            )}
            {running && (
              <p className="text-sm text-gray-600" role="status">
                {state.phase === 'flash'
                  ? 'Got it!'
                  : state.phase === 'interval'
                    ? 'Get ready for the next one…'
                    : 'Hold still…'}
              </p>
            )}
            <UploadFallback label="Use photos instead" onFiles={handleFiles} max={uploadMax} />
          </div>

          {busy && (
            <p role="status" className="text-sm text-gray-600">
              Processing photos…
            </p>
          )}
          {notice && (
            <p role="alert" className="text-sm text-red-700">
              {notice}
            </p>
          )}
        </div>
      ) : (
        <CameraSetup camera={camera} onFiles={handleFiles} maxFiles={uploadMax} busy={busy} />
      )}
      {retakeIndex === null && (
        <details open>
          <summary className="cursor-pointer text-base lg:text-lg font-semibold text-gray-900">
            Photo settings
          </summary>
          <fieldset disabled={state.phase !== 'idle'} className="mt-3 min-w-0">
            <SettingsPanel />
          </fieldset>
        </details>
      )}
      {camera.status === 'ready' && (
        <p className="text-sm text-gray-600">{BRAND.privacyNote}</p>
      )}
      {camera.status !== 'ready' && notice && (
        <p role="alert" className="text-sm text-red-700">
          {notice}
        </p>
      )}
    </div>
  )
}
