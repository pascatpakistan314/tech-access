import { test } from 'node:test'
import assert from 'node:assert/strict'
import { deliveryWindow } from './delivery.js'

test('Multan: 1-2 working days, skipping Sunday', () => {
    const fri = new Date('2026-12-11T10:00:00')
    const w = deliveryWindow('Multan', fri)
    assert.equal(w.from.getDay(), 6) // Saturday
    assert.equal(w.to.getDay(), 1) // Monday (Sunday skipped)
})

test('Other city: 2-5 working days', () => {
    const mon = new Date('2026-12-07T10:00:00')
    const w = deliveryWindow('Lahore', mon)
    assert.equal(w.from.getDate(), 9)
    assert.equal(w.to.getDate(), 12)
})
