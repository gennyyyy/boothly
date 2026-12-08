import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { BoothSettings, CapturedPhoto } from '../../types/design.ts'
import { captureFrame } from './captureFrame.ts'
import { createSequence, flashDone, start as startSequence, syncIdleSequence, tick } from './sequence.ts'
import type { SequenceConfig, SequenceState } from './sequence.ts'
import { playShutter, primeAudio } from './shutter.ts'

/** How long the flash overlay stays up after the frame is grabbed. */
const FLASH_MS = 220

interface Options {
  settings: BoothSettings
  /** Shots this run takes: the design's photo-slot count. */
  photoCount: number
  retakeIndex: number | null
  videoEl: RefObject<HTMLVideoElement | null>
  onPhoto: (photo: CapturedPhoto, index: number) => void
  onComplete: () => void
  onError: (message: string) => void
}

export interface CaptureSequenceApi {
  state: SequenceState
  /** Starts the run, or takes the next manual shot when `autoAdvance` is off. */
  begin: () => void
}

const toConfig = (settings: BoothSettings, photoCount: number): SequenceConfig => ({
  photoCount,
  countdownSeconds: settings.countdownSeconds,
  intervalSeconds: settings.intervalSeconds,
  autoAdvance: settings.autoAdvance,
})

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Drives the pure sequence machine with real timers: one second per tick, capture at
 * the flash phase, flash overlay hold, then the machine decides the next step.
 */
export function useCaptureSequence({
  settings,
  photoCount,
  retakeIndex,
  videoEl,
  onPhoto,
  onComplete,
  onError,
}: Options): CaptureSequenceApi {
  const settingsRef = useRef(settings)
  const config = toConfig(settings, photoCount)
  const configRef = useRef(config)
  const onPhotoRef = useRef(onPhoto)
  const onCompleteRef = useRef(onComplete)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    settingsRef.current = settings
    configRef.current = toConfig(settings, photoCount)
    onPhotoRef.current = onPhoto
    onCompleteRef.current = onComplete
    onErrorRef.current = onError
  })

  const [state, setState] = useState<SequenceState>(() => createSequence(config, retakeIndex))
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  // The design's slot count changes while idle (template/layout switch); keep the run total in step.
  useEffect(() => {
    setState((current) => syncIdleSequence(current, configRef.current))
  }, [photoCount])

  const shoot = useCallback(
    async (flash: SequenceState) => {
      const current = settingsRef.current
      let photo: CapturedPhoto | null = null
      try {
        photo = await captureFrame(videoEl.current, { mirror: current.mirrorPreview })
      } catch {
        photo = null
      }
      if (!mounted.current) return
      if (!photo) {
        onErrorRef.current('The camera frame was not ready. Check the preview and try again.')
        setState(createSequence(configRef.current, flash.retakeIndex))
        return
      }
      if (current.soundEnabled) playShutter()
      onPhotoRef.current(photo, flash.index)
      await sleep(FLASH_MS)
      if (!mounted.current) return
      const next = flashDone(flash, configRef.current)
      setState(next)
      if (next.phase === 'done') onCompleteRef.current()
    },
    [videoEl],
  )

  useEffect(() => {
    if (state.phase !== 'countdown' && state.phase !== 'interval') return
    // A zero-second countdown still yields one short frame in `flash`, so the overlay
    // is visible and the capture path is identical to the counted case.
    const delay = state.remaining <= 0 ? 30 : 1000
    const id = window.setTimeout(() => {
      const next = tick(state, configRef.current)
      setState(next)
      if (next.phase === 'flash') void shoot(next)
    }, delay)
    return () => window.clearTimeout(id)
  }, [state, shoot])

  const begin = useCallback(() => {
    primeAudio() // unlock audio inside the user gesture for later timed shots
    setState((current) => startSequence(current, configRef.current))
  }, [])

  return { state, begin }
}
