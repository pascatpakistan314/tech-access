import { getSite } from '@/config/site'

export const REVALIDATE_SECONDS = 300

export function isNoIndex() {
    return process.env.SITE_NOINDEX !== '0'
}

export function absoluteUrl(path = '/') {
    const site = getSite()
    if (!path) return site.url
    if (path.startsWith('http://') || path.startsWith('https://')) return path
    return `${site.url}${path.startsWith('/') ? path : `/${path}`}`
}

export function imageSrc(image) {
    if (!image) return ''
    if (typeof image === 'string') return image
    if (typeof image.src === 'string') return image.src
    return image.src || ''
}

export function absoluteImage(image) {
    const src = imageSrc(image)
    const path = typeof src === 'string' ? src : src?.src
    if (!path) return undefined
    return absoluteUrl(path)
}

// Search results cut descriptions near 155 characters, so shorten at a word boundary.
export function tidyDescription(text = '', max = 155) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim()
    if (clean.length <= max) return clean
    const cut = clean.slice(0, max - 1)
    return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length).replace(/[,.;:\s]+$/, '')}…`
}

export function pageMetadata({ title, description, path, image, alt }) {
    const site = getSite()
    const canonical = absoluteUrl(path)
    // Pages without their own photo share the store card, so WhatsApp and social previews always have an image.
    const picture = (image ? absoluteImage(image) : undefined) || absoluteUrl('/og-default.png')
    description = tidyDescription(description)
    return {
        title,
        description,
        alternates: { canonical },
        robots: isNoIndex() ? { index: false, follow: false } : { index: true, follow: true },
        openGraph: {
            title,
            description,
            url: canonical,
            siteName: site.name,
            type: 'website',
            locale: 'en_PK',
            images: picture ? [{ url: picture, alt: alt || title }] : undefined,
        },
        twitter: {
            card: picture ? 'summary_large_image' : 'summary',
            title,
            description,
            images: picture ? [picture] : undefined,
        },
    }
}

export function jsonLdScript(data) {
    return JSON.stringify(data).replace(/</g, '\\u003c')
}
