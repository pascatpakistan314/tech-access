'use client'

import { IconHeart } from './icons'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { readWishlist } from './WishlistButton'

export default function WishlistLink() {
    const [count, setCount] = useState(0)
    useEffect(() => {
        const sync = () => setCount(readWishlist().length)
        sync()
        window.addEventListener('wishlist-change', sync)
        return () => window.removeEventListener('wishlist-change', sync)
    }, [])
    return (
        <Link href="/wishlist" aria-label={count > 0 ? `Wishlist, ${count} saved` : 'Wishlist'} className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm text-ink hover:bg-mint">
            <IconHeart size={20} />
            <span className="hidden lg:inline">Wishlist</span>
            {count > 0 && <span className="text-xs text-brandtext">{count}</span>}
        </Link>
    )
}
