'use client'

import { useState } from 'react'

export default function PriceFields({ minBound = 0, maxBound = 0, min = '', max = '' }) {
    const floor = Number(minBound) || 0
    const ceiling = Math.max(floor + 1, Number(maxBound) || 0)
    const [low, setLow] = useState(min === '' ? floor : Number(min))
    const [high, setHigh] = useState(max === '' ? ceiling : Number(max))
    const setLowValue = (value) => setLow(Math.min(Number(value) || 0, high))
    const setHighValue = (value) => setHigh(Math.max(Number(value) || 0, low))
    return (
        <div>
            <p className="text-sm font-semibold text-ink">Filter by price</p>
            <div className="mt-3 grid gap-2">
                <label className="text-xs text-muted" htmlFor="price-min-range">Minimum Rs {low.toLocaleString('en-PK')}</label>
                <input id="price-min-range" type="range" min={floor} max={ceiling} value={Math.min(low, ceiling)} onChange={(event) => setLowValue(event.target.value)} className="min-h-11 w-full" />
                <label className="text-xs text-muted" htmlFor="price-max-range">Maximum Rs {high.toLocaleString('en-PK')}</label>
                <input id="price-max-range" type="range" min={floor} max={ceiling} value={Math.min(high, ceiling)} onChange={(event) => setHighValue(event.target.value)} className="min-h-11 w-full" />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
                <label className="text-xs text-muted">Min
                    <input name="min" inputMode="numeric" value={low} onChange={(event) => setLowValue(event.target.value)} className="field mt-1 text-sm" />
                </label>
                <label className="text-xs text-muted">Max
                    <input name="max" inputMode="numeric" value={high} onChange={(event) => setHighValue(event.target.value)} className="field mt-1 text-sm" />
                </label>
            </div>
        </div>
    )
}
