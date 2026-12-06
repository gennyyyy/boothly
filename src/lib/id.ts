/**
 * UUID generation that survives non-secure origins: `crypto.randomUUID` is missing on
 * `http://<LAN-IP>` and older browsers, while `crypto.getRandomValues` is always there.
 */

/** Builds a UUID-v4 string from at least 16 bytes. Pure: never mutates `bytes`. */
export function fallbackId(bytes: Uint8Array): string {
  if (bytes.length < 16) throw new Error('fallbackId: needs at least 16 bytes')
  const b = bytes.slice(0, 16)
  b[6] = (b[6] & 0x0f) | 0x40 // version 4
  b[8] = (b[8] & 0x3f) | 0x80 // variant 10xx (RFC 4122)

  let hex = ''
  for (const byte of b) hex += byte.toString(16).padStart(2, '0')

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function newId(): string {
  // Checked at call time: some browsers expose `crypto` but not `randomUUID`.
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  if (typeof crypto === 'undefined' || typeof crypto.getRandomValues !== 'function') {
    throw new Error('newId: no Web Crypto API available')
  }
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return fallbackId(bytes)
}
