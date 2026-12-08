/**
 * Template fit: how a template's authored photo-slot count compares with the photos
 * just captured. Pure and derived — slot geometry is the only source of truth.
 */

import type { Template } from '../../types/design.ts'

export type FitKind = 'exact' | 'extra-photos' | 'extra-slots'

export const slotCountOf = (template: Template): number =>
  template.design.elements.filter((element) => element.type === 'photoSlot').length

export const fitOf = (photoCount: number, slotCount: number): FitKind => {
  if (photoCount > slotCount) return 'extra-photos'
  if (photoCount < slotCount) return 'extra-slots'
  return 'exact'
}

export const fitMessage = (photoCount: number, slotCount: number): string => {
  switch (fitOf(photoCount, slotCount)) {
    case 'extra-photos':
      return `Uses ${slotCount} of ${photoCount}`
    case 'extra-slots':
      return `Needs ${slotCount} · you have ${photoCount}`
    default:
      return `${slotCount} photos`
  }
}
