import { coverSourceRect, gradientLine } from '../geometry.ts'
import { getCachedImage } from '../imageCache.ts'
import { heartPath, starPath } from './shapes.ts'
import type { BackgroundDesign, StripDesign } from '../../types/design.ts'

type GradientBackground = Extract<BackgroundDesign, { type: 'gradient' }>
type PatternBackground = Extract<BackgroundDesign, { type: 'pattern' }>

/** Draws the design background in design-space coordinates (ctx is already scaled). */
export function drawBackground(ctx: CanvasRenderingContext2D, design: StripDesign): void {
  const { canvasWidth: width, canvasHeight: height } = design
  const { background } = design

  switch (background.type) {
    case 'solid':
      ctx.fillStyle = background.color
      ctx.fillRect(0, 0, width, height)
      return
    case 'gradient':
      drawGradient(ctx, background, width, height)
      return
    case 'pattern':
      drawPattern(ctx, background, width, height)
      return
    case 'image':
      drawBackgroundImage(ctx, background.src, width, height)
  }
}

function drawGradient(
  ctx: CanvasRenderingContext2D,
  background: GradientBackground,
  width: number,
  height: number,
): void {
  const stops = [...background.stops].sort((a, b) => a.offset - b.offset)
  if (stops.length === 0) {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, width, height)
    return
  }
  const { start, end } = gradientLine(width, height, background.angle)
  const gradient = ctx.createLinearGradient(start.x, start.y, end.x, end.y)
  for (const stop of stops) {
    gradient.addColorStop(Math.min(1, Math.max(0, stop.offset)), stop.color)
  }
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
}

function drawBackgroundImage(
  ctx: CanvasRenderingContext2D,
  src: string,
  width: number,
  height: number,
): void {
  const image = getCachedImage(src)
  if (!image) return // preload pending or failed: draw nothing, never throw
  const { sx, sy, sw, sh } = coverSourceRect(image.naturalWidth, image.naturalHeight, width, height)
  ctx.drawImage(image, sx, sy, sw, sh, 0, 0, width, height)
}

/**
 * Tiles a motif across the canvas in design space, so the same tile grid scales with
 * the render scale (ADR-0002). `size` is the tile pitch; hearts/stars are vector paths
 * rather than emoji glyphs so they stay crisp at export resolution.
 */
function drawPattern(
  ctx: CanvasRenderingContext2D,
  background: PatternBackground,
  width: number,
  height: number,
): void {
  ctx.fillStyle = background.bg
  ctx.fillRect(0, 0, width, height)

  // ponytail: tile pitch floor keeps pathological templates (size 1) from freezing the
  // renderer; raise the floor if a legitimate design needs denser motifs.
  const size = Math.max(6, Number.isFinite(background.size) ? background.size : 24)
  ctx.save()
  ctx.fillStyle = background.fg

  switch (background.pattern) {
    case 'dots': {
      const radius = size * 0.18
      for (let y = size / 2; y < height; y += size) {
        for (let x = size / 2; x < width; x += size) {
          ctx.beginPath()
          ctx.arc(x, y, radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      break
    }
    case 'stripes': {
      for (let x = 0; x < width; x += size * 2) {
        ctx.fillRect(x, 0, size, height)
      }
      break
    }
    case 'checkers': {
      const cell = size / 2
      for (let row = 0; row * cell < height; row += 1) {
        for (let column = 0; column * cell < width; column += 1) {
          if ((row + column) % 2 === 0) ctx.fillRect(column * cell, row * cell, cell, cell)
        }
      }
      break
    }
    case 'hearts':
    case 'stars': {
      const inset = size * 0.2
      const glyph = size - inset * 2
      for (let y = 0; y < height; y += size) {
        for (let x = 0; x < width; x += size) {
          if (background.pattern === 'hearts') heartPath(ctx, x + inset, y + inset, glyph, glyph)
          else starPath(ctx, x + inset, y + inset, glyph, glyph)
          ctx.fill()
        }
      }
      break
    }
  }

  ctx.restore()
}
