'use client'

import { formatMoney } from '@/lib/money'
import { IconSearch } from './icons'
import Image from 'next/image'
import { useId, useRef, useState } from 'react'

export default function SearchForm({ label = 'Search the store' }) {
    const inputId = useId()
    const [value, setValue] = useState('')
    const [suggestions, setSuggestions] = useState([])
    const abortRef = useRef(null)
    const timerRef = useRef(null)

    const onChange = (event) => {
        const next = event.target.value
        setValue(next)
        if (timerRef.current) clearTimeout(timerRef.current)
        if (abortRef.current) abortRef.current.abort()
        const query = next.trim()
        if (query.length < 2) {
            setSuggestions([])
            return
        }
        const controller = new AbortController()
        abortRef.current = controller
        timerRef.current = setTimeout(async () => {
            try {
                const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
                if (!response.ok) return
                const data = await response.json()
                setSuggestions(data.products || [])
            } catch (error) {
                if (error?.name === 'AbortError') return
            }
        }, 300)
    }

    return (
        <form action="/search" method="get" role="search" aria-label={label} className="relative flex h-11 items-center gap-2 rounded-full border border-line bg-[#F3F5F8] pl-4 pr-0.5 focus-within:border-brand focus-within:outline focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-brand">
            <label htmlFor={inputId} className="sr-only">Search products</label>
            <input id={inputId} name="q" type="search" minLength={2} required placeholder="Search products..." value={value} onChange={onChange} className="h-full w-full bg-transparent text-base text-ink outline-none placeholder:text-muted" />
            <button type="submit" aria-label="Search" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                <IconSearch size={20} aria-hidden="true" />
            </button>
            {suggestions.length > 0 && (
                <ul className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-auto rounded-card border border-line bg-white p-2 shadow" role="listbox">
                    {suggestions.map((item) => (
                        <li key={item.id}>
                            <a href={`/product/${item.slug}`} className="flex min-h-11 items-center justify-between gap-3 rounded-thumb px-2 py-2 text-sm hover:bg-mint">
                                <span className="flex min-w-0 items-center gap-2">
                                    {item.image ? <Image src={item.image} alt={item.name} width={40} height={40} className="h-10 w-10 shrink-0 rounded-thumb bg-mint object-contain" /> : <span className="h-10 w-10 shrink-0 rounded-thumb bg-mint" />}
                                    <span className="line-clamp-2 whitespace-normal">{item.name}</span>
                                </span>
                                <span className="shrink-0 font-medium">{formatMoney(item.price)}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </form>
    )
}
