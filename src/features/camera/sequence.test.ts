import { test } from 'node:test'
import { equal } from 'node:assert/strict'
import { createSequence, flashDone, shotLabel, start, syncIdleSequence, tick } from './sequence.ts'
import type { SequenceConfig, SequenceState } from './sequence.ts'

const config = (patch: Partial<SequenceConfig> = {}): SequenceConfig => ({
  photoCount: 4,
  countdownSeconds: 3,
  intervalSeconds: 2,
  autoAdvance: true,
  ...patch,
})

/** Drives a countdown to its flash phase, one tick per second. */
const toFlash = (state: SequenceState, cfg: SequenceConfig): SequenceState => {
  let next = start(state, cfg)
  while (next.phase === 'countdown') next = tick(next, cfg)
  return next
}

test('a fresh sequence is idle at photo 1 with the configured total', () => {
  const state = createSequence(config())
  equal(state.phase, 'idle')
  equal(state.index, 0)
  equal(state.total, 4)
  equal(state.remaining, 0)
  equal(state.retakeIndex, null)
  equal(shotLabel(state), 'Photo 1 of 4')
})

test('an idle sequence follows a changed photo count', () => {
  const state = createSequence(config())
  const synced = syncIdleSequence(state, config({ photoCount: 6 }))
  equal(synced.total, 6)
  equal(synced.phase, 'idle')
  equal(synced.index, 0)
})

test('an idle sequence keeps its identity when the photo count is unchanged', () => {
  const state = createSequence(config())
  equal(syncIdleSequence(state, config()), state)
})

test('a sequence past idle keeps its own total', () => {
  const countdown = start(createSequence(config()), config())
  equal(syncIdleSequence(countdown, config({ photoCount: 6 })), countdown)
})

test('a retake keeps its own total', () => {
  const retake = createSequence(config(), 2)
  equal(syncIdleSequence(retake, config({ photoCount: 6 })), retake)
})

test('start enters a countdown of countdownSeconds', () => {
  const state = start(createSequence(config()), config())
  equal(state.phase, 'countdown')
  equal(state.remaining, 3)
})

test('ticking the countdown reaches flash exactly at zero', () => {
  const cfg = config()
  let state = start(createSequence(cfg), cfg)

  state = tick(state, cfg)
  equal(state.phase, 'countdown')
  equal(state.remaining, 2)

  state = tick(state, cfg)
  equal(state.phase, 'countdown')
  equal(state.remaining, 1)

  state = tick(state, cfg)
  equal(state.phase, 'flash')
  equal(state.remaining, 0)
})

test('a zero countdown flashes on the first tick', () => {
  const cfg = config({ countdownSeconds: 0 })
  const started = start(createSequence(cfg), cfg)
  equal(started.phase, 'countdown')
  equal(started.remaining, 0)
  equal(tick(started, cfg).phase, 'flash')
})

test('flashDone with shots left waits the interval, then counts down the next shot', () => {
  const cfg = config()
  const flash = toFlash(createSequence(cfg), cfg)
  equal(flash.index, 0)

  let state = flashDone(flash, cfg)
  equal(state.phase, 'interval')
  equal(state.index, 1)
  equal(state.remaining, 2)

  state = tick(state, cfg)
  equal(state.phase, 'interval')
  equal(state.remaining, 1)

  state = tick(state, cfg)
  equal(state.phase, 'countdown')
  equal(state.index, 1)
  equal(state.remaining, 3)
})

test('autoAdvance off stops in awaiting instead of starting the next countdown', () => {
  const cfg = config({ intervalSeconds: 0, autoAdvance: false })
  const state = flashDone(toFlash(createSequence(cfg), cfg), cfg)

  equal(state.phase, 'awaiting')
  equal(state.index, 1)
  equal(state.remaining, 0)

  const resumed = start(state, cfg)
  equal(resumed.phase, 'countdown')
  equal(resumed.index, 1)
  equal(resumed.remaining, 3)
})

test('the last shot completes the sequence', () => {
  const cfg = config({ countdownSeconds: 0, intervalSeconds: 0 })
  let state = createSequence(cfg)
  for (let shot = 0; shot < 4; shot += 1) {
    state = tick(start(state, cfg), cfg)
    equal(state.phase, 'flash')
    state = flashDone(state, cfg)
    if (shot < 3) equal(state.phase, 'countdown')
  }
  equal(state.phase, 'done')
  equal(state.index, 3)
})

test('single retake targets one slot only and completes after one shot', () => {
  const cfg = config({ countdownSeconds: 0, intervalSeconds: 5 })
  const state = createSequence(cfg, 2)
  equal(state.retakeIndex, 2)
  equal(state.index, 2)
  equal(state.total, 1)
  equal(shotLabel(state), 'Retake photo 3')

  const flash = toFlash(state, cfg)
  equal(flash.phase, 'flash')
  equal(flash.index, 2)

  const done = flashDone(flash, cfg)
  equal(done.phase, 'done')
  equal(done.retakeIndex, 2)
  equal(done.index, 2)
})

test('tick is inert outside countdown and interval', () => {
  const cfg = config()
  const idle = createSequence(cfg)
  equal(tick(idle, cfg), idle)
  const flash = toFlash(idle, cfg)
  equal(tick(flash, cfg), flash)
  const done: SequenceState = { ...flash, phase: 'done' }
  equal(tick(done, cfg), done)
})

test('flashDone is inert unless the sequence is flashing', () => {
  const cfg = config()
  const idle = createSequence(cfg)
  equal(flashDone(idle, cfg), idle)
})

test('progress label counts completed shots and caps at the total', () => {
  const cfg = config({ autoAdvance: false, intervalSeconds: 0 })
  let state = flashDone(toFlash(createSequence(cfg), cfg), cfg)
  equal(shotLabel(state), 'Photo 2 of 4')
  state = { ...state, index: 9 }
  equal(shotLabel(state), 'Photo 4 of 4')
})
