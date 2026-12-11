import type { ReactNode } from 'react'

/**
 * Ambient background layer, rendered once in AppShell behind every page:
 * twenty-four floating shapes (the exact hero-bg.svg / favicon.svg vocabulary),
 * declared as one `SHAPES` config array with a per-kind geometry lookup, so
 * density/placement edits are one-line entries.
 * Shapes are anchored to the bands every page exposes: below the ≈68px sticky
 * header and above the ≈57px footer. The layer sits behind all content (fixed,
 * -z-10), so the shapes show only in the page's visible background areas — never
 * over cards or the carousel; the root `dark:opacity-40` trims everything in
 * dark mode.
 * Fills come from theme tokens (they flip with dark mode). Motion is the
 * transform-only `.ambient-drift(-tilt)` classes from index.css, with per-shape
 * phase via inline animation-duration/delay (negative delays start mid-float).
 * Deliberate exception: this motion ignores prefers-reduced-motion (pure decoration,
 * product decision; every other animation in the app still honors it).
 * Pure decoration: aria-hidden, never interactive, never selectable, and its
 * negative z-index keeps it under all content (html/body carry the page color).
 */

type Kind = 'heart' | 'camera' | 'diamond' | 'sparkle' | 'polaroid' | 'film' | 'confetti'

type Shape = {
  kind: Kind
  /** Position/size/fill utilities; tilt vs drift comes from the kind. */
  className: string
  duration: string
  delay: string
  /** Confetti only: one fill utility per circle. */
  fills?: [string, string, string]
}

const VIEW_BOX: Record<Kind, string> = {
  heart: '-11 -3 22 20',
  camera: '0 0 48 48',
  diamond: '-5.5 0 11 11',
  sparkle: '-6.5 -2.5 13 12',
  polaroid: '0 0 54 62',
  film: '0 0 64 14',
  confetti: '0 0 24 20',
}

const HEART_PATH =
  'M0 16.5c-3.3-3.8-11-8.4-11-14.3 0-5.6 5.9-7.1 11-1.4 5.1-5.7 11-4.2 11 1.4 0 5.9-7.7 10.5-11 14.3Z'
const DIAMOND_PATH =
  'M0 0c.7 2.9 2.2 4.5 5.1 5.2-2.9.7-4.4 2.3-5.1 5.2-.7-2.9-2.2-4.5-5.1-5.2 2.9-.7 4.4-2.3 5.1-5.2Z'
const SPARKLE_PATH =
  'M0 9c-1.8-2.1-6-4.6-6-7.8 0-3.1 3.2-3.9 6-.8 2.8-3.1 6-2.3 6 .8 0 3.2-4.2 5.7-6 7.8Z'

const CONFETTI_FILLS: [string, string, string] = [
  'fill-primary/55',
  'fill-primary/60',
  'fill-primary/50',
]

// Header band, gutters, mid band, footer band. Durations 12–16s, phases staggered.
const SHAPES: Shape[] = [
  { kind: 'heart', className: 'absolute top-[76px] right-[7%] w-16 fill-primary/70', duration: '12s', delay: '-2s' },
  { kind: 'camera', className: 'absolute top-[76px] left-[9%] w-12 opacity-70', duration: '15s', delay: '-4s' },
  { kind: 'heart', className: 'absolute top-[64px] right-[32%] w-8 fill-primary/50', duration: '15s', delay: '-9s' },
  { kind: 'diamond', className: 'absolute top-[72px] left-[30%] w-4 fill-accent/45', duration: '13s', delay: '-6s' },
  { kind: 'confetti', className: 'absolute top-[66px] left-1/2 -translate-x-1/2 w-5', duration: '16s', delay: '-2s', fills: ['fill-primary/45', 'fill-primary/50', 'fill-primary/40'] },
  { kind: 'diamond', className: 'absolute top-[38%] left-[3%] w-5 fill-accent/50', duration: '14s', delay: '-9s' },
  { kind: 'confetti', className: 'absolute top-[42%] left-1/2 -translate-x-1/2 w-6', duration: '13s', delay: '-5s' },
  { kind: 'diamond', className: 'absolute top-[45%] left-[30%] w-4 fill-accent/40', duration: '16s', delay: '-3s' },
  { kind: 'sparkle', className: 'absolute top-[52%] right-[3%] w-[18px] fill-primary/70', duration: '15s', delay: '-11s' },
  { kind: 'sparkle', className: 'absolute top-[64%] left-[2%] w-5 fill-primary/50', duration: '14s', delay: '-7s' },
  { kind: 'diamond', className: 'absolute top-[66%] right-[2%] w-4 fill-accent/45', duration: '15s', delay: '-12s' },
  { kind: 'polaroid', className: 'absolute bottom-[76px] left-[7%] w-11 opacity-80', duration: '13s', delay: '-6s' },
  { kind: 'film', className: 'absolute bottom-[76px] right-[6%] w-16 opacity-60', duration: '16s', delay: '-7s' },
  { kind: 'heart', className: 'absolute bottom-[90px] left-1/2 -translate-x-1/2 w-8 fill-primary/50', duration: '13s', delay: '-5s' },
  // Densified additions.
  { kind: 'diamond', className: 'absolute top-[78px] left-[16%] w-4 fill-accent/45', duration: '14s', delay: '-10s' },
  { kind: 'sparkle', className: 'absolute top-[60px] left-[46%] w-4 fill-primary/50', duration: '15s', delay: '-4s' },
  { kind: 'diamond', className: 'absolute top-[84px] right-[18%] w-3 fill-accent/40', duration: '13s', delay: '-11s' },
  { kind: 'confetti', className: 'absolute top-[70px] right-[8%] w-4', duration: '16s', delay: '-8s', fills: ['fill-primary/40', 'fill-primary/45', 'fill-primary/35'] },
  { kind: 'sparkle', className: 'absolute top-[26%] left-[1.5%] w-4 fill-primary/45', duration: '15s', delay: '-13s' },
  { kind: 'diamond', className: 'absolute top-[78%] left-[2%] w-4 fill-accent/45', duration: '14s', delay: '-5s' },
  { kind: 'heart', className: 'absolute top-[24%] right-[1.5%] w-6 fill-primary/45', duration: '13s', delay: '-7s' },
  { kind: 'sparkle', className: 'absolute top-[84%] right-[2%] w-4 fill-primary/45', duration: '16s', delay: '-10s' },
  { kind: 'confetti', className: 'absolute bottom-[70px] left-[28%] w-5', duration: '15s', delay: '-6s', fills: ['fill-primary/45', 'fill-primary/50', 'fill-primary/40'] },
  { kind: 'diamond', className: 'absolute bottom-[64px] right-[28%] w-3 fill-accent/40', duration: '14s', delay: '-9s' },
]

/** Static per-kind geometry; only confetti varies by instance (its three fills). */
function geometry(kind: Kind, fills: [string, string, string] = CONFETTI_FILLS): ReactNode {
  switch (kind) {
    case 'heart':
      return <path d={HEART_PATH} />
    case 'camera':
      return (
        <>
          <rect x="3" y="10" width="42" height="32" rx="9" className="fill-primary" />
          <circle cx="24" cy="26" r="11" className="fill-surface" />
          <path
            d="M28.9 27.4c1.043-1.022 2.1-2.247 2.1-3.85A3.85 3.85 0 0 0 27.15 19.7c-1.232 0-2.1.35-3.15 1.4-1.05-1.05-1.918-1.4-3.15-1.4A3.85 3.85 0 0 0 17 23.55c0 1.61 1.05 2.835 2.1 3.85l4.9 4.9Z"
            className="fill-accent"
          />
        </>
      )
    case 'diamond':
      return <path d={DIAMOND_PATH} />
    case 'sparkle':
      return <path d={SPARKLE_PATH} />
    case 'polaroid':
      return (
        <>
          <rect x="0" y="0" width="54" height="62" rx="3.5" className="fill-surface" />
          <rect x="6" y="6" width="42" height="35" rx="2" className="fill-primary" />
          <path
            d="M27 30.5c-1.8-2.1-5.2-2.7-7-.5-1.8-2.2-5.2-1.6-7 .5-2 2.7-.3 5.7 7 9.7 7.3-4 9-7 7-9.7Z"
            className="fill-accent"
          />
        </>
      )
    case 'film':
      return (
        <>
          <rect x="0" y="0" width="64" height="14" rx="3" className="fill-primary" />
          <rect x="12" y="2.6" width="6.4" height="3.6" rx="1.2" className="fill-surface" />
          <rect x="38" y="7.8" width="6.4" height="3.6" rx="1.2" className="fill-surface" />
        </>
      )
    case 'confetti':
      return (
        <>
          <circle cx="5" cy="6" r="3.5" className={fills[0]} />
          <circle cx="16" cy="4" r="2.5" className={fills[1]} />
          <circle cx="12" cy="15" r="2" className={fills[2]} />
        </>
      )
  }
}

const TILT_KINDS: readonly Kind[] = ['heart', 'polaroid']

export function AmbientDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none dark:opacity-40"
    >
      {SHAPES.map((shape, index) => (
        <svg
          key={index}
          viewBox={VIEW_BOX[shape.kind]}
          className={`${TILT_KINDS.includes(shape.kind) ? 'ambient-drift-tilt' : 'ambient-drift'} ${shape.className}`}
          style={{ animationDuration: shape.duration, animationDelay: shape.delay }}
        >
          {geometry(shape.kind, shape.fills)}
        </svg>
      ))}
    </div>
  )
}
