import { assertSameSite, jsonError } from '@/lib/api-error'
import { normalizePkPhone } from '@/config/site'
import { wcFetch } from '@/lib/woocommerce'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request) {
    try {
        assertSameSite(request)
        const body = await request.json()
        const id = String(body.id || '').trim()
        const email = String(body.email || '').trim().toLowerCase()
        const phone = normalizePkPhone(body.phone || '')
        if (!/^\d+$/.test(id)) throw new Error('Enter the order number.')
        if (!email && !/^03\d{9}$/.test(phone)) throw new Error('Enter the phone or email used on the order.')
        const { data } = await wcFetch(`orders/${id}`)
        const billingEmail = String(data?.billing?.email || '').trim().toLowerCase()
        const billingPhone = normalizePkPhone(data?.billing?.phone || '')
        const emailMatches = email && billingEmail && billingEmail === email
        const phoneMatches = phone && billingPhone && billingPhone === phone
        if (!emailMatches && !phoneMatches) {
            const error = new Error('No order matched those details.')
            error.status = 404
            throw error
        }
        return Response.json({
            order: {
                id: String(data.id),
                status: String(data.status || ''),
                date: data.date_created || '',
                items: (data.line_items || []).map((item) => ({ name: item.name, quantity: item.quantity })),
            },
        })
    } catch (error) {
        return jsonError(error)
    }
}
