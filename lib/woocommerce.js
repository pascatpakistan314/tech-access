import { shippingQuote } from '../config/site.js'
import { assertSameOrigin } from './safe-url.js'

const COUNTRY_CODES = {
    us: 'US', usa: 'US', 'united states': 'US', 'united states of america': 'US',
    uk: 'GB', gb: 'GB', 'united kingdom': 'GB', 'great britain': 'GB',
    ca: 'CA', canada: 'CA',
    au: 'AU', australia: 'AU',
    in: 'IN', india: 'IN',
    de: 'DE', germany: 'DE',
    fr: 'FR', france: 'FR',
    nl: 'NL', netherlands: 'NL',
    ie: 'IE', ireland: 'IE',
    nz: 'NZ', 'new zealand': 'NZ',
    sg: 'SG', singapore: 'SG',
    ae: 'AE', 'united arab emirates': 'AE',
    pk: 'PK', pakistan: 'PK',
}

export function isMockData() {
    const value = String(process.env.MOCK_DATA || '').trim().toLowerCase()
    return value === '1' || value === 'true' || value === 'yes'
}

export function wcConfig() {
    const url = String(process.env.WC_URL || '').trim().replace(/\/$/, '')
    const key = String(process.env.WC_CONSUMER_KEY || '').trim()
    const secret = String(process.env.WC_CONSUMER_SECRET || '').trim()
    return { url, key, secret, hasKeys: Boolean(url && key && secret) }
}

export function stripHtml(value) {
    return String(value || '')
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/\s+/g, ' ')
        .trim()
}

export function countryCode(value) {
    const raw = String(value || '').trim()
    if (/^[A-Za-z]{2}$/.test(raw)) return raw.toUpperCase()
    const mapped = COUNTRY_CODES[raw.toLowerCase()]
    if (!mapped) {
        throw new Error('Use a 2-letter country code, such as US.')
    }
    return mapped
}

export function moneyFromMinor(amount, minorUnit = 2) {
    const value = Number(amount)
    if (!Number.isFinite(value)) return 0
    const unit = Number.isFinite(Number(minorUnit)) ? Number(minorUnit) : 2
    return value / (10 ** unit)
}

export function defaultStore() {
    return {
        id: 'agenticside',
        userId: 'agenticside',
        name: 'Tech Accessories',
        description: 'Tech accessories dispatched from Multan.',
        username: 'agenticside',
        address: '',
        status: 'approved',
        isActive: true,
        logo: '/brand/store.webp',
        email: 'ibrahim@agenticside.io',
        contact: '',
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2025-01-01T00:00:00.000Z',
    }
}

function slugify(value) {
    const slug = String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    return slug || 'product'
}

function metaText(product, key) {
    const row = (product?.meta_data || []).find((item) => item?.key === key)
    if (!row || row.value == null) return ''
    return stripHtml(Array.isArray(row.value) ? row.value.join(' ') : row.value)
}

function mapImages(images, name) {
    return (Array.isArray(images) ? images : []).map((image, index) => {
        if (!image) return null
        if (typeof image === 'string') return { id: '', src: image, alt: name }
        const src = image.src || image.thumbnail
        if (!src) return null
        const alt = stripHtml(image.alt || image.name) || `${name}${index ? ` photo ${index + 1}` : ''}`
        return { id: image.id == null ? '' : String(image.id), src, alt }
    }).filter(Boolean)
}

function mapAttributes(attributes) {
    return (Array.isArray(attributes) ? attributes : []).map((attribute) => ({
        name: stripHtml(attribute?.name),
        options: (attribute?.options || attribute?.terms || []).map((option) => stripHtml(typeof option === 'string' ? option : option?.name)).filter(Boolean),
    })).filter((attribute) => attribute.name && attribute.options.length)
}

function mapBrands(brands) {
    return (Array.isArray(brands) ? brands : []).map((brand) => ({
        id: String(brand?.id || ''),
        name: stripHtml(brand?.name),
        slug: brand?.slug || slugify(brand?.name),
    })).filter((brand) => brand.name && brand.slug)
}

function brandsFromAttributes(attributes) {
    const brand = (Array.isArray(attributes) ? attributes : []).find((attribute) => /brand/i.test(String(attribute?.name || '')))
    if (!brand) return []
    return mapBrands((brand.options || brand.terms || []).map((option) => (
        typeof option === 'string' ? { name: option, slug: slugify(option) } : option
    )))
}

function mapTags(tags) {
    return (Array.isArray(tags) ? tags : []).map((tag) => ({
        id: String(tag.id || ''),
        name: stripHtml(tag.name),
        slug: tag.slug || slugify(tag.name),
    })).filter((tag) => tag.name)
}

function mapAllCategories(categories) {
    const list = (Array.isArray(categories) ? categories : [])
        .filter((category) => category?.slug && category.slug !== 'uncategorized')
        .map((category) => ({
            id: String(category.id || ''),
            name: stripHtml(category.name) || 'Shop',
            slug: category.slug || slugify(category.name),
        }))
    return list.length ? list : [{ id: '', name: 'Shop', slug: 'shop' }]
}

export function mapCategoryRecord(category) {
    const name = stripHtml(category?.name) || 'Shop'
    const image = category?.image?.src ? { src: category.image.src, alt: stripHtml(category.image.alt) || name } : null
    return {
        id: String(category?.id || ''),
        name,
        slug: category?.slug || slugify(name),
        description: stripHtml(category?.description),
        descriptionHtml: String(category?.description || ''),
        count: Number(category?.count) || 0,
        parent: Number(category?.parent) || 0,
        image,
    }
}

export function mapReview(review) {
    return {
        id: String(review.id),
        rating: Number(review.rating) || 0,
        review: stripHtml(review.review),
        user: {
            name: stripHtml(review.reviewer) || 'Customer',
            image: review.reviewer_avatar_urls?.['48'] || review.reviewer_avatar_urls?.['96'] || '/brand/store.webp',
        },
        productId: String(review.product_id),
        createdAt: review.date_created || review.date_created_gmt || new Date(0).toISOString(),
    }
}

function withSeo(product, name, plain, shortPlain) {
    const metaTitle = metaText(product, '_as_meta_title')
    const metaDescription = metaText(product, '_as_meta_description')
    return {
        metaTitle: metaTitle || name,
        metaDescription: metaDescription || shortPlain || plain.slice(0, 160),
    }
}

export function mapWcProduct(product, reviews, store) {
    const price = Number(product.price || product.regular_price || 0)
    const regular = Number(product.regular_price || product.price || 0)
    const name = stripHtml(product.name)
    const plain = stripHtml(product.description) || stripHtml(product.short_description)
    const shortPlain = stripHtml(product.short_description)
    const categories = mapAllCategories(product.categories)
    const category = categories[0]
    const productReviews = (reviews || []).filter((review) => String(review.product_id ?? review.productId) === String(product.id))
        .map((review) => (review.user ? review : mapReview(review)))
    return {
        id: String(product.id),
        slug: product.slug || slugify(name),
        name,
        description: plain,
        descriptionHtml: String(product.description || ''),
        shortHtml: String(product.short_description || ''),
        mrp: regular || price,
        price: price || regular,
        currency: 'PKR',
        images: mapImages(product.images, name),
        category,
        categoryName: category.name,
        categorySlug: category.slug,
        categorySlugs: categories.map((item) => item.slug),
        tags: mapTags(product.tags),
        attributes: mapAttributes(product.attributes),
        brands: mapBrands(product.brands).length ? mapBrands(product.brands) : brandsFromAttributes(product.attributes),
        totalSales: Number(product.total_sales) || 0,
        stockQuantity: product.manage_stock && product.stock_quantity != null ? Number(product.stock_quantity) : null,
        relatedIds: [...(product.upsell_ids || []), ...(product.cross_sell_ids || []), ...(product.related_ids || [])].map(String),
        storeId: store?.id || '',
        inStock: product.stock_status !== 'outofstock' && product.purchasable !== false,
        store,
        rating: productReviews,
        averageRating: Number(product.average_rating) || 0,
        reviewCount: Number(product.rating_count) || productReviews.length,
        ...withSeo(product, name, plain, shortPlain),
        createdAt: product.date_created || new Date(0).toISOString(),
        updatedAt: product.date_modified || product.date_created || new Date(0).toISOString(),
        type: product.type || 'simple',
        featured: Boolean(product.featured),
    }
}

export function mapStoreApiProduct(product, store) {
    const minor = product.prices?.currency_minor_unit
    const price = moneyFromMinor(product.prices?.price, minor)
    const regular = moneyFromMinor(product.prices?.regular_price || product.prices?.price, minor)
    const name = stripHtml(product.name)
    const plain = stripHtml(product.description) || stripHtml(product.short_description)
    const shortPlain = stripHtml(product.short_description)
    const categories = mapAllCategories(product.categories)
    const category = categories[0]
    return {
        id: String(product.id),
        slug: product.slug || slugify(name),
        name,
        description: plain,
        descriptionHtml: String(product.description || ''),
        shortHtml: String(product.short_description || ''),
        mrp: regular || price,
        price: price || regular,
        currency: product.prices?.currency_code || 'PKR',
        images: mapImages(product.images, name),
        category,
        categoryName: category.name,
        categorySlug: category.slug,
        categorySlugs: categories.map((item) => item.slug),
        tags: mapTags(product.tags),
        attributes: mapAttributes(product.attributes),
        brands: mapBrands(product.brands).length ? mapBrands(product.brands) : brandsFromAttributes(product.attributes),
        totalSales: Number(product.total_sales) || 0,
        // The Store API only reports a number when stock is low (WooCommerce's low-stock threshold).
        stockQuantity: product.low_stock_remaining != null ? Number(product.low_stock_remaining) : null,
        relatedIds: [],
        storeId: store?.id || '',
        inStock: Boolean(product.is_in_stock) && product.is_purchasable !== false,
        store,
        rating: [],
        averageRating: Number(product.average_rating) || 0,
        reviewCount: Number(product.review_count) || 0,
        ...withSeo(product, name, plain, shortPlain),
        createdAt: new Date(0).toISOString(),
        updatedAt: new Date(0).toISOString(),
        type: product.type || 'simple',
        featured: false,
    }
}

export function isValidEmail(value) {
    const email = String(value ?? '').trim()
    return email.length <= 254 && /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(email)
}

export function assertAddress(input) {
    const address = {}
    const fields = ['name', 'street', 'city', 'state', 'phone']
    if (!input || typeof input !== 'object') throw new Error('Add an address first.')
    for (const field of fields) {
        const value = String(input[field] ?? '').trim()
        if (!value || value.length > 160) throw new Error('Check the address and try again.')
        address[field] = value
    }
    address.email = String(input.email ?? '').trim()
    address.zip = String(input.zip ?? '').trim()
    if (address.zip.length > 20) throw new Error('Check the postal code and try again.')
    if (address.email && !isValidEmail(address.email)) throw new Error('Please enter a valid email address, like name@example.com, or leave it blank.')
    address.country = countryCode(String(input.country || 'Pakistan').trim() || 'Pakistan')
    return address
}

function splitName(name) {
    const parts = name.trim().split(/\s+/)
    return {
        first_name: parts[0] || name,
        last_name: parts.slice(1).join(' '),
    }
}

export function buildOrderPayload({ items, address, paymentMethod, couponCode }) {
    const shippingAddress = assertAddress(address)
    const quote = address.subtotal == null ? null : shippingQuote(shippingAddress.city, address.subtotal)
    const { first_name, last_name } = splitName(shippingAddress.name)
    const location = {
        first_name,
        last_name,
        address_1: shippingAddress.street,
        city: shippingAddress.city,
        state: quote?.state || shippingAddress.state,
        postcode: quote ? quote.postcode : shippingAddress.zip,
        country: shippingAddress.country,
    }
    const payload = {
        status: 'pending',
        set_paid: false,
        // WooCommerce rejects an empty billing email, so leave it out when the buyer skipped it.
        billing: { ...location, ...(shippingAddress.email ? { email: shippingAddress.email } : {}), phone: shippingAddress.phone },
        shipping: location,
        line_items: items.map((item) => ({
            product_id: Number(item.productId),
            quantity: Number(item.quantity),
        })),
    }
    if (paymentMethod === 'COD') {
        payload.payment_method = 'cod'
        payload.payment_method_title = 'Cash on delivery'
        payload.status = 'on-hold'
    }
    if (paymentMethod === 'CARD') {
        payload.payment_method = process.env.SAFEPAY_GATEWAY_ID || 'safepay_gateway'
        payload.payment_method_title = 'Card (Safepay)'
        payload.status = 'pending'
    }
    if (address.note) payload.customer_note = address.note
    if (quote) {
        payload.shipping_lines = [{
            method_id: quote.methodId,
            method_title: quote.title,
            total: String(quote.fee),
        }]
    }
    if (couponCode) payload.coupon_lines = [{ code: String(couponCode) }]
    return payload
}

export function paymentUrlFromOrder(order, wcUrl) {
    const base = new URL(wcUrl)
    let payment = order?.payment_url
    if (!payment && order?.id && order?.order_key) {
        payment = `${base.origin}/checkout/order-pay/${order.id}/?pay_for_order=true&key=${encodeURIComponent(order.order_key)}`
    }
    if (!payment) throw new Error('WooCommerce did not return a payment URL.')
    return assertSameOrigin(payment, base.origin)
}

async function readJson(response) {
    const text = await response.text()
    if (!text) return null
    try {
        return JSON.parse(text)
    } catch {
        return { message: text.slice(0, 180) }
    }
}

function fail(response, data) {
    const message = stripHtml(data?.message) || `WooCommerce request failed (${response.status}).`
    const error = new Error(message)
    error.status = response.status
    error.source = 'woocommerce'
    throw error
}

export async function wcFetch(path, { method = 'GET', query = {}, body } = {}) {
    const { url, key, secret, hasKeys } = wcConfig()
    if (!hasKeys) throw new Error('WooCommerce API keys are not configured.')
    const endpoint = new URL(`/wp-json/wc/v3/${String(path).replace(/^\//, '')}`, url)
    for (const [keyName, keyValue] of Object.entries(query)) {
        if (keyValue !== undefined && keyValue !== null && keyValue !== '') {
            endpoint.searchParams.set(keyName, String(keyValue))
        }
    }
    let response
    try {
        response = await fetch(endpoint, {
            method,
            headers: {
                Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`,
                Accept: 'application/json',
                ...(body ? { 'Content-Type': 'application/json' } : {}),
            },
            body: body ? JSON.stringify(body) : undefined,
            ...(method === 'GET' ? { next: { revalidate: 300 } } : { cache: 'no-store' }),
            signal: AbortSignal.timeout(8000),
        })
    } catch (error) {
        if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
            throw new Error('The store took too long to respond.')
        }
        throw error
    }
    const data = await readJson(response)
    if (!response.ok) fail(response, data)
    return {
        data,
        totalPages: Number(response.headers.get('x-wp-totalpages') || 1),
    }
}

async function publicGet(pathname, query = {}) {
    const { url } = wcConfig()
    if (!url) throw new Error('Set WC_URL to the WordPress site, or set MOCK_DATA=1 to preview the catalog.')
    const endpoint = new URL(pathname, url)
    for (const [keyName, keyValue] of Object.entries(query)) {
        endpoint.searchParams.set(keyName, String(keyValue))
    }
    let response
    try {
        response = await fetch(endpoint, {
            headers: { Accept: 'application/json' },
            next: { revalidate: 300 },
            signal: AbortSignal.timeout(8000),
        })
    } catch (error) {
        if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
            throw new Error('The store took too long to respond.')
        }
        throw error
    }
    const data = await readJson(response)
    if (!response.ok) fail(response, data)
    return {
        data,
        totalPages: Number(response.headers.get('x-wp-totalpages') || 1),
    }
}

const MAX_CATALOG_PAGES = 2
const CATALOG_PER_PAGE = 100

async function collectPages(loadPage) {
    const all = []
    for (let page = 1; page <= MAX_CATALOG_PAGES; page += 1) {
        const { data, totalPages } = await loadPage(page)
        if (Array.isArray(data)) all.push(...data)
        if (page >= totalPages) break
    }
    return all
}

export async function fetchLiveCatalog() {
    const { url, hasKeys } = wcConfig()
    if (!url) {
        throw new Error('Set WC_URL to the WordPress site, or set MOCK_DATA=1 to preview the catalog.')
    }
    const store = defaultStore()
    if (hasKeys) {
        const [products, categories] = await Promise.all([
            collectPages((page) => wcFetch('products', { query: { per_page: CATALOG_PER_PAGE, page, status: 'publish', orderby: 'date', order: 'desc', _fields: 'id,name,slug,type,featured,description,short_description,price,regular_price,images,categories,tags,brands,attributes,stock_status,purchasable,manage_stock,stock_quantity,average_rating,rating_count,total_sales,date_created,date_modified,meta_data,upsell_ids,cross_sell_ids,related_ids' } })),
            collectPages((page) => wcFetch('products/categories', { query: { per_page: CATALOG_PER_PAGE, page, hide_empty: true, _fields: 'id,name,slug,description,count,image,parent' } })),
        ])
        return {
            source: 'woocommerce',
            store,
            products: products
                .filter((product) => product.type === 'simple' || product.type === 'external')
                .map((product) => mapWcProduct(product, [], store)),
            categories: categories
                .filter((category) => category.slug !== 'uncategorized')
                .map(mapCategoryRecord),
        }
    }
    const [products, categories] = await Promise.all([
        collectPages((page) => publicGet('/wp-json/wc/store/v1/products', { per_page: CATALOG_PER_PAGE, page, orderby: 'date', order: 'desc', _fields: 'id,name,slug,type,description,short_description,prices,images,categories,tags,brands,attributes,is_in_stock,is_purchasable,low_stock_remaining,average_rating,review_count' })),
        collectPages((page) => publicGet('/wp-json/wc/store/v1/products/categories', { per_page: CATALOG_PER_PAGE, page, _fields: 'id,name,slug,description,count,image,parent' })),
    ])
    return {
        source: 'woocommerce-store-api',
        store,
        products: products.map((product) => mapStoreApiProduct(product, store)),
        categories: categories
            .filter((category) => category.slug && category.slug !== 'uncategorized' && Number(category.count) > 0)
            .map(mapCategoryRecord),
    }
}

export function normalizeCartItems(items) {
    if (!Array.isArray(items) || items.length < 1 || items.length > 50) {
        throw new Error('Add between 1 and 50 products.')
    }
    return items.map((item) => {
        const productId = String(item?.productId || '')
        const quantity = Number(item?.quantity)
        if (!/^\d+$/.test(productId)) throw new Error('Invalid product.')
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new Error('Invalid quantity.')
        return { productId, quantity }
    })
}

export async function createWooOrder({ items, address, paymentMethod, couponCode }) {
    const normalized = normalizeCartItems(items)
    let subtotal = 0
    for (const item of normalized) {
        const { data: product } = await wcFetch(`products/${item.productId}`)
        if (!product || product.status !== 'publish' || product.type !== 'simple') {
            throw new Error('A product in your cart is no longer available.')
        }
        if (product.purchasable === false || product.stock_status === 'outofstock') {
            throw new Error(`${stripHtml(product.name) || 'A product'} is out of stock.`)
        }
        if (product.manage_stock && product.stock_quantity != null && item.quantity > Number(product.stock_quantity)) {
            throw new Error(`Only ${product.stock_quantity} of ${stripHtml(product.name)} left.`)
        }
        subtotal += (Number(product.price) || 0) * item.quantity
    }
    const payload = buildOrderPayload({
        items: normalized,
        address: { ...address, subtotal },
        paymentMethod,
        couponCode: couponCode ? String(couponCode).trim() : '',
    })
    const { data: order } = await wcFetch('orders', { method: 'POST', body: payload })
    const paymentUrl = paymentMethod === 'CARD' ? paymentUrlFromOrder(order, wcConfig().url) : ''
    return { orderId: order.id, paymentUrl }
}

export async function lookupCoupon(code) {
    const clean = String(code || '').trim()
    if (!/^[A-Za-z0-9_-]{2,40}$/.test(clean)) throw new Error('Enter a valid coupon code.')
    const { data } = await wcFetch('coupons', { query: { code: clean } })
    const coupon = Array.isArray(data) ? data.find((entry) => String(entry.code).toLowerCase() === clean.toLowerCase()) : null
    if (!coupon) {
        const error = new Error('That coupon is not valid.')
        error.status = 404
        throw error
    }
    if (coupon.date_expires && new Date(coupon.date_expires).getTime() < Date.now()) {
        throw new Error('That coupon has expired.')
    }
    const amount = Number(coupon.amount) || 0
    if (coupon.discount_type === 'percent') {
        return { code: coupon.code, description: stripHtml(coupon.description) || `${amount}% off`, discount: amount }
    }
    return {
        code: coupon.code,
        description: stripHtml(coupon.description) || `${amount} off`,
        discount: 0,
        fixed: amount,
    }
}

export function mapWcOrder(order) {
    return {
        id: String(order.id),
        total: Number(order.total) || 0,
        status: String(order.status || 'pending').toUpperCase(),
        createdAt: order.date_created || new Date().toISOString(),
        address: {
            name: [order.billing?.first_name, order.billing?.last_name].filter(Boolean).join(' ') || 'Customer',
            street: order.billing?.address_1 || '',
            city: order.billing?.city || '',
            state: order.billing?.state || '',
            zip: order.billing?.postcode || '',
            country: order.billing?.country || '',
            phone: order.billing?.phone || '',
            email: order.billing?.email || '',
        },
        orderItems: (order.line_items || []).map((item) => ({
            quantity: Number(item.quantity) || 1,
            price: Number(item.price) || ((Number(item.total) || 0) / (Number(item.quantity) || 1)),
            product: {
                id: String(item.product_id),
                name: stripHtml(item.name),
                images: item.image?.src ? [item.image.src] : ['/brand/store.webp'],
            },
        })),
    }
}

export async function getOrderForCustomer(orderId, email) {
    if (!/^\d+$/.test(String(orderId || ''))) throw new Error('Enter the order number.')
    const normalizedEmail = String(email || '').trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new Error('Enter the email used at checkout.')
    const { data } = await wcFetch(`orders/${orderId}`)
    const billingEmail = String(data?.billing?.email || '').trim().toLowerCase()
    if (!billingEmail || billingEmail !== normalizedEmail) {
        const error = new Error('No order matched that number and email.')
        error.status = 404
        throw error
    }
    return mapWcOrder(data)
}
