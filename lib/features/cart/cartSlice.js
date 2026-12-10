import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        total: 0,
        cartItems: {},
        // false until the saved cart has been read from this browser; screens show a skeleton until then
        hydrated: false,
        drawerOpen: false,
    },
    reducers: {
        addToCart: (state, action) => {
            const { productId } = action.payload
            if (state.cartItems[productId]) {
                state.cartItems[productId]++
            } else {
                state.cartItems[productId] = 1
            }
            state.total += 1
        },
        removeFromCart: (state, action) => {
            const { productId } = action.payload
            if (state.cartItems[productId]) {
                state.cartItems[productId]--
                state.total -= 1
                if (state.cartItems[productId] === 0) {
                    delete state.cartItems[productId]
                }
            }
        },
        deleteItemFromCart: (state, action) => {
            const { productId } = action.payload
            state.total -= state.cartItems[productId] ? state.cartItems[productId] : 0
            delete state.cartItems[productId]
        },
        setLineQuantity: (state, action) => {
            const { productId, quantity } = action.payload
            const next = Number(quantity)
            const previous = state.cartItems[productId] || 0
            if (!Number.isInteger(next) || next <= 0) {
                delete state.cartItems[productId]
                state.total -= previous
                return
            }
            const capped = Math.min(99, next)
            state.cartItems[productId] = capped
            state.total += capped - previous
        },
        clearCart: (state) => {
            state.cartItems = {}
            state.total = 0
        },
        openCartDrawer: (state) => {
            state.drawerOpen = true
        },
        closeCartDrawer: (state) => {
            state.drawerOpen = false
        },
        hydrateCart: (state, action) => {
            state.hydrated = true
            const items = action.payload?.cartItems
            if (!items || typeof items !== 'object') return
            const clean = {}
            let total = 0
            for (const [id, qty] of Object.entries(items)) {
                const count = Number(qty)
                if (typeof id === 'string' && id.length > 0 && id.length < 64 && Number.isInteger(count) && count > 0 && count <= 99) {
                    clean[id] = count
                    total += count
                }
            }
            state.cartItems = clean
            state.total = total
        },
    }
})

export const { addToCart, removeFromCart, clearCart, deleteItemFromCart, hydrateCart, setLineQuantity, openCartDrawer, closeCartDrawer } = cartSlice.actions

export default cartSlice.reducer
