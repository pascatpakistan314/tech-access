// Real add-on picks for the cart and drawer: in-stock products at or under a price cap that are not
// already in the cart. Ordered by real orders (total_sales), then newest. Nothing is invented.
export function pickAddons(products = [], cartIds = [], { limit = 3, maxPrice = 1000 } = {}) {
    const inCart = new Set(cartIds.map(String))
    return products
        .filter((product) => product.inStock && product.price > 0 && product.price <= maxPrice && !inCart.has(String(product.id)))
        .sort((a, b) => (Number(b.totalSales) || 0) - (Number(a.totalSales) || 0)
            || String(b.createdAt || '').localeCompare(String(a.createdAt || ''))
            || a.price - b.price)
        .slice(0, limit)
}
