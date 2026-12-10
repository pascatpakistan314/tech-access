// Badge rules from the agreed badge set. Every badge states a fact from the catalogue; none is
// decorative. A card shows at most two: one price badge on top and one status badge under it.
//
//   price:  "-15%"           real sale price below the regular price (percent rounded down)
//           "Save Rs 1,000"  same, for items over the free-delivery threshold (rupee saving reads bigger)
//   status: "Out of stock"   not purchasable
//           "Only 4 left"    live stock of 10 or fewer
//           "Bestseller"     among the top 5 by real orders (total_sales > 0)
//           "New"            among the 8 most recently added products
//           "Free delivery"  price at or over the free-delivery threshold
//           "Under Rs 1,000" price at or under the deals price
//           "6-month warranty" a warranty attribute longer than the 7-day checking warranty

import { formatMoney } from './money'

export const LOW_STOCK_AT = 10
const BESTSELLER_COUNT = 5
const NEW_COUNT = 8

const created = (product) => {
    const time = Date.parse(product.createdAt || '')
    return Number.isFinite(time) && time > 0 ? time : 0
}

// Adds isBestseller / isNew to each product once per catalogue load.
export function withBadgeFacts(products = []) {
    const best = new Set(
        products
            .filter((product) => (Number(product.totalSales) || 0) > 0)
            .sort((a, b) => b.totalSales - a.totalSales)
            .slice(0, BESTSELLER_COUNT)
            .map((product) => String(product.id)),
    )
    // Newest by creation date; when the source has no dates, WooCommerce ids still rise as products are added.
    const fresh = new Set(
        [...products]
            .sort((a, b) => created(b) - created(a) || Number(b.id) - Number(a.id))
            .slice(0, NEW_COUNT)
            .map((product) => String(product.id)),
    )
    return products.map((product) => ({
        ...product,
        isBestseller: best.has(String(product.id)),
        isNew: fresh.has(String(product.id)),
    }))
}

export function saleFacts(product) {
    const onSale = product.mrp > product.price && product.price > 0
    if (!onSale) return { onSale: false, saved: 0, percent: 0 }
    const saved = product.mrp - product.price
    return { onSale: true, saved, percent: Math.floor((saved / product.mrp) * 100) }
}

function warrantyLabel(product) {
    const attribute = (product.attributes || []).find((item) => /warranty/i.test(item.name))
    const value = attribute?.options?.[0]
    if (!value || /^(no|none|7[- ]?day)/i.test(value)) return ''
    return /warranty/i.test(value) ? value : `${value} warranty`
}

export function priceBadge(product, site) {
    const { onSale, saved, percent } = saleFacts(product)
    if (!onSale || percent < 1) return null
    if (product.price >= site.shipping.freeOver) return { key: 'save', label: `Save ${formatMoney(saved)}`, tone: 'sale', icon: 'tag' }
    return { key: 'sale', label: `-${percent}%`, tone: 'sale', icon: 'tag' }
}

export function statusBadges(product, site) {
    const list = []
    if (!product.inStock) list.push({ key: 'out', label: 'Out of stock', tone: 'out' })
    if (product.inStock && Number.isFinite(product.stockQuantity) && product.stockQuantity > 0 && product.stockQuantity <= LOW_STOCK_AT) {
        list.push({ key: 'low', label: `Only ${product.stockQuantity} left`, tone: 'low', icon: 'fire' })
    }
    if (product.isBestseller) list.push({ key: 'best', label: 'Bestseller', tone: 'dark', icon: 'star' })
    if (product.isNew) list.push({ key: 'new', label: 'New', tone: 'new', icon: 'sparkle' })
    if (product.inStock && product.price >= site.shipping.freeOver) list.push({ key: 'free', label: 'Free delivery', tone: 'free', icon: 'truck' })
    if (product.inStock && product.price > 0 && product.price <= site.dealsUnder) list.push({ key: 'budget', label: `Under ${formatMoney(site.dealsUnder)}`, tone: 'budget', icon: 'tag' })
    const warranty = warrantyLabel(product)
    if (warranty) list.push({ key: 'warranty', label: warranty, tone: 'warranty', icon: 'shield' })
    return list
}

// Card rule: one price badge on top, one status badge under it.
export function cardBadges(product, site) {
    const price = priceBadge(product, site)
    const status = statusBadges(product, site)[0]
    return [price, status].filter(Boolean)
}
