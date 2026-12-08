/**
 * Live preview for the guided designer: always the compositor's output, so what the
 * wizard shows is exactly what the booth and the export will draw. Fonts and design
 * images are best effort; a failed draw surfaces one line instead of a blank card.
 * While the title or footer is editable, a transparent handle over it drags it live.
 */

import { useEffect, useRef, useState } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  RefObject,
} from 'react'
import { render } from '../../../lib/compositor.ts'
import { fitDesign } from '../../../lib/fit.ts'
import { FOOTER_FONT_RATIO } from '../../../lib/geometry.ts'
import { preloadDesignImages } from '../../../lib/imageCache.ts'
import type { LayoutConfig, StripDesign } from '../../../types/design.ts'
import { TITLE_MARGIN } from './buildDesign.ts'

/** Canvas text does not itself request its font faces; ask for the ones the design uses. */
function designFonts(design: StripDesign): string[] {
  const fonts = new Set<string>()
  for (const element of design.elements) {
    if (element.type === 'text') fonts.add(`${element.props.weight} 16px "${element.props.font}"`)
  }
  return [...fonts]
}

/** Design-space nudge per arrow key; Shift multiplies it. */
const ARROW_DELTAS: Record<string, readonly [number, number] | undefined> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

/** Clamp a design-space delta so a handle stops at `[min, max]`. */
const limitDelta = (delta: number, position: number, min: number, max: number): number =>
  delta > 0
    ? Math.min(delta, Math.max(0, max - position))
    : Math.max(delta, Math.min(0, min - position))

interface DragHandleProps {
  label: string
  rect: { left: string; top: string; width: string; height: string }
  onMove: (dx: number, dy: number) => void
  hostRef: RefObject<HTMLDivElement | null>
  fittedWidth: number
}

/** Transparent overlay that drags (pointer) or nudges (arrow keys) a design-space target. */
function DragHandle({ label, rect, onMove, hostRef, fittedWidth }: DragHandleProps) {
  const dragRef = useRef<{ pointerId: number; x: number; y: number } | null>(null)

  const startDrag = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.focus()
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
  }

  const drag = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    const current = dragRef.current
    if (current === null || current.pointerId !== event.pointerId) return
    const canvas = hostRef.current?.querySelector('canvas')
    const scale = canvas ? canvas.clientWidth / fittedWidth : 0
    if (scale === 0) return
    onMove((event.clientX - current.x) / scale, (event.clientY - current.y) / scale)
    // Track the pointer even when the target is clamped, so reversing responds at once.
    current.x = event.clientX
    current.y = event.clientY
  }

  const endDrag = (event: ReactPointerEvent<HTMLButtonElement>): void => {
    if (dragRef.current === null) return
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    dragRef.current = null
  }

  const nudge = (event: ReactKeyboardEvent<HTMLButtonElement>): void => {
    const delta = ARROW_DELTAS[event.key]
    if (delta === undefined) return
    const step = event.shiftKey ? 10 : 1
    onMove(delta[0] * step, delta[1] * step)
    event.preventDefault()
  }

  return (
    <button
      type="button"
      aria-label={label}
      className="absolute touch-none cursor-grab rounded-sm bg-transparent outline-1 outline-accent/40 focus-visible:outline-2 focus-visible:outline-accent active:cursor-grabbing"
      style={rect}
      onPointerDown={startDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={() => {
        dragRef.current = null
      }}
      onKeyDown={nudge}
    />
  )
}

interface PreviewProps {
  design: StripDesign
  layout: LayoutConfig
  titleEditable?: boolean
  onMoveTitle?: (dx: number, dy: number) => void
  footerEditable?: boolean
  onMoveFooter?: (dx: number, dy: number) => void
}

export function Preview({
  design,
  layout,
  titleEditable = false,
  onMoveTitle,
  footerEditable = false,
  onMoveFooter,
}: PreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)

  // The overlay positions come from the same fitted design the compositor draws.
  const fitted = fitDesign(design, layout)
  const title = fitted.elements.find((element) => element.id === 'guided-title')
  // Deltas are design-space, like the builder's clamp, so they use the unfitted design.
  const referenceTitle = design.elements.find((element) => element.id === 'guided-title')

  const footerText = design.footerText.trim()
  const referenceFontSize = design.canvasWidth * FOOTER_FONT_RATIO
  const referenceFooter = design.footerPosition ?? {
    x: design.canvasWidth / 2,
    y: design.canvasHeight - layout.padding,
  }
  const footerPosition = fitted.footerPosition ?? {
    x: fitted.canvasWidth / 2,
    y: fitted.canvasHeight - layout.padding,
  }
  const footerFontSize = fitted.canvasWidth * FOOTER_FONT_RATIO
  // Mirrors the fit heuristic; exact bounds would need canvas measureText.
  const footerWidth = Math.min(footerText.length * footerFontSize * 0.62, fitted.canvasWidth * 0.9)

  /** Clamp a design-space delta so the title stops at the builder's canvas bounds. */
  const moveTitle = (dx: number, dy: number): void => {
    if (onMoveTitle === undefined || referenceTitle === undefined) return
    const maxX = design.canvasWidth - referenceTitle.width - TITLE_MARGIN
    const maxY = design.canvasHeight - referenceTitle.height - TITLE_MARGIN
    const moveX = limitDelta(dx, referenceTitle.x, TITLE_MARGIN, maxX)
    const moveY = limitDelta(dy, referenceTitle.y, TITLE_MARGIN, maxY)
    if (moveX === 0 && moveY === 0) return
    onMoveTitle(moveX, moveY)
  }

  /** Same clamp for the footer's baseline center: inside the canvas, text box on screen. */
  const moveFooter = (dx: number, dy: number): void => {
    if (onMoveFooter === undefined) return
    const moveX = limitDelta(
      dx,
      referenceFooter.x,
      TITLE_MARGIN,
      design.canvasWidth - TITLE_MARGIN,
    )
    const moveY = limitDelta(
      dy,
      referenceFooter.y,
      referenceFontSize + TITLE_MARGIN,
      design.canvasHeight - TITLE_MARGIN,
    )
    if (moveX === 0 && moveY === 0) return
    onMoveFooter(moveX, moveY)
  }

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false

    const paint = async (): Promise<void> => {
      try {
        await document.fonts.ready
        await Promise.all(designFonts(design).map((font) => document.fonts.load(font)))
        await preloadDesignImages(design)
      } catch {
        // Fonts and images are best effort; the strip still draws without them.
      }
      if (cancelled) return

      try {
        const canvas = render(design, layout, [])
        canvas.className = 'block h-auto w-full'
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', 'Design preview')
        host.replaceChildren(canvas)
        setError(null)
      } catch {
        if (!cancelled) setError('The preview could not be drawn.')
      }
    }

    void paint()
    return () => {
      cancelled = true
    }
  }, [design, layout])

  return (
    <div className="relative block w-full">
      <div ref={hostRef} />
      {titleEditable && onMoveTitle !== undefined && title !== undefined && (
        <DragHandle
          label="Move title: drag or use arrow keys"
          hostRef={hostRef}
          fittedWidth={fitted.canvasWidth}
          onMove={moveTitle}
          rect={{
            left: `${(title.x / fitted.canvasWidth) * 100}%`,
            top: `${(title.y / fitted.canvasHeight) * 100}%`,
            width: `${(title.width / fitted.canvasWidth) * 100}%`,
            height: `${(title.height / fitted.canvasHeight) * 100}%`,
          }}
        />
      )}
      {footerEditable && onMoveFooter !== undefined && footerText !== '' && (
        <DragHandle
          label="Move footer: drag or use arrow keys"
          hostRef={hostRef}
          fittedWidth={fitted.canvasWidth}
          onMove={moveFooter}
          rect={{
            left: `${((footerPosition.x - footerWidth / 2) / fitted.canvasWidth) * 100}%`,
            top: `${((footerPosition.y - footerFontSize) / fitted.canvasHeight) * 100}%`,
            width: `${(footerWidth / fitted.canvasWidth) * 100}%`,
            height: `${((footerFontSize * 1.4) / fitted.canvasHeight) * 100}%`,
          }}
        />
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
