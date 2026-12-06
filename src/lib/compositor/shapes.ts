/** Canvas path builders shared by the frame, background patterns, and shape elements. */

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(Math.max(0, radius), Math.abs(width) / 2, Math.abs(height) / 2)
  ctx.beginPath()
  if (width <= 0 || height <= 0) return
  ctx.roundRect(x, y, width, height, r)
}

/** Five-point star inscribed in the box, point up. */
export function starPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  const cx = x + width / 2
  const cy = y + height / 2
  const outer = Math.min(width, height) / 2
  const inner = outer * 0.42
  ctx.beginPath()
  for (let i = 0; i < 10; i += 1) {
    const radius = i % 2 === 0 ? outer : inner
    const angle = -Math.PI / 2 + (i * Math.PI) / 5
    const px = cx + Math.cos(angle) * radius
    const py = cy + Math.sin(angle) * radius
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
}

/** Heart inscribed in the box, tip at the bottom center. */
export function heartPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  const cx = x + width / 2
  const tipY = y + height
  ctx.beginPath()
  ctx.moveTo(cx, tipY)
  ctx.bezierCurveTo(x + width * 0.05, y + height * 0.6, x, y + height * 0.15, x + width * 0.25, y + height * 0.08)
  ctx.bezierCurveTo(x + width * 0.45, y + height * 0.02, cx, y + height * 0.15, cx, y + height * 0.32)
  ctx.bezierCurveTo(cx, y + height * 0.15, x + width * 0.55, y + height * 0.02, x + width * 0.75, y + height * 0.08)
  ctx.bezierCurveTo(x + width, y + height * 0.15, x + width * 0.95, y + height * 0.6, cx, tipY)
  ctx.closePath()
}
