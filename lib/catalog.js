import { cache } from 'react'
import { withBadgeFacts } from './badges'
import { getMockCatalog } from './mock-catalog'
import { fetchLiveCatalog, isMockData, mapReview, wcConfig, wcFetch } from './woocommerce'

function withCategoryImages(categories, products) {
    return categories.map((category) => {
        if (category.image?.src) return category
        const donor = products.find((product) => product.categorySlug === category.slug && product.images?.[0]?.src)
        return donor ? { ...category, image: donor.images[0] } : category
    })
}

export const getCatalog = cache(async function getCatalog() {
    if (isMockData()) {
        const mock = getMockCatalog()
        return { source: 'mock', products: withBadgeFacts(mock.products), categories: mock.categories, error: null }
    }
    try {
        const live = await fetchLiveCatalog()
        return {
            source: live.source,
            products: withBadgeFacts(live.products),
            categories: withCategoryImages(live.categories || [], live.products),
            error: null,
        }
    } catch (error) {
        return {
            source: 'error',
            products: [],
            categories: [],
            error: error instanceof Error ? error.message : 'The store catalog is unavailable right now.',
        }
    }
})

export const getRecentReviews = cache(async function getRecentReviews() {
    if (isMockData() || !wcConfig().hasKeys) return []
    try {
        const { data } = await wcFetch('products/reviews', {
            query: {
                per_page: 6,
                status: 'approved',
                orderby: 'date',
                order: 'desc',
                _fields: 'id,product_id,review,rating,reviewer,date_created',
            },
        })
        return (Array.isArray(data) ? data : []).map(mapReview).filter((review) => review.rating > 0 && review.review)
    } catch {
        return []
    }
})

export async function getProduct(slugOrId) {
    const catalog = await getCatalog()
    const key = String(slugOrId || '')
    return catalog.products.find((product) => product.slug === key || product.id === key) || null
}

export const getReviewsForProduct = cache(async function getReviewsForProduct(productId) {
    if (isMockData() || !wcConfig().hasKeys) return []
    try {
        const { data } = await wcFetch('products/reviews', {
            query: {
                product: productId,
                per_page: 20,
                status: 'approved',
                _fields: 'id,product_id,review,rating,reviewer,reviewer_avatar_urls,date_created',
            },
        })
        return (Array.isArray(data) ? data : []).map(mapReview)
    } catch {
        return []
    }
})
