'use client'

import { getSite, shippingQuote } from '@/config/site'
import Link from 'next/link'
import { IconCheckCircle, IconWhatsApp } from './icons'
import { formatMoney } from '@/lib/money'
import { whatsappLink } from '@/lib/whatsapp'
import { useSyncExternalStore } from 'react'

function readOrder() {
    return sessionStorage.getItem('tech-last-order') || ''
}

function subscribe(callback) {
    window.addEventListener('storage', callback)
    return () => window.removeEventListener('storage', callback)
}

export default function Confirmation({ orderId }) {
    const site = getSite()
    const raw = useSyncExternalStore(subscribe, readOrder, () => '')
    let order = null
    try {
        order = raw ? JSON.parse(raw) : null
    } catch {
        order = null
    }
    const id = orderId || order?.id || ''
    const href = whatsappLink(`Hello ${site.name}, my order number is ${id}.`)
    const subtotal = Number(order?.subtotal) || 0
    const shipping = Number(order?.shipping) || 0
    const days = order?.city ? shippingQuote(order.city, subtotal).days : ''
    return (
        <article className="mx-auto max-w-2xl px-4 py-10 sm:px-6 md:py-14">
            <div className="card p-6 sm:p-8">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-brandtext"><IconCheckCircle size={20} aria-hidden="true" /> Thank you</p>
                <h1 className="page-title mt-2">Order received</h1>
                <p className="mt-3 text-body">Order number: <span className="font-semibold text-ink">{id || 'we will send it on WhatsApp'}</span></p>
                {order?.payment === 'COD' && <p className="mt-2 text-sm text-body">Pay cash when the courier delivers the parcel. We will confirm the order on WhatsApp or by phone before dispatch.</p>}
                {order && (
                    <div className="mt-5 rounded-card bg-mint p-4 text-sm">
                        <ul className="space-y-1">
                            {order.lines?.map((line) => <li key={line.id} className="flex justify-between gap-3"><span>{line.name} × {line.quantity}</span><span>{formatMoney(line.price * line.quantity)}</span></li>)}
                        </ul>
                        <p className="mt-2 flex justify-between border-t border-mint2 pt-2"><span>Delivery to {order.city}</span><span>{shipping === 0 ? 'Free' : formatMoney(shipping)}</span></p>
                        <p className="mt-1 flex justify-between font-semibold text-ink"><span>Total</span><span>{formatMoney(subtotal + shipping)}</span></p>
                        {days && <p className="mt-2 text-xs text-muted">Estimated delivery: {days} after we confirm the order.</p>}
                    </div>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                    <Link href={id ? `/track-order?order=${encodeURIComponent(id)}` : '/track-order'} className="btn btn-primary">Track order</Link>
                    <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-outline"><IconWhatsApp size={18} /> WhatsApp this order</a>
                    <Link href="/shop" className="btn btn-outline">Continue shopping</Link>
                </div>
            </div>
        </article>
    )
}
