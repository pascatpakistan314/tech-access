import { assertSameSite, jsonError } from '@/lib/api-error'
import { getOrderForCustomer, isMockData } from '@/lib/woocommerce'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request) {
    try {
        assertSameSite(request)
        if (isMockData()) {
            throw new Error('Order lookup uses WooCommerce. Turn off MOCK_DATA to search live orders.')
        }
        const body = await request.json()
        const order = await getOrderForCustomer(body?.id, body?.email)
        return Response.json({ order })
    } catch (error) {
        return jsonError(error)
    }
}
