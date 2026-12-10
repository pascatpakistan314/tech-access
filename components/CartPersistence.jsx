'use client'

import { hydrateCart } from '@/lib/features/cart/cartSlice'
import { useEffect, useRef } from 'react'
import { useDispatch, useStore } from 'react-redux'

const STORAGE_KEY = 'gocart-cart'

export default function CartPersistence() {
    const dispatch = useDispatch()
    const store = useStore()
    const ready = useRef(false)

    useEffect(() => {
        const unsubscribe = store.subscribe(() => {
            if (!ready.current) return
            const cart = store.getState().cart
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                cartItems: cart.cartItems,
                total: cart.total,
            }))
        })
        let saved = {}
        try {
            const raw = localStorage.getItem(STORAGE_KEY)
            if (raw) saved = JSON.parse(raw)
        } catch {
            localStorage.removeItem(STORAGE_KEY)
        }
        // Always mark the cart as read, even when nothing was saved, so screens can leave the skeleton.
        dispatch(hydrateCart(saved))
        ready.current = true
        return unsubscribe
    }, [dispatch, store])

    return null
}
