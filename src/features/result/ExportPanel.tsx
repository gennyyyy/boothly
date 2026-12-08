/**
 * Download controls: PNG/JPEG at 1×/2×/3×, plus the print-ready 4×6 sheet.
 * The filename is shown so the downloaded file is never a surprise.
 */
import { useState } from 'react'
import { exportFilename, exportPrintSheet, exportStrip } from '../../lib/export.ts'
import { useBoothStore } from '../../store/boothStore.ts'
import { RangeField, SelectField } from '../designer/fields.tsx'
import { hintClass } from '../designer/ui.ts'
import { card, primaryButton, secondaryButton } from '../camera/styles.ts'

const FORMAT_OPTIONS = [
  { value: 'png', label: 'PNG (lossless)' },
  { value: 'jpeg', label: 'JPEG (smaller file)' },
] as const

const SCALE_OPTIONS = [
  { value: '1', label: '1×' },
  { value: '2', label: '2× (default)' },
  { value: '3', label: '3×' },
] as const

type Busy = 'download' | 'print' | 'print2' | null

export function ExportPanel() {
  const design = useBoothStore((state) => state.design)
  const layout = useBoothStore((state) => state.layout)
  const photos = useBoothStore((state) => state.photos)

  const [format, setFormat] = useState<'png' | 'jpeg'>('png')
  const [quality, setQuality] = useState(0.92)
  const [scale, setScale] = useState(2)
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState<string | null>(null)

  const bitmaps = (): (ImageBitmap | null)[] => photos.map((photo) => photo.bitmap)

  const run = async (kind: Exclude<Busy, null>, task: () => Promise<void>): Promise<void> => {
    setBusy(kind)
    setError(null)
    try {
      await task()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The export failed. Try again.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className={`${card} space-y-4`} aria-labelledby="result-export-heading">
      <h2 id="result-export-heading" className="text-base font-semibold text-gray-900">
        Download
      </h2>

      <SelectField
        label="Format"
        value={format}
        options={FORMAT_OPTIONS}
        onChange={(value) => setFormat(value === 'jpeg' ? 'jpeg' : 'png')}
      />
      {format === 'jpeg' && (
        <RangeField
          label="Quality"
          value={quality}
          min={0.1}
          max={1}
          step={0.01}
          format={(value) => `${Math.round(value * 100)}%`}
          onChange={setQuality}
        />
      )}
      <SelectField
        label="Size"
        value={String(scale)}
        options={SCALE_OPTIONS}
        onChange={(value) => setScale(Number(value))}
      />
      <p className={hintClass}>File name: {exportFilename(format)}</p>

      <div className="flex flex-col gap-2">
        <button
          type="button"
          className={primaryButton}
          disabled={busy !== null}
          onClick={() =>
            void run('download', () =>
              exportStrip(design, layout, bitmaps(), { format, quality, scale }),
            )
          }
        >
          {busy === 'download' ? 'Preparing…' : `Download ${format === 'jpeg' ? 'JPEG' : 'PNG'}`}
        </button>
        <button
          type="button"
          className={secondaryButton}
          disabled={busy !== null}
          onClick={() => void run('print', () => exportPrintSheet(design, layout, bitmaps()))}
        >
          {busy === 'print' ? 'Preparing…' : 'Download print sheet (4×6)'}
        </button>
        <button
          type="button"
          className={secondaryButton}
          disabled={busy !== null}
          onClick={() =>
            void run('print2', () => exportPrintSheet(design, layout, bitmaps(), 'dye-sub'))
          }
        >
          {busy === 'print2' ? 'Preparing…' : 'Download 2-up cut sheet'}
        </button>
      </div>

      <p className={hintClass}>
        The 4×6 print sheet keeps a home-printer margin; strip-shaped designs print two copies
        side by side. The 2-up cut sheet is borderless with no gap, sized for dye-sub printers.
      </p>

      {busy && (
        <p role="status" className="text-sm text-gray-600">
          Rendering at {scale}×…
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  )
}
