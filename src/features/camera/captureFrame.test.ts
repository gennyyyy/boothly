import { test } from 'node:test'
import { equal, strictEqual } from 'node:assert/strict'
import type { CapturedPhoto } from '../../types/design.ts'
import { reapplyFilter } from './captureFrame.ts'

const photoOf = (filter: CapturedPhoto['filter']): CapturedPhoto =>
  ({
    id: 'photo-1',
    bitmap: { tag: 'bitmap' },
    original: { tag: 'original' },
    width: 4,
    height: 3,
    filter,
  }) as unknown as CapturedPhoto

test('reapplyFilter returns the same photo when its filter already matches', async () => {
  const photo = photoOf('sepia')
  strictEqual(await reapplyFilter(photo, 'sepia'), photo)
})

test('reapplyFilter re-bakes from the raw original, never the filtered bitmap', async () => {
  const drawn: unknown[] = []
  const filterWrites: string[] = []
  let currentFilter = 'none'
  const ctx = {
    get filter(): string {
      return currentFilter
    },
    set filter(value: string) {
      currentFilter = value
      filterWrites.push(value)
    },
    canvas: null as unknown,
    imageSmoothingQuality: 'high',
    save() {},
    restore() {},
    setTransform() {},
    clearRect() {},
    drawImage(source: unknown) {
      drawn.push(source)
    },
  }
  const canvas = { width: 0, height: 0, getContext: () => ctx }
  ctx.canvas = canvas

  const baked = { tag: 'baked' }
  const globals = globalThis as unknown as { document?: unknown; createImageBitmap?: unknown }
  const previousDocument = globals.document
  const previousCreateImageBitmap = globals.createImageBitmap
  globals.document = { createElement: () => canvas }
  globals.createImageBitmap = async () => baked

  try {
    const photo = photoOf('none')
    const next = await reapplyFilter(photo, 'sepia')
    strictEqual(drawn[0], photo.original) // source is the raw frame
    equal(next.bitmap, baked)
    strictEqual(next.original, photo.original)
    equal(next.filter, 'sepia')
    equal(next.id, photo.id)
    equal(next.width, photo.width)
    equal(next.height, photo.height)
    equal(filterWrites.at(-1), 'sepia(0.8)') // applyFilter ran on the new canvas
  } finally {
    globals.document = previousDocument
    globals.createImageBitmap = previousCreateImageBitmap
  }
})
