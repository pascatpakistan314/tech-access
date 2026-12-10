import { assertSameSite, jsonError } from '@/lib/api-error'
import { wcConfig, wcFetch } from '@/lib/woocommerce'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const hits = new Map()
const WINDOW_MS = 10 * 60 * 1000
const LIMIT = 5
const SAVED = 'Thanks. Your review was submitted and will appear after approval.'
// WooCommerce requires reviewer_email. When a customer leaves it blank we send this
// placeholder (no mailbox, never matches an order) so the review is not marked verified.
const NO_EMAIL = 'no-email@store.agenticside.io'

function clientKey(request) {
    const forwarded = request.headers.get('x-forwarded-for') || ''
    return forwarded.split(',')[0].trim() || 'local'
}

function limited(key) {
    const now = Date.now()
    const recent = (hits.get(key) || []).filter((time) => now - time < WINDOW_MS)
    if (recent.length >= LIMIT) {
        hits.set(key, recent)
        return true
    }
    recent.push(now)
    hits.set(key, recent)
    return false
}

export async function POST(request) {
    try {
        assertSameSite(request)
        const body = await request.json().catch(() => ({}))
        if (String(body.company || '').trim()) {
            return Response.json({ message: SAVED })
        }
        if (limited(clientKey(request))) {
            return Response.json({ error: 'Please wait a few minutes before sending another review.' }, { status: 429 })
        }
        if (!wcConfig().hasKeys) {
            return Response.json({ error: 'Reviews are sent to the store when API keys are configured. You can also message us on WhatsApp.' }, { status: 503 })
        }
        const rating = Number(body.rating)
        const name = String(body.name || '').trim()
        const email = String(body.email || '').trim()
        const review = String(body.review || '').trim()
        if (!/^\d+$/.test(String(body.productId || ''))) throw new Error('Choose a product first.')
        if (name.length < 2 || name.length > 80) throw new Error('Enter your name.')
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email, or leave it blank.')
        if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error('Choose a rating from 1 to 5.')
        if (review.length < 8 || review.length > 2000) throw new Error('Write a short comment (at least 8 characters).')
        await wcFetch('products/reviews', {
            method: 'POST',
            body: {
                product_id: Number(body.productId),
                review,
                reviewer: name,
                reviewer_email: email || NO_EMAIL,
                rating,
                status: 'hold',
            },
        })
        return Response.json({ message: SAVED })
    } catch (error) {
        return jsonError(error)
    }
}
