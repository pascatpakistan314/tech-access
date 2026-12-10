import cutouts from './cutout-manifest.json'
import { imageSrc } from './seo'

export function mediaSrc(image) {
    const id = image && typeof image === 'object' && image.id != null ? String(image.id) : ''
    if (id && cutouts[id]) return cutouts[id]
    return imageSrc(image)
}

export function imageAlt(image, fallback) {
    if (image && typeof image === 'object' && image.alt) return image.alt
    return fallback || 'Product photo'
}
