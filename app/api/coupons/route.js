import { couponDummyData } from '@/lib/mock-coupons'
import { assertSameSite, jsonError } from '@/lib/api-error'
import { isMockData, lookupCoupon } from '@/lib/woocommerce'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request) {
    try {
        assertSameSite(request)
        const body = await request.json()
        const code = String(body?.code || '').trim()
        if (isMockData()) {
            const coupon = couponDummyData.find((entry) => entry.code.toLowerCase() === code.toLowerCase())
            if (!coupon || (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now())) {
                return Response.json({ error: 'That coupon is not valid.' }, { status: 404 })
            }
            return Response.json({
                coupon: {
                    code: coupon.code,
                    description: coupon.description,
                    discount: coupon.discount,
                },
            })
        }
        const coupon = await lookupCoupon(code)
        return Response.json({ coupon })
    } catch (error) {
        return jsonError(error)
    }
}
