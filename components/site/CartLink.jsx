'use client'

import { IconCart } from './icons'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'

export default function CartLink() {
    const cartCount = useSelector((state) => state.cart.total)
    const [bump, setBump] = useState(false)
    const seen = useRef(null)
    useEffect(() => {
        if (seen.current == null) {
            seen.current = cartCount
            return undefined
        }
        if (seen.current === cartCount) return undefined
        seen.current = cartCount
        setBump(true)
        const timer = setTimeout(() => setBump(false), 350)
        return () => clearTimeout(timer)
    }, [cartCount])
    return (
        <Link href="/cart" aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`} className="relative inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm text-ink hover:bg-mint">
            <IconCart size={20} className={bump ? 'cart-bump' : ''} />
            <span className="hidden md:inline">Cart</span>
            <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs text-white" aria-hidden="true">
                {cartCount}
            </span>
        </Link>
    )
}
