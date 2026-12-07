/**
 * Pure capture-sequence state machine: no timers, no DOM, no React.
 *
 * Phases:
 *   idle → countdown → flash → interval → countdown … → done
 *                     └──────────────→ awaiting (autoAdvance off)
 *
 * `flash` is the capture moment: the caller takes the photo, shows the flash, then
 * reports back with `flashDone`. `interval` is the pause between shots. When
 * `autoAdvance` is off the machine stops in `awaiting` until the user asks for the
 * next shot with `start`.
 */
export type SequencePhase = 'idle' | 'countdown' | 'flash' | 'interval' | 'awaiting' | 'done'

export interface SequenceConfig {
  photoCount: number
  countdownSeconds: number
  intervalSeconds: number
  autoAdvance: boolean
}

export interface SequenceState {
  phase: SequencePhase
  /** Absolute photo index this run targets now (0-based, or the retake slot). */
  index: number
  /** Shots this run takes: `photoCount`, or 1 when retaking a single slot. */
  total: number
  /** Whole seconds left in the current countdown or inter-shot interval. */
  remaining: number
  /** Set when only this one slot is being re-shot. */
  retakeIndex: number | null
}

const wholeSeconds = (value: number): number =>
  Math.max(0, Math.round(Number.isFinite(value) ? value : 0))

export function createSequence(
  config: SequenceConfig,
  retakeIndex: number | null = null,
): SequenceState {
  const photoCount = Math.max(1, Math.round(Number.isFinite(config.photoCount) ? config.photoCount : 1))
  return {
    phase: 'idle',
    index: retakeIndex ?? 0,
    total: retakeIndex === null ? photoCount : 1,
    remaining: 0,
    retakeIndex,
  }
}

/**
 * Keeps an idle run's total in step with the configured photo count. A run in
 * progress or a retake keeps its own total; the same object returns when equal.
 */
export function syncIdleSequence(state: SequenceState, config: SequenceConfig): SequenceState {
  if (state.phase !== 'idle' || state.retakeIndex !== null) return state
  const next = createSequence(config)
  return state.total === next.total ? state : next
}

/** Starts the first shot, or the next manual shot after `awaiting`. */
export function start(state: SequenceState, config: SequenceConfig): SequenceState {
  if (state.phase !== 'idle' && state.phase !== 'awaiting') return state
  return { ...state, phase: 'countdown', remaining: wholeSeconds(config.countdownSeconds) }
}

/**
 * Advances one whole second of a countdown or interval. Countdown hitting zero moves
 * to `flash` (the caller captures then); interval hitting zero schedules the next shot.
 */
export function tick(state: SequenceState, config: SequenceConfig): SequenceState {
  if (state.phase !== 'countdown' && state.phase !== 'interval') return state
  const remaining = state.remaining - 1
  if (remaining > 0) return { ...state, remaining }
  if (state.phase === 'countdown') return { ...state, phase: 'flash', remaining: 0 }
  return nextShot(state, config)
}

/** Called after the flash overlay of a captured shot; decides interval, waiting, or done. */
export function flashDone(state: SequenceState, config: SequenceConfig): SequenceState {
  if (state.phase !== 'flash') return state
  if (state.index >= state.total - 1) return { ...state, phase: 'done', remaining: 0 }
  const next = { ...state, index: state.index + 1 }
  const interval = wholeSeconds(config.intervalSeconds)
  if (interval > 0) return { ...next, phase: 'interval', remaining: interval }
  return nextShot(next, config)
}

function nextShot(state: SequenceState, config: SequenceConfig): SequenceState {
  if (!config.autoAdvance) return { ...state, phase: 'awaiting', remaining: 0 }
  return { ...state, phase: 'countdown', remaining: wholeSeconds(config.countdownSeconds) }
}

/** Human progress label, e.g. "Photo 2 of 4" or "Retake photo 3". */
export function shotLabel(state: SequenceState): string {
  if (state.retakeIndex !== null) return `Retake photo ${state.retakeIndex + 1}`
  return `Photo ${Math.min(state.index + 1, state.total)} of ${state.total}`
}
