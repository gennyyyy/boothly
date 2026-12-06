import { test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'
import { BOOTH_STEPS, stepStatus } from './stepperSteps.ts'

test('BOOTH_STEPS is the settings → capture → review order', () => {
  deepEqual(
    BOOTH_STEPS.map((step) => step.id),
    ['settings', 'capture', 'review'],
  )
})

test('stepStatus marks earlier steps done and later steps upcoming', () => {
  equal(stepStatus('settings', 'settings'), 'current')
  equal(stepStatus('settings', 'capture'), 'upcoming')
  equal(stepStatus('settings', 'review'), 'upcoming')

  equal(stepStatus('capture', 'settings'), 'done')
  equal(stepStatus('capture', 'capture'), 'current')
  equal(stepStatus('capture', 'review'), 'upcoming')

  equal(stepStatus('review', 'settings'), 'done')
  equal(stepStatus('review', 'capture'), 'done')
  equal(stepStatus('review', 'review'), 'current')
})

test('stepStatus never claims a current step for an unknown value', () => {
  const unknown = 'printing' as never
  equal(stepStatus(unknown, 'settings'), 'upcoming')
  equal(stepStatus('capture', unknown), 'upcoming')
  equal(stepStatus(unknown, unknown), 'upcoming')
})
