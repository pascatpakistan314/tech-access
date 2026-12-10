import { pickAddons } from './addons'
import { productInCategory } from './catalog-query'
import { coverProduct } from './category-covers'
import { mediaSrc } from './media'

const PER_CATEGORY = 6

// Slim, client-safe data for the header menus. Everything comes from the catalogue: each category's
// real product count, its first in-stock products with photos (by real orders, then newest), one
// cover photo, and one featured pick at or under the deals price. Nothing is invented.
export function menuData(catalog, dealsUnder = 1000) {
    const products = catalog.products || []
    const slim = (product) => ({
        id: String(product.id),
        slug: product.slug,
        name: product.name,
        price: Number(product.price) || 0,
        mrp: Number(product.mrp) || 0,
        image: mediaSrc(product.images?.[0]) || '',
    })
    const rank = (a, b) => (Number(b.totalSales) || 0) - (Number(a.totalSales) || 0)
        || String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
        || Number(b.id) - Number(a.id)

    const categories = (catalog.categories || []).map((category) => {
        const own = products.filter((product) => productInCategory(product, category.slug))
        const shown = own.filter((product) => product.inStock && mediaSrc(product.images?.[0])).sort(rank).slice(0, PER_CATEGORY)
        const prices = own.map((product) => Number(product.price) || 0).filter((price) => price > 0)
        return {
            slug: category.slug,
            name: category.name,
            // The chosen cover first (same as the home tiles), then the category's own image.
            image: mediaSrc(coverProduct(category.slug, own, (product) => Boolean(mediaSrc(product.images?.[0])))?.images?.[0]) || mediaSrc(category.image) || '',
            count: own.length,
            from: prices.length ? Math.min(...prices) : 0,
            products: shown.map(slim),
        }
    }).filter((category) => category.count > 0)

    const pick = pickAddons(products, [], { limit: 1, maxPrice: dealsUnder })[0]
    const featured = pick ? slim(pick) : null
    return { categories, featured }
}
