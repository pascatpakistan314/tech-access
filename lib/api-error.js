import { publicOrigin, siteOrigin } from './public-url.js'

function headerHost(value) {
    return String(value || '').split(',')[0].trim()
}

export function jsonError(error) {
    const message = error instanceof Error && error.message
        ? error.message
        : 'The store could not complete that request.'
    if (error?.source === 'woocommerce' && (error.status === 401 || error.status === 403)) {
        return Response.json({ error: 'The store could not authorize the WooCommerce request. Check the API keys.' }, { status: 502 })
    }
    const status = error?.status >= 400 && error.status < 500 ? error.status : 400
    return Response.json({ error: message }, { status })
}

export function assertSameSite(request) {
    const origin = request.headers.get('origin')
    if (!origin) return
    let originHost = ''
    try {
        originHost = new URL(origin).host
    } catch {
        throw Object.assign(new Error('Cross-origin checkout is not allowed.'), { status: 403 })
    }
    const allowed = new Set()
    const host = headerHost(request.headers.get('host'))
    const forwarded = headerHost(request.headers.get('x-forwarded-host'))
    if (host) allowed.add(host)
    if (forwarded) allowed.add(forwarded)
    try {
        const site = siteOrigin()
        if (site) allowed.add(new URL(site).host)
        const seen = publicOrigin(request)
        if (seen) allowed.add(new URL(seen).host)
    } catch {
        // Ignore a bad SITE_URL. The host headers above still apply.
    }
    if (!allowed.has(originHost)) {
        throw Object.assign(new Error('Cross-origin checkout is not allowed.'), { status: 403 })
    }
}
