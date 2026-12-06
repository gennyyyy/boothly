/**
 * Synthesised shutter click — no audio asset, no autoplay violation.
 *
 * `primeAudio()` must run inside the user gesture that starts the sequence; the
 * context then stays unlocked for auto-advanced shots fired from timers.
 */

type AudioContextCtor = typeof AudioContext

let context: AudioContext | null = null

function audioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (context && context.state !== 'closed') return context
  const Ctor: AudioContextCtor | undefined =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext
  if (!Ctor) return null
  context = new Ctor()
  return context
}

/** Creates/resumes the audio context inside a user gesture. Safe to call repeatedly. */
export function primeAudio(): void {
  const ctx = audioContext()
  if (ctx && ctx.state === 'suspended') void ctx.resume()
}

/** Short two-part click. Silent when WebAudio is unavailable. */
export function playShutter(): void {
  const ctx = audioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') void ctx.resume()
  const at = ctx.currentTime
  click(ctx, at, 1400, 0.05, 0.18)
  click(ctx, at + 0.06, 650, 0.07, 0.28)
}

function click(
  ctx: AudioContext,
  at: number,
  frequency: number,
  duration: number,
  peak: number,
): void {
  const oscillator = ctx.createOscillator()
  const gain = ctx.createGain()
  oscillator.type = 'square'
  oscillator.frequency.setValueAtTime(frequency, at)
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(peak, at + 0.004)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
  oscillator.connect(gain)
  gain.connect(ctx.destination)
  oscillator.start(at)
  oscillator.stop(at + duration + 0.01)
}
