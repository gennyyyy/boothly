import { test } from 'node:test'
import { deepEqual, equal } from 'node:assert/strict'
import { BOOTH_STEPS, stepStatus } from './stepperSteps.ts'

test('BOOTH_STEPS is the template → capture → review order', () => {
  deepEqual(
    BOOTH_STEPS.map((step) => step.id),
    ['template', 'capture', 'review'],
  )
})

test('stepStatus marks earlier steps done and later steps upcoming', () => {
  equal(stepStatus('capture', 'capture'), 'current')
  equal(stepStatus('capture', 'review'), 'upcoming')

  equal(stepStatus('review', 'capture'), 'done')
  equal(stepStatus('review', 'review'), 'current')
})

test('stepStatus never claims a current step for an unknown value', () => {
  const unknown = 'printing' as never
  equal(stepStatus(unknown, 'capture'), 'upcoming')
  equal(stepStatus('capture', unknown), 'upcoming')
  equal(stepStatus(unknown, unknown), 'upcoming')
})
