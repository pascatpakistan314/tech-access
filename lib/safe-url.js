// Only allow same-site relative paths. Blocks protocol-relative and encoded open redirects.
export function safeInternalPath(value) {
    if (typeof value !== 'string') return null
    let path = value.trim()
    if (!path) return null
    try {
        path = decodeURIComponent(path)
    } catch {
        return null
    }
    if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return null
    if (path.includes('\\') || path.includes('://') || path.includes('\0')) return null
    return path
}

export function assertSameOrigin(candidate, baseUrl) {
    const target = new URL(candidate)
    const base = new URL(baseUrl)
    if (target.origin !== base.origin) {
        throw new Error('Refused a payment URL that is not on the WooCommerce site.')
    }
    return target.toString()
}
