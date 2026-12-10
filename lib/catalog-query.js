import { matchesQuery } from './search.js'

export function productInCategory(product, slug) {
    if (!slug) return true
    if (Array.isArray(product.categorySlugs) && product.categorySlugs.length) return product.categorySlugs.includes(slug)
    return product.categorySlug === slug
}

export function queryProducts(products, params = {}) {
    const q = String(params.q || params.search || '').trim()
    const category = String(params.category || '')
    const tag = String(params.tag || '')
    const min = params.min === '' || params.min == null ? null : Number(params.min)
    const max = params.max === '' || params.max == null ? null : Number(params.max)
    const list = products.filter((product) => {
        if (category && !productInCategory(product, category)) return false
        if (tag && !(product.tags || []).some((item) => item.slug === tag)) return false
        if (params.instock === '1' && params.outstock !== '1' && !product.inStock) return false
        if (params.outstock === '1' && params.instock !== '1' && product.inStock) return false
        if (params.brand && !(product.brands || []).some((brand) => brand.slug === params.brand)) return false
        if (q && !matchesQuery(product, q)) return false
        if (min != null && !Number.isNaN(min) && product.price < min) return false
        if (max != null && !Number.isNaN(max) && product.price > max) return false
        return true
    })
    let sort = params.sort || ''
    if (sort === 'popular') sort = 'rating'
    if (!sort && !q) sort = 'best'
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price || a.name.localeCompare(b.name))
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price || a.name.localeCompare(b.name))
    else if (sort === 'rating') list.sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0) || a.name.localeCompare(b.name))
    else if (sort === 'newest') {
        const dated = list.some((product) => product.createdAt && !String(product.createdAt).startsWith('1970'))
        if (dated) list.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)) || a.name.localeCompare(b.name))
    } else if (sort === 'best' && list.some((product) => product.totalSales > 0)) {
        list.sort((a, b) => (b.totalSales || 0) - (a.totalSales || 0) || a.name.localeCompare(b.name))
    } else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name))
    const requested = Number(params.perPage)
    const perPage = requested >= 1 && requested <= 48 ? Math.floor(requested) : 16
    const pages = Math.max(1, Math.ceil(list.length / perPage) || 1)
    const page = Math.min(pages, Math.max(1, Number(params.page) || 1))
    const start = (page - 1) * perPage
    return { items: list.slice(start, start + perPage), total: list.length, page, pages, perPage }
}

export function dealsUnder(products, limitAmount, limit = 8) {
    return products.filter((product) => product.price > 0 && product.price <= limitAmount).slice(0, limit)
}
