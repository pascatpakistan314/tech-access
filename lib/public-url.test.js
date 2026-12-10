import assert from 'node:assert/strict'
import test from 'node:test'
import { assertSameSite } from './api-error.js'
import { publicOrigin, publicUrl } from './public-url.js'

function request(url, headers = {}) {
    const lower = Object.fromEntries(Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value]))
    return { url, headers: { get: (name) => lower[name.toLowerCase()] || null } }
}

test('newsletter redirects stay off the standalone bind address', () => {
    const previous = process.env.SITE_URL
    process.env.SITE_URL = 'https://store.agenticside.io'
    try {
        const proxied = request('http://0.0.0.0:3000/api/newsletter', {
            'x-forwarded-host': 'store.agenticside.io',
            'x-forwarded-proto': 'https',
        })
        assert.equal(publicOrigin(proxied), 'https://store.agenticside.io')
        assert.equal(publicUrl(proxied, '/?joined=1'), 'https://store.agenticside.io/?joined=1')

        const noForward = request('http://0.0.0.0:3000/api/newsletter')
        assert.equal(publicUrl(noForward, '/?joined=1'), 'https://store.agenticside.io/?joined=1')

        const local = request('http://127.0.0.1:43123/api/newsletter')
        assert.equal(publicUrl(local, '/?joined=1'), 'http://127.0.0.1:43123/?joined=1')
    } finally {
        if (previous == null) delete process.env.SITE_URL
        else process.env.SITE_URL = previous
    }
})

test('forwarded proto must be http or https', () => {
    const previous = process.env.SITE_URL
    delete process.env.SITE_URL
    try {
        const bad = request('http://0.0.0.0:3000/api/newsletter', {
            'x-forwarded-host': 'store.agenticside.io',
            'x-forwarded-proto': 'javascript',
        })
        assert.equal(publicOrigin(bad), '')
        assert.equal(publicUrl(bad, '/?joined=1'), '/?joined=1')
    } finally {
        if (previous == null) delete process.env.SITE_URL
        else process.env.SITE_URL = previous
    }
})

test('same-site checks accept the public host behind the proxy', () => {
    const previous = process.env.SITE_URL
    process.env.SITE_URL = 'https://store.agenticside.io'
    try {
        assert.doesNotThrow(() => assertSameSite(request('http://0.0.0.0:3000/api/checkout', {
            host: '0.0.0.0:3000',
            origin: 'https://store.agenticside.io',
        })))
        assert.throws(() => assertSameSite(request('http://0.0.0.0:3000/api/checkout', {
            host: '0.0.0.0:3000',
            origin: 'https://evil.example',
        })), /Cross-origin/)
        assert.doesNotThrow(() => assertSameSite(request('http://127.0.0.1:43123/api/orders/track', {
            host: '127.0.0.1:43123',
            origin: 'http://127.0.0.1:43123',
        })))
    } finally {
        if (previous == null) delete process.env.SITE_URL
        else process.env.SITE_URL = previous
    }
})
