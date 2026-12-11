/**
 * Live template thumbnail: the compositor rendered at the size the canvas is displayed at
 * (× DPR, capped at 2) so cards stay crisp at any box size. Renders one animation frame
 * later and caches the canvas per design + render size, so a remount (duplicate, tab
 * switch) never re-renders the same template at the same size.
 *
 * The render size is measured from the canvas's parent, so callers must give that parent a
 * definite height; otherwise `THUMBNAIL_SCALE` is the fallback. ponytail: if that coupling
 * ever breaks, pass an explicit size prop instead of guessing.
 *
 * Passing session `photos` composites them into the slots and skips the cache: the photos
 * differ per session, so a cached generic thumbnail would be wrong.
 */

import { useEffect, useRef } from 'react'
import { render } from '../../lib/compositor.ts'
import { fitDesign } from '../../lib/fit.ts'
import { preloadDesignImages } from '../../lib/imageCache.ts'
import type { LayoutConfig, StripDesign } from '../../types/design.ts'

/** Fallback for parents with no measurable height (e.g. a hidden dialog panel). */
const THUMBNAIL_SCALE = 0.12
const MAX_PIXEL_RATIO = 2

const cache = new WeakMap<
  StripDesign,
  { layout: LayoutConfig; key: number; canvas: HTMLCanvasElement }
>()

/** Canvas-only fonts are not loaded by the document; request the faces the design uses. */
async function ensureDesignFonts(design: StripDesign): Promise<void> {
  const faces = new Set<string>()
  for (const element of design.elements) {
    if (element.type === 'text') {
      faces.add(`${element.props.weight} 16px "${element.props.font}"`)
    }
  }
  await Promise.all(
    [...faces].map((face) => document.fonts.load(face).catch(() => undefined)),
  )
}

export function TemplateThumbnail({
  design,
  layout,
  photos,
}: {
  design: StripDesign
  layout: LayoutConfig
  /** Session photos to composite into the slots; omit for a generic, cached thumbnail. */
  photos?: readonly (ImageBitmap | null)[]
}) {
  const hostRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    const session = photos && photos.length > 0 ? photos : null

    const frame = requestAnimationFrame(() => {
      const paint = async (): Promise<void> => {
        // Match the box the canvas is displayed in. `render` composes `fitDesign`, so the
        // fitted height (not the stored canvas height) is the scale denominator. Use the
        // layout height: the hero parent is rotated, which inflates its bounding rect.
        const cssHeight = host.parentElement?.clientHeight ?? 0
        const pixelRatio =
          typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
        const scale =
          cssHeight > 0
            ? (cssHeight * pixelRatio) / fitDesign(design, layout).canvasHeight
            : THUMBNAIL_SCALE * pixelRatio
        const key = Math.round(scale * 1000)

        const hit = session ? undefined : cache.get(design)
        let source = hit && hit.layout === layout && hit.key === key ? hit.canvas : undefined

        if (!source) {
          try {
            await Promise.all([ensureDesignFonts(design), preloadDesignImages(design)])
          } catch {
            // Fonts and images are best effort; the thumbnail still draws.
          }
          if (cancelled) return
          source = render(design, layout, session ? [...session] : [], { scale })
          if (!session) cache.set(design, { layout, key, canvas: source })
        }

        host.width = source.width
        host.height = source.height
        host.getContext('2d')?.drawImage(source, 0, 0)
      }
      void paint().catch(() => {
        // A blank card is fine; the template itself still works.
      })
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [design, layout, photos])

  return (
    <canvas
      ref={hostRef}
      aria-hidden="true"
      className="block h-auto w-auto max-h-full max-w-full rounded-sm ring-1 ring-gray-200"
    />
  )
}
