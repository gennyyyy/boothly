/**
 * File → dataURL for designer image uploads (background, image element, custom sticker).
 * Rejects non-images, never throws on a bad file beyond a readable error, and downscales
 * to 1600 px on the long edge so a design stays inside the localStorage budget.
 */

export interface UploadedImage {
  src: string
  width: number
  height: number
}

export const MAX_UPLOAD_EDGE = 1600

const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () =>
      typeof reader.result === 'string'
        ? resolve(reader.result)
        : reject(new Error('Could not read that image.'))
    reader.onerror = () => reject(new Error('Could not read that image.'))
    reader.readAsDataURL(file)
  })

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('That file is not a readable image.'))
    image.src = src
  })

export async function readImageFile(file: File): Promise<UploadedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Choose an image file (PNG, JPEG, WebP…).')
  }

  const src = await readAsDataUrl(file)
  const image = await loadImage(src)
  const width = image.naturalWidth
  const height = image.naturalHeight
  if (width <= 0 || height <= 0) throw new Error('That image has no size.')

  const scale = Math.min(1, MAX_UPLOAD_EDGE / Math.max(width, height))
  if (scale >= 1) return { src, width, height }

  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(width * scale))
  canvas.height = Math.max(1, Math.round(height * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable.')
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  // ponytail: JPEG for opaque photos keeps the dataURL small; PNG where alpha matters.
  const keepsAlpha = /^image\/(png|webp|gif|svg\+xml)$/.test(file.type)
  return {
    src: canvas.toDataURL(keepsAlpha ? 'image/png' : 'image/jpeg', 0.85),
    width: canvas.width,
    height: canvas.height,
  }
}
