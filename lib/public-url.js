import { safeInternalPath } from './safe-url.js'

function firstHeader(value) {
    if (!value) return ''
    return String(value).split(',')[0].trim()
}

function isUnroutableHost(host) {
    const hostname = String(host || '').replace(/^\[|\]$/g, '').split(':')[0].toLowerCase()
    return hostname === '0.0.0.0' || hostname === '::' || hostname === ''
}

function isHostHeader(host) {
    return host.length > 0 && host.length <= 253 && !/[\s/@\\]/.test(host)
}

export function siteOrigin() {
    const raw = process.env.SITE_URL
    if (!raw) return ''
    try {
        const url = new URL(raw)
        if (url.protocol !== 'http:' && url.protocol !== 'https:') return ''
        return url.origin
    } catch {
        return ''
    }
}

function forwardedOrigin(request) {
    const host = firstHeader(request.headers.get('x-forwarded-host'))
    if (!isHostHeader(host) || isUnroutableHost(host)) return ''
    const proto = firstHeader(request.headers.get('x-forwarded-proto')) || 'https'
    if (proto !== 'http' && proto !== 'https') return ''
    return `${proto}://${host}`
}

function routableRequestOrigin(request) {
    try {
        const url = new URL(request.url)
        if (isUnroutableHost(url.hostname)) return ''
        return url.origin
    } catch {
        return ''
    }
}

// Prefer the host the browser used. Fall back to the proxy's forwarded host, then SITE_URL.
// 0.0.0.0 is the standalone server's bind address and must never become a redirect target.
export function publicOrigin(request) {
    const fromRequest = routableRequestOrigin(request)
    if (fromRequest) return fromRequest
    return forwardedOrigin(request) || siteOrigin()
}

export function safeRedirectPath(path) {
    const value = String(path || '/')
    const splitAt = value.indexOf('?')
    const pathname = splitAt === -1 ? value : value.slice(0, splitAt)
    const query = splitAt === -1 ? '' : value.slice(splitAt)
    const safe = safeInternalPath(pathname)
    if (!safe) return '/'
    if (query && !/^\?[A-Za-z0-9_=&%.-]*$/.test(query)) return safe
    return `${safe}${query}`
}

export function publicUrl(request, path) {
    const safe = safeRedirectPath(path)
    const origin = publicOrigin(request)
    if (!origin) return safe
    return new URL(safe, origin).toString()
}

export function redirectTo(request, path, status = 303) {
    return new Response(null, {
        status,
        headers: { Location: publicUrl(request, path) },
    })
}
