import { productInCategory, queryProducts } from '@/lib/catalog-query'
import { matchesQuery } from '@/lib/search'

export function readListingParams(params = {}) {
    return {
        q: String(params.q || params.search || ''),
        category: String(params.category || ''),
        tag: String(params.tag || ''),
        min: params.min == null ? '' : String(params.min),
        max: params.max == null ? '' : String(params.max),
        sort: String(params.sort || ''),
        instock: params.instock === '1' ? '1' : '',
        outstock: params.outstock === '1' ? '1' : '',
        brand: String(params.brand || ''),
        show: ['16', '24', '32'].includes(String(params.show || '')) ? String(params.show) : '16',
        view: ['large', 'list'].includes(String(params.view || '')) ? String(params.view) : '',
        page: String(params.page || '1'),
    }
}

export function listProducts(products, params) {
    const values = readListingParams(params)
    return { values, result: queryProducts(products, { ...values, perPage: values.show }) }
}

export function scopedProducts(products, { category = '', q = '' } = {}) {
    return products.filter((product) => {
        if (category && !productInCategory(product, category)) return false
        if (q && !matchesQuery(product, q)) return false
        return true
    })
}

export function sidebarCategories(categories, current) {
    const list = categories || []
    if (!current) return list.filter((category) => !Number(category.parent))
    const children = list.filter((category) => String(category.parent) === String(current.id))
    if (children.length) return children
    return list.filter((category) => Number(category.parent || 0) === Number(current.parent || 0))
}

export function brandChoices(products) {
    const map = new Map()
    for (const product of products) {
        for (const brand of product.brands || []) {
            const row = map.get(brand.slug) || { ...brand, count: 0 }
            row.count += 1
            map.set(brand.slug, row)
        }
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
}

export function catalogHasReviews(products) {
    return (products || []).some((product) => (product.reviewCount || 0) > 0)
}

export function categorySuggestions(categories, products, excludeSlug = '', limit = 4) {
    return (categories || [])
        .filter((category) => category.slug && category.slug !== excludeSlug)
        .slice(0, limit)
        .map((category) => {
            const sample = (products || []).find((product) => productInCategory(product, category.slug) && product.images?.[0])
            return {
                slug: category.slug,
                name: category.name,
                image: sample?.images?.[0] || null,
                imageAlt: sample ? `${category.name}: ${sample.name}` : category.name,
            }
        })
}

export function priceBounds(products) {
    const prices = products.map((product) => product.price).filter((price) => Number.isFinite(price) && price > 0)
    if (!prices.length) return { min: 0, max: 0 }
    return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) }
}

export function hrefWith(path, values, page) {
    const query = new URLSearchParams()
    const next = { ...values }
    if (Number(page) > 1) next.page = String(page)
    else delete next.page
    if (next.show === '16') delete next.show
    if (path.startsWith('/category/')) delete next.category
    for (const [key, value] of Object.entries(next)) {
        if (value) query.set(key, value)
    }
    const text = query.toString()
    return text ? `${path}?${text}` : path
}
