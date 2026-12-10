'use client'

import { openCartDrawer, setLineQuantity } from '@/lib/features/cart/cartSlice'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-hot-toast'
import { IconCart } from './icons'

// Adds one of each product in a curated set to the cart, then opens the slide-out cart.
// Products that are out of stock, or already at the 99 limit, are skipped and named.
export default function AddBundle({ products = [], label = 'Add all to cart', className = '' }) {
    const dispatch = useDispatch()
    const cartItems = useSelector((state) => state.cart.cartItems)

    const add = () => {
        const skipped = []
        let added = 0
        for (const product of products) {
            const current = cartItems[product.id] || 0
            if (!product.inStock || current >= 99) {
                skipped.push(product.name)
                continue
            }
            dispatch(setLineQuantity({ productId: product.id, quantity: current + 1 }))
            added += 1
        }
        if (skipped.length) toast.error(`Not added: ${skipped.join(', ')}.`)
        if (added > 0) dispatch(openCartDrawer())
    }

    const available = products.some((product) => product.inStock)
    return (
        <button type="button" onClick={add} disabled={!available} className={`btn btn-dark ${className}`}>
            <IconCart size={18} weight="bold" aria-hidden="true" />
            {available ? label : 'Out of stock'}
        </button>
    )
}
