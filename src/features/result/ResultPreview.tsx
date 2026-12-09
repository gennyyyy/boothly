/**
 * Live result preview: the compositor at 1x, redrawn one animation frame after any
 * design/layout/photo change. Fonts and design images are awaited first so the preview
 * matches the export (ADR-0002); sizing is pure CSS, the canvas keeps design geometry.
 */
import { useEffect, useRef, useState } from 'react'
import { render } from '../../lib/compositor.ts'
import { preloadDesignImages } from '../../lib/imageCache.ts'
import { useBoothStore } from '../../store/boothStore.ts'
import { hintClass } from '../designer/ui.ts'

export function ResultPreview() {
  const design = useBoothStore((state) => state.design)
  const layout = useBoothStore((state) => state.layout)
  const photos = useBoothStore((state) => state.photos)
  const hostRef = useRef<HTMLDivElement | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false

    const frame = requestAnimationFrame(() => {
      const paint = async (): Promise<void> => {
        try {
          await Promise.all([
            document.fonts ? document.fonts.ready : Promise.resolve(),
            preloadDesignImages(design),
          ])
        } catch {
          // Fonts and design images are best effort; the strip renders without them.
        }
        if (cancelled || !hostRef.current) return

        const canvas = render(
          design,
          layout,
          photos.map((photo) => photo.bitmap),
          { scale: 1 },
        )
        canvas.setAttribute('role', 'img')
        canvas.setAttribute(
          'aria-label',
          `Strip preview with ${photos.length} photo${photos.length === 1 ? '' : 's'}`,
        )
        canvas.className = 'block h-auto max-h-[60vh] xl:max-h-[72vh] w-auto max-w-full rounded-sm shadow-sm'
        hostRef.current.replaceChildren(canvas)
        setError(null)
      }

      void paint().catch(() => {
        if (!cancelled) setError('The preview could not be drawn. Your photos are still here.')
      })
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [design, layout, photos])

  return (
    <section aria-labelledby="result-preview-heading" className="space-y-2">
      <h2 id="result-preview-heading" className="text-base font-semibold text-gray-900">
        Preview
      </h2>
      <div className="flex min-h-[18rem] xl:min-h-[24rem] items-center justify-center rounded-xl border border-gray-200 bg-gray-100 p-2">
        <div ref={hostRef} className="flex items-center justify-center" />
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <p className={hintClass}>
        The download matches this preview — same renderer, higher resolution.
      </p>
    </section>
  )
}
