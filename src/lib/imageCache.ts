import type { StripDesign } from '../types/design.ts'

/**
 * Session image cache for every non-photo image a design needs (background, image
 * elements, custom stickers). `render()` draws from this cache only: call
 * `await preloadDesignImages(design)` before rendering, and images that failed to
 * load simply draw nothing.
 */
const cache = new Map<string, HTMLImageElement>()

export function getCachedImage(src: string): HTMLImageElement | undefined {
  const image = cache.get(src)
  return image && image.complete && image.naturalWidth > 0 ? image : undefined
}

function loadImage(src: string): Promise<void> {
  if (cache.has(src)) return Promise.resolve()
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => {
      cache.set(src, image)
      resolve()
    }
    image.onerror = () => resolve() // missing image = nothing drawn, never a rejection
    image.src = src
  })
}

/** Collects and loads every image source referenced by the design. Never rejects. */
export function preloadDesignImages(design: StripDesign): Promise<void> {
  const sources = new Set<string>()
  if (design.background.type === 'image' && design.background.src) {
    sources.add(design.background.src)
  }
  for (const element of design.elements) {
    if (element.type === 'image' && element.props.src) sources.add(element.props.src)
    else if (element.type === 'sticker' && element.props.src) sources.add(element.props.src)
  }
  return Promise.all([...sources].map(loadImage)).then(() => undefined)
}
