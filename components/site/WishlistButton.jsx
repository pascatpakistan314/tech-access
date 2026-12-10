'use client'

import { useEffect, useState } from 'react'
import { IconHeart } from './icons'

const KEY = 'tech-wishlist'

export function readWishlist() {
    if (typeof window === 'undefined') return []
    try {
        const parsed = JSON.parse(localStorage.getItem(KEY) || '[]')
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

export function toggleWishlist(id) {
    const current = readWishlist()
    const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    localStorage.setItem(KEY, JSON.stringify(next))
    window.dispatchEvent(new Event('wishlist-change'))
    return next
}

export default function WishlistButton({ id, name, compact = false }) {
    const [saved, setSaved] = useState(false)
    useEffect(() => {
        const sync = () => setSaved(readWishlist().includes(id))
        sync()
        window.addEventListener('wishlist-change', sync)
        return () => window.removeEventListener('wishlist-change', sync)
    }, [id])
    return (
        <button
            type="button"
            aria-pressed={saved}
            aria-label={saved ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
            onClick={() => toggleWishlist(id)}
            className={compact
                ? 'btn-icon border border-line bg-white text-body shadow-sm hover:text-brandtext'
                : 'btn-icon border border-line-strong bg-white text-ink hover:border-brand'}
        >
            <IconHeart size={20} weight={saved ? 'fill' : 'duotone'} className={saved ? 'text-brandtext' : ''} />
        </button>
    )
}
