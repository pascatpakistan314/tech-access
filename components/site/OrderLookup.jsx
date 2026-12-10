'use client'

import { formatMoney } from '@/lib/money'
import { useState } from 'react'

export default function OrderLookup() {
    const [order, setOrder] = useState(null)
    const [error, setError] = useState('')

    const onSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setOrder(null)
        const form = new FormData(event.currentTarget)
        const response = await fetch('/api/orders/lookup', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: form.get('id'), email: form.get('email') }),
        })
        const data = await response.json()
        if (!response.ok) {
            setError(data.error || 'Order not found.')
            return
        }
        setOrder(data.order)
    }

    return (
        <div className="mt-6">
            <form onSubmit={onSubmit} className="flex flex-col gap-3 text-sm">
                <p className="text-body">Enter the order number and the email used at checkout.</p>
                <label htmlFor="order-id" className="field-label">Order number</label>
                <input id="order-id" name="id" required inputMode="numeric" className="field" />
                <label htmlFor="order-email" className="field-label">Email</label>
                <input id="order-email" name="email" type="email" required className="field" />
                <button type="submit" className="btn btn-primary mt-2">Look up order</button>
            </form>
            {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
            {order && (
                <div className="mt-6 rounded-card border border-line p-4 text-sm">
                    <h2 className="text-lg font-semibold text-ink">Order {order.id}</h2>
                    <p className="mt-1 text-body">{order.status} · {formatMoney(order.total)}</p>
                    <ul className="mt-3 space-y-1">
                        {order.orderItems.map((item) => (
                            <li key={`${item.product.id}-${item.quantity}`}>{item.product.name} × {item.quantity}</li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}
