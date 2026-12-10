'use client'

import { useEffect } from 'react'
import { onCLS, onINP, onLCP, onTTFB } from 'web-vitals'

export default function WebVitals() {
    useEffect(() => {
        const send = (metric) => {
            const body = JSON.stringify({
                name: metric.name,
                value: metric.value,
                rating: metric.rating,
                id: metric.id,
            })
            if (navigator.sendBeacon) {
                navigator.sendBeacon('/api/vitals', new Blob([body], { type: 'application/json' }))
                return
            }
            fetch('/api/vitals', { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(() => {})
        }
        onLCP(send)
        onINP(send)
        onCLS(send)
        onTTFB(send)
    }, [])
    return null
}
