import { resolveBrandTokens } from '../../config/brand.ts'
import { containRect, coverSourceRect, splitTextLines } from '../geometry.ts'
import { getCachedImage } from '../imageCache.ts'
import { heartPath, roundRectPath, starPath } from './shapes.ts'
import type {
  DesignElement,
  ImageProps,
  LayoutConfig,
  PhotoSlotProps,
  ShapeProps,
  StickerProps,
  TextProps,
} from '../../types/design.ts'

/**
 * Draws one element rotated about its center. Inside, every helper works in
 * element-local coordinates (0,0 → top-left), which is why all coordinates here are
 * relative to the element box rather than the canvas.
 */
export function drawElement(
  ctx: CanvasRenderingContext2D,
  element: DesignElement,
  layout: LayoutConfig,
  photo: ImageBitmap | null,
): void {
  ctx.save()
  ctx.translate(element.x + element.width / 2, element.y + element.height / 2)
  if (element.rotation !== 0) ctx.rotate((element.rotation * Math.PI) / 180)
  ctx.translate(-element.width / 2, -element.height / 2)

  switch (element.type) {
    case 'photoSlot':
      drawPhotoSlot(ctx, element.width, element.height, element.props, layout, photo)
      break
    case 'text':
      drawText(ctx, element.width, element.height, element.props)
      break
    case 'sticker':
      drawSticker(ctx, element.width, element.height, element.props)
      break
    case 'shape':
      drawShape(ctx, element.width, element.height, element.props)
      break
    case 'image':
      drawImageElement(ctx, element.width, element.height, element.props)
      break
  }

  ctx.restore()
}

function drawPhotoSlot(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  props: PhotoSlotProps,
  layout: LayoutConfig,
  photo: ImageBitmap | null,
): void {
  const radius = Math.min(Math.max(0, layout.slotCornerRadius), width / 2, height / 2)

  ctx.save()
  roundRectPath(ctx, 0, 0, width, height, radius)
  ctx.clip()
  if (photo) {
    const { sx, sy, sw, sh } = coverSourceRect(
      photo.width,
      photo.height,
      width,
      height,
      props.zoom,
      props.offsetX,
      props.offsetY,
    )
    if (sw > 0 && sh > 0) ctx.drawImage(photo, sx, sy, sw, sh, 0, 0, width, height)
  } else {
    ctx.fillStyle = '#e5e7eb'
    ctx.fillRect(0, 0, width, height)
  }
  ctx.restore()

  const border = layout.slotBorder
  if (border.style === 'none' || border.width <= 0) return
  ctx.save()
  ctx.strokeStyle = border.color
  ctx.lineWidth = border.width
  if (border.style === 'dashed') ctx.setLineDash([border.width * 3, border.width * 2])
  roundRectPath(
    ctx,
    border.width / 2,
    border.width / 2,
    Math.max(0, width - border.width),
    Math.max(0, height - border.width),
    Math.max(0, radius - border.width / 2),
  )
  ctx.stroke()
  ctx.restore()
}

function drawText(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  props: TextProps,
): void {
  const text = resolveBrandTokens(props.text)
  if (text.length === 0) return
  const lines = splitTextLines(text)

  ctx.font = `${props.weight} ${props.size}px "${props.font}", sans-serif`
  ctx.fillStyle = props.color
  ctx.textAlign = props.align
  ctx.textBaseline = 'middle'
  ctx.letterSpacing = `${props.letterSpacing}px`
  const x = props.align === 'left' ? 0 : props.align === 'right' ? width : width / 2

  // Line stack centered vertically in the element box; empty lines still take space.
  const lineHeight = props.size * 1.2
  const blockTop = (height - lines.length * lineHeight) / 2
  const outline = props.outline && props.outline.width > 0 ? props.outline : null

  if (props.shadow) {
    ctx.shadowBlur = props.shadow.blur
    ctx.shadowOffsetX = props.shadow.offsetX
    ctx.shadowOffsetY = props.shadow.offsetY
    ctx.shadowColor = props.shadow.color
  }
  if (outline) {
    ctx.lineWidth = outline.width
    ctx.strokeStyle = outline.color
    ctx.lineJoin = 'round'
  }

  for (let index = 0; index < lines.length; index += 1) {
    const y = blockTop + lineHeight * (index + 0.5)
    if (outline) ctx.strokeText(lines[index], x, y)
    ctx.fillText(lines[index], x, y)
  }
}

function drawSticker(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  props: StickerProps,
): void {
  if (props.src) {
    const image = getCachedImage(props.src)
    if (!image) return
    const rect = containRect(image.naturalWidth, image.naturalHeight, width, height)
    ctx.drawImage(image, rect.x, rect.y, rect.width, rect.height)
    return
  }

  const glyph = props.emoji?.trim()
  if (!glyph) return
  const size = Math.min(width, height) * 0.92
  ctx.font = `${size}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(glyph, width / 2, height / 2)
}

function drawShape(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  props: ShapeProps,
): void {
  if (props.shape === 'line') {
    ctx.beginPath()
    ctx.moveTo(0, height / 2)
    ctx.lineTo(width, height / 2)
    ctx.lineWidth = Math.max(1, props.strokeWidth)
    ctx.strokeStyle = props.stroke
    ctx.stroke()
    return
  }

  const inset = Math.max(0, props.strokeWidth) / 2
  const boxWidth = Math.max(0, width - inset * 2)
  const boxHeight = Math.max(0, height - inset * 2)

  switch (props.shape) {
    case 'rect':
      roundRectPath(ctx, inset, inset, boxWidth, boxHeight, props.cornerRadius)
      break
    case 'circle': {
      const radius = Math.min(boxWidth, boxHeight) / 2
      ctx.beginPath()
      ctx.ellipse(width / 2, height / 2, radius, radius, 0, 0, Math.PI * 2)
      break
    }
    case 'star':
      starPath(ctx, inset, inset, boxWidth, boxHeight)
      break
    case 'heart':
      heartPath(ctx, inset, inset, boxWidth, boxHeight)
      break
  }

  if (props.fill && props.fill !== 'none') {
    ctx.fillStyle = props.fill
    ctx.fill()
  }
  if (props.strokeWidth > 0 && props.stroke && props.stroke !== 'none') {
    ctx.lineWidth = props.strokeWidth
    ctx.strokeStyle = props.stroke
    ctx.stroke()
  }
}

function drawImageElement(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  props: ImageProps,
): void {
  const image = getCachedImage(props.src)
  if (!image) return
  const { sx, sy, sw, sh } = coverSourceRect(image.naturalWidth, image.naturalHeight, width, height)
  if (sw <= 0 || sh <= 0) return
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, height)
}
