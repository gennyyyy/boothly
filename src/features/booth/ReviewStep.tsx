import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { render } from '../../lib/compositor.ts'
import { photoSlotCount } from '../../lib/layouts.ts'
import { preloadDesignImages } from '../../lib/imageCache.ts'
import { useBoothStore } from '../../store/boothStore.ts'
import type { CapturedPhoto, FilterId } from '../../types/design.ts'
import { MAX_UPLOAD_FILES, photosFromFiles, reapplyFilter } from '../camera/captureFrame.ts'
import { FilterPicker } from '../camera/FilterPicker.tsx'
import { primaryButton, secondaryButton } from '../camera/styles.ts'
import { UploadFallback } from '../camera/UploadFallback.tsx'

interface Props {
  onRetake: (index: number) => void
  onRetakeAll: () => void
}

function PhotoThumb({
  photo,
  index,
  onRetake,
}: {
  photo: CapturedPhoto
  index: number
  onRetake: (index: number) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const scale = Math.max(canvas.width / photo.width, canvas.height / photo.height)
    const width = photo.width * scale
    const height = photo.height * scale
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(
      photo.bitmap,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height,
    )
  }, [photo])

  return (
    <button
      type="button"
      onClick={() => onRetake(index)}
      aria-label={`Retake photo ${index + 1}`}
      className="relative block w-full rounded"
    >
      <canvas
        ref={canvasRef}
        width={160}
        height={160}
        aria-hidden="true"
        className="h-auto w-full rounded bg-gray-100"
      />
      <span
        aria-hidden="true"
        className="absolute right-1 bottom-1 rounded bg-black/60 px-1 text-[11px] text-white"
      >
        Retake
      </span>
    </button>
  )
}

/** Review step: composited strip preview, per-photo retake, retake all, continue, upload. */
export function ReviewStep({ onRetake, onRetakeAll }: Props) {
  const photos = useBoothStore((state) => state.photos)
  const design = useBoothStore((state) => state.design)
  const layout = useBoothStore((state) => state.layout)
  const settings = useBoothStore((state) => state.settings)
  const setPhotos = useBoothStore((state) => state.setPhotos)

  const previewRef = useRef<HTMLDivElement | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [filterFailure, setFilterFailure] = useState<{ filter: FilterId; message: string } | null>(
    null,
  )
  const limit = Math.min(MAX_UPLOAD_FILES, photoSlotCount(design))
  const filterMismatch = photos.some((photo) => photo.filter !== settings.filter)
  const filterError = filterFailure?.filter === settings.filter ? filterFailure.message : null

  // Bake the chosen filter into every mismatched photo, always from its raw `original`,
  // so switching filters never stacks. A `cancelled` guard drops results from a filter
  // the user has already moved on from.
  useEffect(() => {
    if (!filterMismatch || photos.length === 0) return
    let cancelled = false

    void (async () => {
      try {
        const next = await Promise.all(
          photos.map((photo) =>
            photo.filter === settings.filter ? photo : reapplyFilter(photo, settings.filter),
          ),
        )
        if (cancelled) return
        setFilterFailure(null)
        setPhotos(next)
      } catch {
        // Keep the current bitmaps; a failed bake must never blank the review.
        if (!cancelled) {
          setFilterFailure({
            filter: settings.filter,
            message: 'The filter could not be applied. Your photos are unchanged.',
          })
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [filterMismatch, photos, settings.filter, setPhotos])

  // The compositor draws from preloaded fonts/images only, so paint after both resolve.
  useEffect(() => {
    const host = previewRef.current
    if (!host) return
    let cancelled = false

    const paint = async (): Promise<void> => {
      try {
        await document.fonts.ready
        await preloadDesignImages(design)
      } catch {
        // Fonts and design images are best effort; the strip still renders without them.
      }
      if (cancelled || !previewRef.current) return
      try {
        const canvas = render(
          design,
          layout,
          photos.map((photo) => photo.bitmap),
        )
        canvas.setAttribute('role', 'img')
        canvas.setAttribute(
          'aria-label',
          `Strip preview with ${photos.length} photo${photos.length === 1 ? '' : 's'}`,
        )
        canvas.style.maxWidth = '100%'
        canvas.style.maxHeight = 'min(75vh, calc(100vh - 22rem))'
        canvas.style.width = 'auto'
        canvas.style.height = 'auto'
        canvas.style.margin = '0 auto'
        canvas.style.display = 'block'
        previewRef.current.replaceChildren(canvas)
      } catch {
        setNotice('The strip preview could not be drawn. Your photos are still here.')
      }
    }

    void paint()
    return () => {
      cancelled = true
    }
  }, [design, layout, photos])

  const handleFiles = useCallback(
    async (files: File[]) => {
      setBusy(true)
      setNotice(null)
      try {
        const next = await photosFromFiles(files, limit)
        if (next.length === 0) {
          setNotice('Those files could not be read as images. Try a JPG, PNG, or WebP file.')
          return
        }
        // Replacing the whole set keeps the template's slots; missing shots stay as placeholders.
        setPhotos(next)
      } finally {
        setBusy(false)
      }
    },
    [limit, setPhotos],
  )

  if (photos.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="sr-only">Review</h2>
        <p className="text-sm text-gray-600">No photos yet.</p>
        <button type="button" className={primaryButton} onClick={onRetakeAll}>
          Go to capture
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <h2 className="sr-only">Review</h2>

      <div className="grid gap-5 md:mx-auto md:max-w-6xl md:grid-cols-[minmax(0,26rem)_minmax(0,75vh)] md:items-start md:gap-8">
        <div
          ref={previewRef}
          className="mx-auto w-full max-w-[320px] md:col-start-2 md:row-start-1 md:max-w-none"
        />

        <div className="space-y-4 md:col-start-1 md:row-start-1">
          <section aria-labelledby="review-filter-heading">
            <h3 id="review-filter-heading" className="text-base font-semibold">
              Filter
            </h3>
            <div className="mt-2">
              <FilterPicker />
            </div>
          </section>

          <section aria-labelledby="review-photos-heading">
            <h3 id="review-photos-heading" className="text-base font-semibold">
              Photos
            </h3>
            <ul
              className="mt-2 grid max-w-[16rem] grid-rows-2 gap-2"
              style={{
                gridTemplateColumns: `repeat(${Math.ceil(photos.length / 2)}, minmax(0, 1fr))`,
              }}
            >
              {photos.map((photo, index) => (
                <li key={photo.id}>
                  <PhotoThumb photo={photo} index={index} onRetake={onRetake} />
                </li>
              ))}
            </ul>
          </section>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className={secondaryButton} onClick={onRetakeAll}>
              Retake all
            </button>
            <Link
              to="/result"
              className={`${primaryButton}${filterMismatch ? ' opacity-50' : ''}`}
              aria-disabled={filterMismatch || undefined}
              onClick={(event) => {
                // Leaving mid-bake drops the filtered result: /result would keep raw photos.
                if (filterMismatch) event.preventDefault()
              }}
            >
              Continue
            </Link>
          </div>

          <UploadFallback label="Upload photos instead" onFiles={handleFiles} max={limit} />

          {busy && (
            <p role="status" className="text-sm text-gray-600">
              Processing photos…
            </p>
          )}
          {filterMismatch && !filterError && (
            <p role="status" className="text-sm text-gray-600">
              Applying filter…
            </p>
          )}
          {filterError && (
            <p role="alert" className="text-sm text-red-700">
              {filterError}
            </p>
          )}
          {notice && (
            <p role="alert" className="text-sm text-red-700">
              {notice}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
