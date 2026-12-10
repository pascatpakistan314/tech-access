'use client'

import ProductCard from '@/components/site/ProductCard'
import { useEffect, useState } from 'react'
import { readWishlist } from './WishlistButton'

export default function WishlistScreen({ products }) {
    const [saved, setSaved] = useState([])
    useEffect(() => {
        const sync = () => setSaved(readWishlist())
        sync()
        window.addEventListener('wishlist-change', sync)
        return () => window.removeEventListener('wishlist-change', sync)
    }, [])
    const items = products.filter((product) => saved.includes(product.id))
    return (
        <article className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
            <h1 className="page-title">Wishlist</h1>
            {!items.length && <p className="mt-4 text-body">You have not saved any products yet. Use the heart on a product to keep it here, in this browser.</p>}
            {items.length === 1 && (
                <div className="mt-6 max-w-sm">
                    <ProductCard product={items[0]} headingLevel={2} />
                </div>
            )}
            {items.length > 1 && (
                <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
                    {items.map((product) => <ProductCard key={product.id} product={product} headingLevel={2} />)}
                </div>
            )}
        </article>
    )
}
