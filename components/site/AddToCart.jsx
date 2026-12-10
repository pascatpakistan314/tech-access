'use client'

import { openCartDrawer, setLineQuantity } from '@/lib/features/cart/cartSlice'
import { IconCart } from './icons'
import { formatMoney } from '@/lib/money'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-hot-toast'

export default function AddToCart({ product, quantity: controlledQuantity, hideQuantity = false, sticky = false, variant = 'default', showPrice = false }) {
    const dispatch = useDispatch()
    const router = useRouter()
    const quantityInCart = useSelector((state) => state.cart.cartItems[product.id] || 0)
    const [ownQuantity, setQuantity] = useState(1)
    const quantity = controlledQuantity || ownQuantity

    const add = () => {
        const room = 99 - quantityInCart
        const adding = Math.min(quantity, room)
        if (adding < 1) {
            toast.error('You already have the maximum quantity in your cart.')
            return
        }
        const previous = quantityInCart
        dispatch(setLineQuantity({ productId: product.id, quantity: previous + adding }))
        if (!product.inStock) {
            dispatch(setLineQuantity({ productId: product.id, quantity: previous }))
            toast.error('This product is out of stock.')
            return
        }
        // 2.1 / 2.2: open the slide-out cart instead of a toast over the top bar.
        dispatch(openCartDrawer())
    }

    // Buy now: put the chosen quantity in the cart (never more than was asked for) and go straight to checkout.
    const buyNow = () => {
        if (!product.inStock) {
            toast.error('This product is out of stock.')
            return
        }
        const target = Math.min(99, Math.max(quantityInCart, quantity))
        if (target !== quantityInCart) dispatch(setLineQuantity({ productId: product.id, quantity: target }))
        router.push('/checkout')
    }

    if (variant === 'now') {
        return (
            <button type="button" onClick={buyNow} disabled={!product.inStock} className="btn btn-dark w-full">
                {product.inStock ? 'Buy now' : 'Out of stock'}
            </button>
        )
    }

    if (variant === 'buy') {
        return (
            <button type="button" onClick={add} disabled={!product.inStock} className="btn btn-primary w-full">
                <IconCart size={16} aria-hidden="true" />
                {product.inStock ? (showPrice && product.price ? `Add to Cart · ${formatMoney(product.price * quantity)}` : 'Add to Cart') : 'Out of stock'}
            </button>
        )
    }

    if (variant === 'card') {
        return (
            <button
                type="button"
                onClick={add}
                disabled={!product.inStock}
                aria-label={product.inStock ? `Add ${product.name || 'product'} to cart` : 'Out of stock'}
                title={product.inStock ? 'Add to Cart' : 'Out of stock'}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand text-sm font-semibold xl:w-auto xl:px-4 text-white shadow-[0_8px_16px_-8px_rgba(21,128,61,0.9)] transition-[transform,background-color] hover:bg-navy active:scale-95 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted disabled:shadow-none"
            >
                <IconCart size={20} weight="bold" aria-hidden="true" />
                <span className="hidden xl:inline" aria-hidden="true">Add</span>
            </button>
        )
    }

    return (
        <div className={sticky ? 'flex items-center justify-between gap-3' : 'mt-6 flex flex-col gap-3'}>
            {!hideQuantity && (
                <>
                    <label htmlFor="qty" className="text-sm font-medium text-ink">Quantity</label>
                    <input id="qty" type="number" min={1} max={99} value={quantity} onChange={(event) => setQuantity(Math.min(99, Math.max(1, Number(event.target.value) || 1)))} className="w-24 rounded border border-line-strong px-3 py-2" />
                </>
            )}
            {sticky && <p className="text-sm font-semibold text-ink">{product.name}</p>}
            <button type="button" onClick={add} disabled={!product.inStock} className="btn btn-primary">
                <IconCart size={16} aria-hidden="true" />
                {product.inStock ? 'Add to Cart' : 'Out of stock'}
            </button>
            {quantityInCart > 0 && <a href="/cart" className="text-sm text-brandtext underline">View cart ({quantityInCart})</a>}
        </div>
    )
}
