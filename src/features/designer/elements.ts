/** Element factories + human labels for the designer. Pure value construction. */

import type {
  DesignElement,
  ShapeProps,
  StripDesign,
  TextProps,
} from '../../types/design.ts'

export const STICKER_EMOJI = [
  '⭐', '✨', '💖', '🌈', '🎉', '🎈',
  '🌸', '🍕', '🍩', '🎂', '😎', '🥳',
  '😍', '🤩', '👑', '🦄', '🐱', '🐶',
  '🌻', '🔥', '💫', '🎵', '☀️', '🌙',
] as const

export const SHAPE_LABELS: Record<ShapeProps['shape'], string> = {
  rect: 'Rectangle',
  circle: 'Circle',
  star: 'Star',
  heart: 'Heart',
  line: 'Line',
}

export const SHAPES = ['rect', 'circle', 'star', 'heart', 'line'] as const

export const ELEMENT_TYPE_GLYPH: Record<DesignElement['type'], string> = {
  text: 'T',
  sticker: '☺',
  shape: '◆',
  image: '▧',
  photoSlot: '▣',
}

export const nextZIndex = (elements: readonly DesignElement[]): number =>
  elements.reduce((max, element) => Math.max(max, element.zIndex), 0) + 1

const centered = (
  design: StripDesign,
  width: number,
  height: number,
  yRatio: number,
): { x: number; y: number; width: number; height: number } => ({
  x: Math.round((design.canvasWidth - width) / 2),
  y: Math.round((design.canvasHeight - height) * yRatio),
  width: Math.round(width),
  height: Math.round(height),
})

export function createTextElement(design: StripDesign): DesignElement {
  const props: TextProps = {
    text: 'Your text',
    font: 'Inter',
    size: Math.max(16, Math.round(design.canvasWidth / 12)),
    color: '#111827',
    weight: 600,
    align: 'center',
    letterSpacing: 0,
    outline: null,
    shadow: null,
  }
  const height = Math.round(props.size * 1.6)
  return {
    id: crypto.randomUUID(),
    type: 'text',
    ...centered(design, design.canvasWidth * 0.8, height, 0.4),
    rotation: 0,
    zIndex: nextZIndex(design.elements),
    locked: false,
    props,
  }
}

export function createStickerElement(design: StripDesign): DesignElement {
  const size = Math.min(160, Math.round(design.canvasWidth / 4))
  return {
    id: crypto.randomUUID(),
    type: 'sticker',
    ...centered(design, size, size, 0.35),
    rotation: 0,
    zIndex: nextZIndex(design.elements),
    locked: false,
    props: { emoji: STICKER_EMOJI[0], src: null },
  }
}

export function createShapeElement(design: StripDesign): DesignElement {
  const size = Math.min(280, Math.round(design.canvasWidth / 2))
  return {
    id: crypto.randomUUID(),
    type: 'shape',
    ...centered(design, size, size, 0.4),
    rotation: 0,
    zIndex: nextZIndex(design.elements),
    locked: false,
    props: {
      shape: 'rect',
      fill: '#fbcfe8',
      stroke: '#111827',
      strokeWidth: 0,
      cornerRadius: 16,
    },
  }
}

export function createImageElement(
  image: { src: string; width: number; height: number },
  design: StripDesign,
): DesignElement {
  const limit = design.canvasWidth * 0.6
  const scale = Math.min(limit / Math.max(1, image.width), (design.canvasHeight * 0.5) / Math.max(1, image.height))
  return {
    id: crypto.randomUUID(),
    type: 'image',
    ...centered(design, image.width * scale, image.height * scale, 0.35),
    rotation: 0,
    zIndex: nextZIndex(design.elements),
    locked: false,
    props: { src: image.src },
  }
}

export function elementLabel(element: DesignElement, slotNumber?: number): string {
  switch (element.type) {
    case 'text':
      return element.props.text.replace(/\s+/g, ' ').trim().slice(0, 24) || 'Text'
    case 'sticker':
      return element.props.src ? 'Custom sticker' : element.props.emoji || 'Sticker'
    case 'shape':
      return SHAPE_LABELS[element.props.shape]
    case 'image':
      return 'Image'
    case 'photoSlot':
      return slotNumber === undefined ? 'Photo slot' : `Photo slot ${slotNumber}`
  }
}
