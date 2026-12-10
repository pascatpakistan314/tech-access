import assert from 'node:assert/strict'
import test from 'node:test'
import { sanitizeHtml } from './html.js'
import { formatMoney } from './money.js'
import { jsonError } from './api-error.js'
import { safeInternalPath } from './safe-url.js'
import {
    buildOrderPayload,
    isValidEmail,
    countryCode,
    fetchLiveCatalog,
    mapStoreApiProduct,
    mapWcProduct,
    moneyFromMinor,
    paymentUrlFromOrder,
    stripHtml,
} from './woocommerce.js'

test('stripHtml removes tags and decodes entities', () => {
    assert.equal(stripHtml('<p>Fish &amp; chips</p><script>alert(1)</script>'), 'Fish & chips')
})

test('country codes accept names and ISO codes', () => {
    assert.equal(countryCode('United States'), 'US')
    assert.equal(countryCode('us'), 'US')
    assert.throws(() => countryCode('Atlantis'), /2-letter/)
})

test('store API prices convert from minor units', () => {
    assert.equal(moneyFromMinor('1800', 2), 18)
    const product = mapStoreApiProduct({
        id: 9,
        slug: 'desk-lamp',
        name: '<b>Lamp</b>',
        description: '<p>Warm light</p>',
        prices: { price: '2900', regular_price: '4000', currency_minor_unit: 2 },
        images: [
            { id: 1, src: 'https://storeadmin.agenticside.io/wp-content/uploads/lamp.jpg', alt: 'Lamp front' },
            { id: 2, src: 'https://storeadmin.agenticside.io/wp-content/uploads/lamp-2.jpg' },
            { id: 3, src: 'https://storeadmin.agenticside.io/wp-content/uploads/lamp-3.jpg' },
            { id: 4, src: 'https://storeadmin.agenticside.io/wp-content/uploads/lamp-4.jpg' },
        ],
        categories: [{ name: 'Decoration' }],
        is_in_stock: true,
        is_purchasable: true,
        average_rating: '4.5',
        review_count: 3,
    }, { id: 'agenticside' })
    assert.equal(product.price, 29)
    assert.equal(product.mrp, 40)
    assert.equal(product.name, 'Lamp')
    assert.equal(product.description, 'Warm light')
    assert.equal(product.reviewCount, 3)
    assert.equal(product.slug, 'desk-lamp')
    assert.equal(product.images.length, 4)
    assert.equal(product.images[0].id, '1')
    assert.equal(product.images[0].alt, 'Lamp front')
    assert.equal(product.images[1].alt, 'Lamp photo 2')
    assert.equal(product.metaTitle, 'Lamp')
})

test('rupee prices use en-PK grouping and HTML is sanitized', () => {
    process.env.NEXT_PUBLIC_CURRENCY_SYMBOL = 'Rs'
    assert.equal(formatMoney(9750), 'Rs 9,750')
    assert.equal(formatMoney(29.4), 'Rs 29')
    assert.equal(sanitizeHtml('<p onclick="x">Hi</p><script>alert(1)</script><a href="javascript:alert(1)">bad</a><a href="https://store.agenticside.io/a">ok</a>'), '<p>Hi</p><a>bad</a><a href="https://store.agenticside.io/a" rel="noopener noreferrer">ok</a>')
})

test('wc/v3 product mapping keeps the storefront shape', () => {
    const product = mapWcProduct({
        id: 4,
        name: 'Speaker',
        description: 'Loud',
        price: '29',
        regular_price: '50',
        stock_status: 'instock',
        purchasable: true,
        type: 'simple',
        average_rating: '5',
        rating_count: 2,
        date_created: '2026-01-01T00:00:00',
        categories: [{ name: 'Speakers' }],
        images: [{ src: 'https://storeadmin.agenticside.io/wp-content/uploads/speaker.jpg' }],
    }, [{
        id: 1,
        product_id: 4,
        rating: 5,
        review: 'Great',
        reviewer: 'Ada',
        reviewer_avatar_urls: { '48': 'https://secure.gravatar.com/avatar/ada' },
        date_created: '2026-02-01T00:00:00',
    }], { id: 'agenticside', name: 'AgenticSide Store' })
    assert.equal(product.id, '4')
    assert.equal(product.price, 29)
    assert.equal(product.mrp, 50)
    assert.equal(product.rating[0].user.name, 'Ada')
    assert.equal(product.store.name, 'AgenticSide Store')
})

test('a product keeps every WooCommerce category', () => {
    const product = mapStoreApiProduct({
        id: 3,
        slug: 'clip',
        name: 'Clip',
        prices: { price: '100', regular_price: '100', currency_minor_unit: 0 },
        categories: [{ name: 'Tools & Measurement', slug: 'tools-and-measurement' }, { name: 'Mobile & Computer Accessories', slug: 'mobile-and-computer-accessories' }],
        is_in_stock: true,
        is_purchasable: true,
    }, { id: 'agenticside' })
    assert.equal(product.categorySlug, 'tools-and-measurement')
    assert.deepEqual(product.categorySlugs, ['tools-and-measurement', 'mobile-and-computer-accessories'])
})

test('order payload matches the WooCommerce REST create-order shape', () => {
    const payload = buildOrderPayload({
        items: [{ productId: '15', quantity: 2 }],
        address: {
            name: 'Ada Lovelace',
            email: 'ada@example.com',
            street: '1 Analytical Engine',
            city: 'London',
            state: 'LDN',
            zip: 'SW1A',
            country: 'United Kingdom',
            phone: '555',
        },
        paymentMethod: 'COD',
        couponCode: 'OFF10',
    })
    assert.equal(payload.set_paid, false)
    assert.equal(payload.status, 'on-hold')
    assert.equal(payload.payment_method, 'cod')
    assert.equal(payload.billing.email, 'ada@example.com')
    assert.equal(payload.billing.country, 'GB')
    assert.equal(payload.billing.first_name, 'Ada')
    assert.equal(payload.billing.last_name, 'Lovelace')
    assert.deepEqual(payload.line_items, [{ product_id: 15, quantity: 2 }])
    assert.deepEqual(payload.coupon_lines, [{ code: 'OFF10' }])
    assert.equal(payload.shipping.address_1, '1 Analytical Engine')
    assert.equal(payload.shipping_lines, undefined)
})

test('Pakistan shipping uses the Multan postcode band and Safepay gateway id', () => {
    delete process.env.SAFEPAY_GATEWAY_ID
    const multan = buildOrderPayload({
        items: [{ productId: '15', quantity: 1 }],
        address: {
            name: 'Ayesha Khan',
            phone: '03140739800',
            street: 'Street 23',
            city: 'Multan',
            state: 'Multan',
            country: 'Pakistan',
            subtotal: 1500,
        },
        paymentMethod: 'COD',
    })
    assert.equal(multan.billing.postcode, '60000')
    assert.equal(multan.shipping.postcode, '60000')
    assert.equal(multan.billing.state, 'PB')
    assert.deepEqual(multan.shipping_lines, [{ method_id: 'flat_rate', method_title: 'Delivery in Multan', total: '200' }])

    const lahore = buildOrderPayload({
        items: [{ productId: '15', quantity: 1 }],
        address: {
            name: 'Ayesha Khan',
            phone: '03140739800',
            street: 'Mall Road',
            city: 'Lahore',
            state: 'Lahore',
            country: 'Pakistan',
            zip: '60000',
            subtotal: 800,
        },
        paymentMethod: 'CARD',
    })
    assert.equal(lahore.billing.postcode, '54000')
    assert.equal(lahore.payment_method, 'safepay_gateway')
    assert.equal(lahore.status, 'pending')
    assert.deepEqual(lahore.shipping_lines, [{ method_id: 'flat_rate', method_title: 'Delivery across Pakistan', total: '300' }])

    const free = buildOrderPayload({
        items: [{ productId: '15', quantity: 1 }],
        address: {
            name: 'Ayesha Khan',
            phone: '03140739800',
            street: 'Street 23',
            city: 'Other',
            state: 'Pakistan',
            country: 'Pakistan',
            subtotal: 5000,
        },
        paymentMethod: 'COD',
    })
    assert.equal(free.billing.postcode, '')
    assert.deepEqual(free.shipping_lines, [{ method_id: 'free_shipping', method_title: 'Free delivery', total: '0' }])
})

test('payment URLs must stay on the WooCommerce origin', () => {
    const url = paymentUrlFromOrder({
        id: 8,
        order_key: 'wc_order_abc',
    }, 'https://storeadmin.agenticside.io')
    assert.equal(url, 'https://storeadmin.agenticside.io/checkout/order-pay/8/?pay_for_order=true&key=wc_order_abc')
    assert.throws(() => paymentUrlFromOrder({
        payment_url: 'https://evil.example/checkout',
    }, 'https://storeadmin.agenticside.io'), /not on the WooCommerce site/)
})

test('cross-origin errors stay 403 and WooCommerce auth failures do not', async () => {
    const blocked = jsonError(Object.assign(new Error('Cross-origin checkout is not allowed.'), { status: 403 }))
    assert.equal(blocked.status, 403)
    assert.equal((await blocked.json()).error, 'Cross-origin checkout is not allowed.')
    const upstream = jsonError(Object.assign(new Error('Sorry, you cannot list resources.'), { status: 401, source: 'woocommerce' }))
    assert.equal(upstream.status, 502)
    assert.match((await upstream.json()).error, /API keys/)
})

test('nextUrl cannot leave the site', () => {
    assert.equal(safeInternalPath('/cart'), '/cart')
    assert.equal(safeInternalPath('https://evil.example'), null)
    assert.equal(safeInternalPath('//evil.example'), null)
    assert.equal(safeInternalPath('/%2F%2Fevil.example'), null)
})

test('live Store API responds and REST v3 stays locked', async () => {
    const base = 'https://storeadmin.agenticside.io'
    const products = await fetch(`${base}/wp-json/wc/store/v1/products?per_page=5`)
    assert.equal(products.status, 200)
    const body = await products.json()
    assert.ok(Array.isArray(body))
    const locked = await fetch(`${base}/wp-json/wc/v3/products?per_page=1`)
    assert.equal(locked.status, 401)
    const lockedBody = await locked.json()
    assert.match(lockedBody.code, /woocommerce_rest/)

    process.env.MOCK_DATA = '0'
    process.env.WC_URL = base
    delete process.env.WC_CONSUMER_KEY
    delete process.env.WC_CONSUMER_SECRET
    const catalog = await fetchLiveCatalog()
    assert.equal(catalog.source, 'woocommerce-store-api')
    assert.ok(catalog.products.length >= 1)
    assert.ok(catalog.categories.length >= 1)
    assert.equal(typeof catalog.products[0].slug, 'string')
    assert.equal(typeof catalog.products[0].price, 'number')
    assert.ok(catalog.products[0].metaTitle)
})

test('blank billing email is left out of the order payload; bad emails are rejected kindly', () => {
    const address = { name: 'Ali Khan', street: 'Street 23', city: 'Multan', state: 'PB', zip: '60000', country: 'Pakistan', phone: '03140739800' }
    const blank = buildOrderPayload({ items: [{ productId: '66', quantity: 1 }], address: { ...address, email: '  ' }, paymentMethod: 'COD' })
    assert.equal('email' in blank.billing, false)
    assert.equal(blank.billing.phone, '03140739800')
    const ok = buildOrderPayload({ items: [{ productId: '66', quantity: 1 }], address: { ...address, email: 'ali@example.com' }, paymentMethod: 'COD' })
    assert.equal(ok.billing.email, 'ali@example.com')
    assert.throws(
        () => buildOrderPayload({ items: [{ productId: '66', quantity: 1 }], address: { ...address, email: 'ali@' }, paymentMethod: 'COD' }),
        /Please enter a valid email address/,
    )
    assert.equal(isValidEmail('ali@example.com'), true)
    assert.equal(isValidEmail('ali@example'), false)
})
