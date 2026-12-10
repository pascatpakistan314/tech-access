'use client'

import { useEffect, useRef, useState } from 'react'

export default function TrackForm() {
    const [order, setOrder] = useState(null)
    const [error, setError] = useState('')
    const idRef = useRef(null)
    useEffect(() => {
        const fromLink = new URLSearchParams(window.location.search).get('order')
        if (fromLink && idRef.current && !idRef.current.value) idRef.current.value = fromLink.replace(/\D/g, '')
    }, [])
    const onSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setOrder(null)
        const form = new FormData(event.currentTarget)
        const response = await fetch('/api/orders/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: form.get('id'), phone: form.get('phone'), email: form.get('email') }),
        })
        const data = await response.json()
        if (!response.ok) {
            setError(data.error || 'Order not found.')
            return
        }
        setOrder(data.order)
    }
    return (
        <div className="card mt-6 p-6">
            <form onSubmit={onSubmit} className="grid gap-3 text-sm">
                <label htmlFor="track-id" className="field-label">Order number</label>
                <input ref={idRef} id="track-id" name="id" required inputMode="numeric" className="field" />
                <label htmlFor="track-phone" className="field-label">Phone</label>
                <input id="track-phone" name="phone" inputMode="numeric" placeholder="03XXXXXXXXX" className="field" />
                <label htmlFor="track-email" className="field-label">Or email</label>
                <input id="track-email" name="email" type="email" className="field" />
                <button type="submit" className="btn btn-primary mt-2">Look up</button>
            </form>
            {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
            {order && (
                <div className="mt-6 text-sm text-body">
                    <h2 className="text-lg font-semibold text-ink">Order {order.id}</h2>
                    <p className="mt-1">Status: {order.status}</p>
                    <p>Placed: {order.date ? new Date(order.date).toLocaleDateString('en-PK') : 'Unknown'}</p>
                    <ul className="mt-3 list-disc pl-5">
                        {order.items.map((item) => <li key={`${item.name}-${item.quantity}`}>{item.name} × {item.quantity}</li>)}
                    </ul>
                </div>
            )}
        </div>
    )
}
