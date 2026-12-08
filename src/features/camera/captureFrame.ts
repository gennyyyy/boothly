import { applyFilter } from '../../lib/filters.ts'
import { newId } from '../../lib/id.ts'
import type { CapturedPhoto, FilterId } from '../../types/design.ts'

/** Long edge cap for every photo (camera and upload), in px. */
export const MAX_PHOTO_EDGE = 1600
/** Hard cap on files per upload, independent of the design's photo-slot count. */
export const MAX_UPLOAD_FILES = 8

interface DrawOptions {
  /** Bake the preview flip into the pixels (camera capture only). */
  mirror?: boolean
}

/**
 * Draws one source frame into a new canvas, downscaled so the long edge is at most
 * `MAX_PHOTO_EDGE`, optionally mirrored. The result is raw: the chosen filter is baked
 * later, on Review, by `reapplyFilter`.
 */
export function drawScaledFrame(
  source: CanvasImageSource,
  sourceWidth: number,
  sourceHeight: number,
  { mirror = false }: DrawOptions,
): HTMLCanvasElement {
  const widest = Math.max(1, sourceWidth, sourceHeight)
  const scale = Math.min(1, MAX_PHOTO_EDGE / widest)
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(sourceWidth * scale))
  canvas.height = Math.max(1, Math.round(sourceHeight * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2d canvas context unavailable')

  ctx.imageSmoothingQuality = 'high'
  if (mirror) {
    ctx.translate(canvas.width, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  return canvas
}

const toCapturedPhoto = async (canvas: HTMLCanvasElement): Promise<CapturedPhoto> => {
  const bitmap = await createImageBitmap(canvas)
  return {
    id: newId(),
    bitmap,
    original: bitmap, // identical until a filter is baked in
    width: canvas.width,
    height: canvas.height,
    filter: 'none',
  }
}

/**
 * Grabs the current video frame. Mirrors when the live preview is mirrored, so the
 * strip keeps the WYSIWYG booth behaviour. Returns null while the element has no
 * decoded frame yet.
 */
export async function captureFrame(
  video: HTMLVideoElement | null,
  options: DrawOptions,
): Promise<CapturedPhoto | null> {
  if (!video || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return null
  const canvas = drawScaledFrame(video, video.videoWidth, video.videoHeight, options)
  return toCapturedPhoto(canvas)
}

/**
 * Upload fallback: reads images in selection order and downscales them into the same
 * raw `CapturedPhoto` shape as camera shots. Mirrors are not applied — a file has no
 * live preview to match. Unreadable files are skipped, never thrown.
 */
export async function photosFromFiles(
  files: readonly File[],
  limit: number,
): Promise<CapturedPhoto[]> {
  const photos: CapturedPhoto[] = []
  for (const file of files) {
    if (photos.length >= limit) break
    if (!file.type.startsWith('image/')) continue
    let source: ImageBitmap | null = null
    try {
      source = await createImageBitmap(file)
      const canvas = drawScaledFrame(source, source.width, source.height, {})
      photos.push(await toCapturedPhoto(canvas))
    } catch {
      // Unreadable or undecodable file: skip it, keep the rest of the selection.
    } finally {
      source?.close()
    }
  }
  return photos
}

/**
 * Bakes `filter` into `photo.bitmap`, always from the raw `photo.original`, so switching
 * filters never stacks. Returns the photo untouched when the filter is already baked.
 */
export async function reapplyFilter(photo: CapturedPhoto, filter: FilterId): Promise<CapturedPhoto> {
  if (photo.filter === filter) return photo
  const canvas = document.createElement('canvas')
  canvas.width = photo.width
  canvas.height = photo.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2d canvas context unavailable')
  ctx.drawImage(photo.original, 0, 0)
  // Reuse applyFilter so Safari's per-pixel fallback still applies.
  applyFilter(ctx, filter)
  return { ...photo, bitmap: await createImageBitmap(canvas), filter }
}
