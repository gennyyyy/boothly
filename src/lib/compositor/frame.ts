import { roundRectPath } from './shapes.ts'
import type { FrameDesign, StripDesign } from '../../types/design.ts'

/** Draws the strip frame inset from the canvas edge. Width = band thickness. */
export function drawFrame(ctx: CanvasRenderingContext2D, design: StripDesign): void {
  const { frame, canvasWidth: width, canvasHeight: height } = design
  if (frame.style === 'none' || frame.width <= 0) return
  const thickness = Math.max(0.5, frame.width)

  switch (frame.style) {
    case 'solid':
    case 'dashed': {
      const inset = thickness / 2
      ctx.save()
      ctx.strokeStyle = frame.color
      ctx.lineWidth = thickness
      ctx.lineJoin = 'round'
      if (frame.style === 'dashed') ctx.setLineDash([thickness * 2.5, thickness * 1.5])
      roundRectPath(ctx, inset, inset, width - thickness, height - thickness, frame.cornerRadius)
      ctx.stroke()
      ctx.restore()
      return
    }
    case 'double': {
      const lineWidth = Math.max(1, thickness / 3)
      ctx.save()
      ctx.strokeStyle = frame.color
      ctx.lineWidth = lineWidth
      roundRectPath(ctx, lineWidth / 2, lineWidth / 2, width - lineWidth, height - lineWidth, frame.cornerRadius)
      ctx.stroke()
      const innerInset = thickness - lineWidth / 2
      roundRectPath(
        ctx,
        innerInset,
        innerInset,
        Math.max(0, width - innerInset * 2),
        Math.max(0, height - innerInset * 2),
        Math.max(0, frame.cornerRadius - thickness / 2),
      )
      ctx.stroke()
      ctx.restore()
      return
    }
    case 'film':
      drawFilmFrame(ctx, frame, width, height)
  }
}

/**
 * Sprocket-hole band along the two *long* edges (left/right on portrait strips,
 * top/bottom on landscape ones). Holes are rounded rects on a regular pitch; the hole
 * color flips for light bands so the perforation stays visible.
 */
function drawFilmFrame(
  ctx: CanvasRenderingContext2D,
  frame: FrameDesign,
  width: number,
  height: number,
): void {
  const band = Math.max(2, frame.width)
  const longEdgesHorizontal = width > height
  ctx.save()
  ctx.fillStyle = frame.color
  if (longEdgesHorizontal) {
    ctx.fillRect(0, 0, width, band)
    ctx.fillRect(0, height - band, width, band)
  } else {
    ctx.fillRect(0, 0, band, height)
    ctx.fillRect(width - band, 0, band, height)
  }

  ctx.fillStyle = isDarkColor(frame.color) ? '#f9fafb' : '#111827'
  const holeAcross = band * 0.42
  const holeAlong = band * 0.62
  const pitch = band * 1.5
  const offsetAcross = (band - holeAcross) / 2
  const radius = Math.max(1, holeAlong * 0.18)

  if (longEdgesHorizontal) {
    for (let x = pitch / 2; x < width; x += pitch) {
      roundRectPath(ctx, x - holeAlong / 2, offsetAcross, holeAlong, holeAcross, radius)
      ctx.fill()
      roundRectPath(ctx, x - holeAlong / 2, height - band + offsetAcross, holeAlong, holeAcross, radius)
      ctx.fill()
    }
  } else {
    for (let y = pitch / 2; y < height; y += pitch) {
      roundRectPath(ctx, offsetAcross, y - holeAlong / 2, holeAcross, holeAlong, radius)
      ctx.fill()
      roundRectPath(ctx, width - band + offsetAcross, y - holeAlong / 2, holeAcross, holeAlong, radius)
      ctx.fill()
    }
  }
  ctx.restore()
}

/** True for hex colors below mid luminance; unknown color formats assume a dark band. */
function isDarkColor(color: string): boolean {
  const match = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(color.trim())
  if (!match) return true
  const hex = match[1].length === 3 ? match[1].replace(/./g, (char) => char + char) : match[1]
  const r = Number.parseInt(hex.slice(0, 2), 16)
  const g = Number.parseInt(hex.slice(2, 4), 16)
  const b = Number.parseInt(hex.slice(4, 6), 16)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128
}
