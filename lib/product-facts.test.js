import assert from 'node:assert/strict'
import test from 'node:test'
import { featureBullets, specsFromProduct, splitDescription, subtitleFromShort, videoFromHtml } from './product-facts.js'

test('feature bullets come only from list items', () => {
    const bullets = featureBullets('<p>Intro</p>', '<ul><li>Runs on battery.</li><li>Portable.</li></ul>')
    assert.deepEqual(bullets, ['Runs on battery.', 'Portable.'])
    assert.deepEqual(featureBullets('<p>No list</p>', '<p>Still no list</p>'), [])
})

test('subtitle uses the first short-description paragraph', () => {
    assert.equal(subtitleFromShort('<p>A rechargeable fan.</p><p>Second</p>'), 'A rechargeable fan.')
    assert.equal(subtitleFromShort(''), '')
})

test('specs come only from Woo attributes', () => {
    assert.deepEqual(specsFromProduct([], '<table><tr><td>Battery</td><td>8 hours</td></tr></table><p>Specifications can differ between units.</p>'), [])
    assert.deepEqual(specsFromProduct([{ name: 'Battery', options: ['8 hours'] }], '<p>Specifications can differ between units.</p>'), [{ name: 'Battery', value: '8 hours' }])
})

test('description lead is the existing first paragraph, not new copy', () => {
    const parts = splitDescription('<p>A rechargeable fan.</p>', '<h2>Fan</h2><p>A rechargeable fan.</p><p>Second line.</p>')
    assert.equal(parts.lead, 'A rechargeable fan.')
    assert.equal(parts.body.includes('A rechargeable fan.'), false)
    assert.equal(parts.body.includes('Second line.'), true)
    assert.deepEqual(splitDescription('', ''), { lead: '', body: '' })
})

test('video links are only real media urls', () => {
    assert.equal(videoFromHtml('<p>No video here, just the word video.</p>'), '')
    assert.equal(videoFromHtml('<p>https://youtu.be/abc123XYZ09</p>'), 'https://youtu.be/abc123XYZ09')
})
