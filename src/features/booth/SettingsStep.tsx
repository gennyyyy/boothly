import { useCallback, useState } from 'react'
import { useBoothStore } from '../../store/boothStore.ts'
import { CameraSetup } from '../camera/CameraSetup.tsx'
import { MAX_UPLOAD_FILES, photosFromFiles } from '../camera/captureFrame.ts'
import { primaryButton } from '../camera/styles.ts'
import type { CameraApi } from '../camera/useCamera.ts'
import { SettingsPanel } from '../camera/SettingsPanel.tsx'
import { BoothTemplatePicker } from './BoothTemplatePicker.tsx'

/** Settings step: pre-permission screen + camera setup, photo settings, then capture. */
export function SettingsStep({ camera }: { camera: CameraApi }) {
  const settings = useBoothStore((state) => state.settings)
  const setPhotoCount = useBoothStore((state) => state.setPhotoCount)
  const setPhotos = useBoothStore((state) => state.setPhotos)
  const setBoothStep = useBoothStore((state) => state.setBoothStep)

  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const limit = Math.min(MAX_UPLOAD_FILES, settings.photoCount)

  const handleFiles = useCallback(
    async (files: File[]) => {
      setBusy(true)
      setNotice(null)
      try {
        const next = await photosFromFiles(files, settings.filter, limit)
        if (next.length === 0) {
          setNotice('Those files could not be read as images. Try a JPG, PNG, or WebP file.')
          return
        }
        // A full-set upload owns the strip: trim the slot count to what was actually read.
        setPhotoCount(next.length)
        setPhotos(next)
        setBoothStep('review')
      } finally {
        setBusy(false)
      }
    },
    [settings.filter, limit, setPhotoCount, setPhotos, setBoothStep],
  )

  return (
    <div className="space-y-5">
      <h2 className="text-xl font-semibold">Set up your booth</h2>

      <BoothTemplatePicker />

      <CameraSetup camera={camera} onFiles={handleFiles} maxFiles={limit} busy={busy} />
      {notice && (
        <p role="alert" className="text-sm text-red-700">
          {notice}
        </p>
      )}

      <SettingsPanel />

      <div>
        <button type="button" className={primaryButton} onClick={() => setBoothStep('capture')}>
          Continue to shooting
        </button>
      </div>
    </div>
  )
}
