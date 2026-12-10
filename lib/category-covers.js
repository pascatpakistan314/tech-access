import { mediaSrc } from './media'

// Preferred cover photo per department (first match wins), so menus and tiles show the clearest
// product. Falls back to an in-stock product with a photo, then any product with a photo.
// Every photo is a real catalogue photo.
export const CATEGORY_COVERS = {
    'mobile-and-computer-accessories': [/foldable laptop stand/i, /bike phone holder/i, /mouse pad/i],
    'car-accessories': [/dash cam/i, /jump starter/i],
    'fans-and-cooling': [/rechargeable table fan/i, /fan/i],
    'audio-and-content-creation': [/bluetooth speaker/i, /earbuds/i],
    'power-and-charging': [/solar power bank/i, /power bank/i],
    'home-safety-and-security': [/baby monitor/i, /cctv/i],
    'lighting': [/emergency light/i, /bulb/i],
    'health-and-personal-care': [/blood pressure/i, /oximeter/i],
    'home-and-kitchen-appliances': [/hot-water tap/i, /mosquito/i],
    'tools-and-measurement': [/tyre inflator/i, /laser/i],
}

const hasPhotoDefault = (product) => Boolean(product && mediaSrc(product.images?.[0]))

// slug: the department; own: that department's products; hasPhoto: optional photo test.
export function coverProduct(slug = '', own = [], hasPhoto = hasPhotoDefault) {
    for (const pattern of CATEGORY_COVERS[slug] || []) {
        const hit = own.find((product) => pattern.test(product.name) && hasPhoto(product))
        if (hit) return hit
    }
    return own.find((product) => product.inStock && hasPhoto(product)) || own.find(hasPhoto) || null
}
