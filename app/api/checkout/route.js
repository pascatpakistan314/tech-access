import { assertSameSite, jsonError } from '@/lib/api-error'
import { isValidPkPhone } from '@/config/site'
import { createWooOrder, isMockData, wcConfig } from '@/lib/woocommerce'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request) {
    try {
        assertSameSite(request)
        const body = await request.json()
        if (!isValidPkPhone(body.address?.phone)) throw new Error('Enter a Pakistani mobile number, 03 followed by 9 digits.')
        const paymentMethod = body.paymentMethod === 'CARD' ? 'CARD' : 'COD'
        if (isMockData()) {
            if (!Array.isArray(body?.items) || body.items.length < 1) {
                throw new Error('Your cart is empty.')
            }
            return Response.json({
                ok: true,
                mock: true,
                orderId: 'PREVIEW',
                next: '/order-confirmation?order=PREVIEW',
            })
        }
        if (!wcConfig().hasKeys) {
            throw new Error('Checkout needs WC_CONSUMER_KEY and WC_CONSUMER_SECRET on the server.')
        }
        let order
        try {
            order = await createWooOrder({
            items: body.items,
            address: body.address,
            paymentMethod,
            couponCode: body.couponCode || '',
        })
        } catch (error) {
            // Never show raw WooCommerce messages (e.g. "Invalid parameter(s): billing") to shoppers.
            if (error?.source === 'woocommerce' && error.status >= 400 && error.status < 500 && error.status !== 401 && error.status !== 403) {
                const friendly = /email/i.test(error.message)
                    ? 'Please enter a valid email address, like name@example.com, or leave it blank.'
                    : 'We could not place your order. Please check your details and try again, or order on WhatsApp.'
                throw Object.assign(new Error(friendly), { status: 400 })
            }
            throw error
        }
        return Response.json({
            ok: true,
            orderId: order.orderId,
            paymentUrl: paymentMethod === 'CARD' ? order.paymentUrl : undefined,
            next: paymentMethod === 'COD' ? `/order-confirmation?order=${order.orderId}` : undefined,
        })
    } catch (error) {
        return jsonError(error)
    }
}
