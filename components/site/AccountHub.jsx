'use client'

import { getSite } from '@/config/site'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { IconBadge, IconCart, IconHeart, IconTruck, IconWhatsApp } from './icons'
import { readWishlist } from './WishlistButton'

// 1.2: /account is a real account page, not the wishlist. The store has no sign-up:
// orders are confirmed by phone, so the page links to the things a shopper needs.
export default function AccountHub() {
    const site = getSite()
    const [saved, setSaved] = useState(0)
    const cartCount = useSelector((state) => state.cart.total)
    useEffect(() => {
        const sync = () => setSaved(readWishlist().length)
        sync()
        window.addEventListener('wishlist-change', sync)
        return () => window.removeEventListener('wishlist-change', sync)
    }, [])
    const cards = [
        { href: '/track-order', icon: IconTruck, title: 'Track an order', text: 'Use the order number with the phone or email you gave at checkout.' },
        { href: '/wishlist', icon: IconHeart, title: 'Wishlist', text: saved ? `${saved} saved ${saved === 1 ? 'product' : 'products'} in this browser.` : 'Save products with the heart and find them here.' },
        { href: '/cart', icon: IconCart, title: 'Cart', text: cartCount ? `${cartCount} ${cartCount === 1 ? 'item' : 'items'} waiting.` : 'Your cart is empty.' },
    ]
    return (
        <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 md:py-12">
            <h1 className="page-title">Your account</h1>
            <p className="mt-2 max-w-2xl text-sm text-body">No sign-up needed. We confirm every order by phone or WhatsApp, and your wishlist and cart are kept in this browser.</p>
            <ul className="mt-6 grid gap-4 md:grid-cols-3">
                {cards.map((card) => (
                    <li key={card.href}>
                        <Link href={card.href} className="card lift flex h-full flex-col gap-3 p-5">
                            <IconBadge icon={card.icon} size={44} iconSize={22} />
                            <span className="text-base font-semibold text-ink">{card.title}</span>
                            <span className="text-sm text-body">{card.text}</span>
                        </Link>
                    </li>
                ))}
            </ul>
            <div className="navy-panel mt-6 flex flex-col items-start gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative">
                    <p className="text-lg font-semibold text-white">Need help with an order?</p>
                    <p className="text-sm text-white/90">{site.hours}. Call or WhatsApp {site.phoneDisplay}.</p>
                </div>
                <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-light relative"><IconWhatsApp size={18} /> WhatsApp us</a>
            </div>
        </article>
    )
}
