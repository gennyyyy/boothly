/**
 * The editor canvas: compositor output at a display scale, plus a DOM overlay for
 * selection, handles, rotation and snap guides. Editor chrome never reaches exported
 * pixels (ADR-0002).
 */

import { useEffect, useMemo, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { render } from '../../lib/compositor.ts'
import { preloadDesignImages } from '../../lib/imageCache.ts'
import type { ElementPatch } from '../../store/boothStore.ts'
import type { DesignElement, LayoutConfig, StripDesign } from '../../types/design.ts'
import { HANDLE_AXES, HANDLE_CURSORS, HANDLE_IDS, resizeBox } from './resize.ts'
import type { HandleId } from './resize.ts'
import { computeSnap } from './snap.ts'
import type { Guide } from './snap.ts'
import { angleFromPointer, localDelta, snapAngle } from './transform.ts'
import type { Box } from './transform.ts'
import { hintClass } from './ui.ts'

interface DesignerCanvasProps {
  design: StripDesign
  layout: LayoutConfig
  selectedId: string | null
  onSelect: (id: string | null) => void
  onStage: (id: string, patch: ElementPatch) => void
  onCommit: () => void
  onCancel: () => void
}

type Gesture =
  | { kind: 'move'; id: string; clientX: number; clientY: number; box: Box }
  | {
      kind: 'resize'
      id: string
      handle: HandleId
      clientX: number
      clientY: number
      box: Box
      rotation: number
    }
  | { kind: 'rotate'; id: string; center: { x: number; y: number }; stageLeft: number; stageTop: number }

const STAGE_HEIGHT = 'h-[clamp(18rem,62vh,42rem)]'

export function EditorCanvas({
  design,
  layout,
  selectedId,
  onSelect,
  onStage,
  onCommit,
  onCancel,
}: DesignerCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gestureRef = useRef<Gesture | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [guides, setGuides] = useState<Guide[]>([])
  const [fontsTick, setFontsTick] = useState(0)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const measure = (): void => {
      const rect = container.getBoundingClientRect()
      setSize({ width: rect.width, height: rect.height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    let active = true
    void document.fonts.ready.then(() => {
      if (active) setFontsTick((tick) => tick + 1)
    })
    return () => {
      active = false
    }
  }, [])

  const scale = useMemo(() => {
    if (
      size.width <= 0 ||
      size.height <= 0 ||
      design.canvasWidth <= 0 ||
      design.canvasHeight <= 0
    ) {
      return 0
    }
    return Math.min(size.width / design.canvasWidth, size.height / design.canvasHeight)
  }, [size, design.canvasWidth, design.canvasHeight])

  const pixelRatio = typeof window === 'undefined' ? 1 : Math.min(window.devicePixelRatio || 1, 2)
  const renderScale = scale * pixelRatio

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || renderScale <= 0) return
    let cancelled = false
    const frame = requestAnimationFrame(() => {
      void preloadDesignImages(design).then(() => {
        if (cancelled || !canvasRef.current) return
        // The editor keeps the stored reference canvas; overlays and gestures use its coordinates.
        const rendered = render(design, layout, [], { scale: renderScale, fit: false })
        canvas.width = rendered.width
        canvas.height = rendered.height
        canvas.getContext('2d')?.drawImage(rendered, 0, 0)
      })
    })
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [design, layout, renderScale, fontsTick])

  const beginGesture = (event: ReactPointerEvent<HTMLElement>): void => {
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const startMove = (event: ReactPointerEvent<HTMLButtonElement>, element: DesignElement): void => {
    if (event.button !== 0) return
    onSelect(element.id)
    if (element.locked) return
    beginGesture(event)
    gestureRef.current = {
      kind: 'move',
      id: element.id,
      clientX: event.clientX,
      clientY: event.clientY,
      box: { x: element.x, y: element.y, width: element.width, height: element.height },
    }
  }

  const startResize = (
    event: ReactPointerEvent<HTMLSpanElement>,
    element: DesignElement,
    handle: HandleId,
  ): void => {
    if (event.button !== 0) return
    beginGesture(event)
    gestureRef.current = {
      kind: 'resize',
      id: element.id,
      handle,
      clientX: event.clientX,
      clientY: event.clientY,
      box: { x: element.x, y: element.y, width: element.width, height: element.height },
      rotation: element.rotation,
    }
  }

  const startRotate = (
    event: ReactPointerEvent<HTMLSpanElement>,
    element: DesignElement,
  ): void => {
    if (event.button !== 0) return
    beginGesture(event)
    const stage = stageRef.current?.getBoundingClientRect()
    gestureRef.current = {
      kind: 'rotate',
      id: element.id,
      center: { x: element.x + element.width / 2, y: element.y + element.height / 2 },
      stageLeft: stage?.left ?? 0,
      stageTop: stage?.top ?? 0,
    }
  }

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>): void => {
    const gesture = gestureRef.current
    if (!gesture || scale <= 0 || event.buttons === 0) return

    if (gesture.kind === 'move') {
      const dx = (event.clientX - gesture.clientX) / scale
      const dy = (event.clientY - gesture.clientY) / scale
      const targets = design.elements
        .filter((element) => element.id !== gesture.id)
        .map(({ x, y, width, height }) => ({ x, y, width, height }))
      const snapped = computeSnap(
        { ...gesture.box, x: gesture.box.x + dx, y: gesture.box.y + dy },
        targets,
        { width: design.canvasWidth, height: design.canvasHeight },
      )
      setGuides(snapped.guides)
      onStage(gesture.id, { x: Math.round(snapped.x), y: Math.round(snapped.y) })
      return
    }

    if (gesture.kind === 'resize') {
      const delta = localDelta(
        (event.clientX - gesture.clientX) / scale,
        (event.clientY - gesture.clientY) / scale,
        gesture.rotation,
      )
      const next = resizeBox(gesture.box, gesture.handle, delta, gesture.rotation)
      onStage(gesture.id, {
        x: Math.round(next.x),
        y: Math.round(next.y),
        width: Math.round(next.width),
        height: Math.round(next.height),
      })
      return
    }

    const pointer = {
      x: (event.clientX - gesture.stageLeft) / scale,
      y: (event.clientY - gesture.stageTop) / scale,
    }
    const angle = angleFromPointer(pointer, gesture.center)
    const rotation = event.shiftKey ? snapAngle(angle) : angle
    onStage(gesture.id, { rotation: Math.round(rotation * 10) / 10 })
  }

  const finishGesture = (): void => {
    if (!gestureRef.current) return
    gestureRef.current = null
    setGuides([])
    onCommit()
  }

  const cancelGesture = (): void => {
    if (!gestureRef.current) return
    gestureRef.current = null
    setGuides([])
    onCancel()
  }

  const ordered = useMemo(
    () => [...design.elements].sort((a, b) => a.zIndex - b.zIndex),
    [design.elements],
  )
  const selected = design.elements.find((element) => element.id === selectedId) ?? null

  return (
    <section
      aria-labelledby="designer-canvas-heading"
      aria-describedby="designer-canvas-help"
      className="space-y-2"
    >
      <h2 id="designer-canvas-heading" className="text-sm font-semibold text-gray-900">
        Canvas
      </h2>

      <div
        ref={containerRef}
        className={`flex w-full items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-100 p-2 ${STAGE_HEIGHT}`}
      >
        {scale > 0 && (
          <div
            ref={stageRef}
            data-designer-stage=""
            className="relative scroll-mt-24 shadow-sm ring-1 ring-gray-300"
            style={{ width: design.canvasWidth * scale, height: design.canvasHeight * scale }}
          >
            <canvas
              ref={canvasRef}
              role="img"
              aria-label="Design preview"
              className="block h-full w-full"
            />

            <div
              aria-hidden="true"
              className="absolute inset-0"
              onPointerDown={() => onSelect(null)}
            />

            <div className="pointer-events-none absolute inset-0 z-10 touch-none">
              {ordered.map((element) => (
                <button
                  key={element.id}
                  type="button"
                  aria-label={`Select ${element.type === 'photoSlot' ? 'photo slot' : element.type} element`}
                  aria-pressed={element.id === selectedId}
                  className={`pointer-events-auto absolute touch-none bg-transparent hover:ring-1 hover:ring-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 ${
                    element.locked ? 'cursor-default' : 'cursor-move'
                  }`}
                  style={{
                    left: element.x * scale,
                    top: element.y * scale,
                    width: element.width * scale,
                    height: element.height * scale,
                    transform: `rotate(${element.rotation}deg)`,
                    zIndex: element.zIndex,
                  }}
                  onPointerDown={(event) => startMove(event, element)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={finishGesture}
                  onPointerCancel={cancelGesture}
                  onLostPointerCapture={finishGesture}
                  onClick={() => onSelect(element.id)}
                />
              ))}
            </div>

            {selected && (
              <div
                className={`pointer-events-none absolute z-20 touch-none border-2 ${
                  selected.locked ? 'border-dashed border-gray-500' : 'border-sky-500'
                }`}
                style={{
                  left: selected.x * scale,
                  top: selected.y * scale,
                  width: selected.width * scale,
                  height: selected.height * scale,
                  transform: `rotate(${selected.rotation}deg)`,
                }}
              >
                {!selected.locked && (
                  <>
                    {HANDLE_IDS.map((handle) => {
                      const axes = HANDLE_AXES[handle]
                      return (
                        <span
                          key={handle}
                          aria-hidden="true"
                          role="presentation"
                          className={`pointer-events-auto absolute h-3 w-3 touch-none -translate-x-1/2 -translate-y-1/2 rounded-sm border border-sky-600 bg-white before:absolute before:inset-[-8px] before:content-[''] ${HANDLE_CURSORS[handle]}`}
                          style={{ left: `${50 + axes.x * 50}%`, top: `${50 + axes.y * 50}%` }}
                          onPointerDown={(event) => startResize(event, selected, handle)}
                          onPointerMove={handlePointerMove}
                          onPointerUp={finishGesture}
                          onPointerCancel={cancelGesture}
                          onLostPointerCapture={finishGesture}
                        />
                      )
                    })}
                    <span
                      aria-hidden="true"
                      role="presentation"
                      className="pointer-events-auto absolute left-1/2 h-3.5 w-3.5 touch-none cursor-grab rounded-full border border-sky-600 bg-white before:absolute before:inset-[-8px] before:content-['']"
                      style={{ top: 0, transform: 'translate(-50%, calc(-100% - 18px))' }}
                      onPointerDown={(event) => startRotate(event, selected)}
                      onPointerMove={handlePointerMove}
                      onPointerUp={finishGesture}
                      onPointerCancel={cancelGesture}
                      onLostPointerCapture={finishGesture}
                    />
                  </>
                )}
              </div>
            )}

            {guides.map((guide) => (
              <div
                key={`${guide.axis}-${guide.position}`}
                aria-hidden="true"
                className="pointer-events-none absolute z-30 bg-fuchsia-500"
                style={
                  guide.axis === 'x'
                    ? { left: guide.position * scale, top: 0, width: 1, height: '100%' }
                    : { left: 0, top: guide.position * scale, width: '100%', height: 1 }
                }
              />
            ))}
          </div>
        )}
      </div>

      <p id="designer-canvas-help" className={hintClass}>
        Drag to move. Handles resize; the top knob rotates (hold Shift for 15°). Arrows nudge
        1 px, Shift+Arrows 10 px. Ctrl+D duplicates, Delete removes, Ctrl+Z / Ctrl+Y undo and
        redo.
      </p>
    </section>
  )
}
