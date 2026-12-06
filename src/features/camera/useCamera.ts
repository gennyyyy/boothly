import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { useBoothStore } from '../../store/boothStore.ts'

export type CameraStatus = 'idle' | 'requesting' | 'ready' | 'error'
export type CameraErrorKind = 'denied' | 'notFound' | 'inUse' | 'generic'

export interface CameraError {
  kind: CameraErrorKind
  message: string
}

export interface CameraDevice {
  id: string
  label: string
}

export interface CameraApi {
  status: CameraStatus
  error: CameraError | null
  devices: CameraDevice[]
  /** Device id of the running stream, once ready. */
  deviceId: string | null
  videoEl: RefObject<HTMLVideoElement | null>
  /** Ref callback for the preview `<video>`; safe to mount after the stream exists. */
  attachVideo: (element: HTMLVideoElement | null) => void
  /** Explicit user action only — permission is never requested on mount. */
  request: () => Promise<void>
  switchDevice: (deviceId: string) => Promise<void>
  /** Stops every track and resets to idle. Idempotent. */
  stop: () => void
}

const MESSAGES = {
  denied: 'Camera access is blocked. Allow camera access in your browser settings, then try again.',
  notFound: 'No camera was found. Connect a camera or check it is enabled, then try again.',
  inUse: 'The camera is busy in another app. Close the app using it, then try again.',
  generic: 'The camera could not be started. Try again, or use photos instead.',
  unsupported: 'Camera access needs a secure connection (https or localhost) and a browser with camera support.',
} as const

function classify(caught: unknown): CameraError {
  const name =
    typeof caught === 'object' && caught !== null && 'name' in caught
      ? String((caught as { name?: unknown }).name ?? '')
      : ''
  switch (name) {
    case 'NotAllowedError':
    case 'PermissionDeniedError':
    case 'SecurityError':
      return { kind: 'denied', message: MESSAGES.denied }
    case 'NotFoundError':
    case 'DevicesNotFoundError':
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return { kind: 'notFound', message: MESSAGES.notFound }
    case 'NotReadableError':
    case 'TrackStartError':
    case 'AbortError':
      return { kind: 'inUse', message: MESSAGES.inUse }
    case 'NotSupportedError':
      return { kind: 'generic', message: MESSAGES.unsupported }
    default:
      return { kind: 'generic', message: MESSAGES.generic }
  }
}

const stopTracks = (stream: MediaStream | null): void => {
  stream?.getTracks().forEach((track) => track.stop())
}

const requestConstraints = (deviceId: string | null): MediaStreamConstraints => ({
  audio: false,
  video: deviceId
    ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } }
    : { facingMode: { ideal: 'user' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
})

/**
 * Owns the one camera stream for the booth page: permission, device switching, and
 * track cleanup on unmount. The stream is attached to whichever preview `<video>` is
 * mounted, including one mounted after the stream already exists.
 */
export function useCamera(): CameraApi {
  const setCameraActive = useBoothStore((state) => state.setCameraActive)
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [error, setError] = useState<CameraError | null>(null)
  const [devices, setDevices] = useState<CameraDevice[]>([])
  const [deviceId, setDeviceId] = useState<string | null>(null)
  const videoEl = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const requestToken = useRef(0)
  /** Last working device, so a retake reopens the same camera instead of the default. */
  const lastDeviceRef = useRef<string | null>(null)

  const refreshDevices = useCallback(async () => {
    const media = navigator.mediaDevices
    if (!media?.enumerateDevices) return
    try {
      const all = await media.enumerateDevices()
      const inputs = all
        .filter((device) => device.kind === 'videoinput' && device.deviceId !== '')
        .map((device, index) => ({ id: device.deviceId, label: device.label || `Camera ${index + 1}` }))
      setDevices(inputs)
    } catch {
      // Enumeration is a convenience; the stream keeps working without it.
    }
  }, [])

  const start = useCallback(
    async (requestedDeviceId: string | null) => {
      const token = ++requestToken.current
      setStatus('requesting')
      setError(null)
      try {
        const media = navigator.mediaDevices
        if (!media?.getUserMedia) {
          throw Object.assign(new Error('mediaDevices unavailable'), { name: 'NotSupportedError' })
        }
        const next = await media.getUserMedia(requestConstraints(requestedDeviceId))
        if (token !== requestToken.current) {
          stopTracks(next) // superseded by stop() or a newer request
          return
        }
        stopTracks(streamRef.current)
        streamRef.current = next
        setStatus('ready')
        const activeDeviceId = next.getVideoTracks()[0]?.getSettings().deviceId ?? null
        lastDeviceRef.current = activeDeviceId ?? requestedDeviceId
        setDeviceId(activeDeviceId ?? requestedDeviceId)
        setCameraActive(true)
        if (videoEl.current) {
          videoEl.current.srcObject = next
          void videoEl.current.play().catch(() => {})
        }
        void refreshDevices()
      } catch (caught) {
        if (token !== requestToken.current) return
        stopTracks(streamRef.current)
        streamRef.current = null
        const failure = classify(caught)
        if (failure.kind === 'notFound') lastDeviceRef.current = null // retry from the default camera
        setStatus('error')
        setError(failure)
        setDeviceId(null)
        setCameraActive(false)
      }
    },
    [refreshDevices, setCameraActive],
  )

  const stop = useCallback(() => {
    requestToken.current += 1 // invalidates an in-flight getUserMedia
    stopTracks(streamRef.current)
    streamRef.current = null
    if (videoEl.current) videoEl.current.srcObject = null
    setStatus('idle')
    setError(null)
    setDeviceId(null)
    setCameraActive(false)
  }, [setCameraActive])

  const request = useCallback(() => start(lastDeviceRef.current), [start])
  const switchDevice = useCallback(
    (id: string) => {
      if (!id || id === deviceId) return Promise.resolve()
      return start(id)
    },
    [deviceId, start],
  )

  const attachVideo = useCallback((element: HTMLVideoElement | null) => {
    videoEl.current = element
    if (!element) return
    element.srcObject = streamRef.current
    if (streamRef.current) void element.play().catch(() => {})
  }, [])

  useEffect(() => {
    const media = navigator.mediaDevices
    if (!media?.addEventListener) return
    const onChange = (): void => {
      if (streamRef.current) void refreshDevices()
    }
    media.addEventListener('devicechange', onChange)
    return () => media.removeEventListener('devicechange', onChange)
  }, [refreshDevices])

  // Unmount must never leave the camera light on.
  useEffect(
    () => () => {
      requestToken.current += 1
      stopTracks(streamRef.current)
      streamRef.current = null
      setCameraActive(false)
    },
    [setCameraActive],
  )

  return {
    status,
    error,
    devices,
    deviceId,
    videoEl,
    attachVideo,
    request,
    switchDevice,
    stop,
  }
}
