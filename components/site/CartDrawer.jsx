'use client'

import Counter from '@/components/Counter'
import { getSite } from '@/config/site'
import { pickAddons } from '@/lib/addons'
import { closeCartDrawer, deleteItemFromCart, setLineQuantity } from '@/lib/features/cart/cartSlice'
import { formatMoney } from '@/lib/money'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import PaymentBadges from './PaymentBadges'
import { IconCheckCircle, IconClose, IconPlus, IconTrash } from './icons'

// 2.1 Slide-out cart: opens after Add to Cart. Items, quantity, subtotal, free-delivery bar,
// Checkout and View cart, plus up to 3 real add-ons at or under Rs 1,000.
export default function CartDrawer({ products = [] }) {
    const site = getSite()
    const dispatch = useDispatch()
    const pathname = usePathname()
    const { cartItems, drawerOpen } = useSelector((state) => state.cart)
    const panel = useRef(null)
    const lastFocus = useRef(null)
    const lines = Object.entries(cartItems).map(([id, quantity]) => {
        const product = products.find((item) => item.id === id)
        return product ? { ...product, quantity } : null
    }).filter(Boolean)
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
    const remaining = Math.max(0, site.shipping.freeOver - subtotal)
    const progress = Math.min(100, (subtotal / site.shipping.freeOver) * 100)
    const addons = pickAddons(products, lines.map((line) => line.id), { limit: 3, maxPrice: 1000 })
    const close = () => dispatch(closeCartDrawer())

    // Close when the route changes (View cart, Checkout, product links).
    useEffect(() => { dispatch(closeCartDrawer()) }, [pathname, dispatch])

    useEffect(() => {
        if (!drawerOpen) return undefined
        lastFocus.current = document.activeElement
        document.documentElement.dataset.overlayOpen = 'true'
        const previous = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        const onKey = (event) => {
            if (event.key === 'Escape') dispatch(closeCartDrawer())
            if (event.key === 'Tab' && panel.current) {
                const nodes = panel.current.querySelectorAll('a[href], button:not([disabled]), select, input')
                if (!nodes.length) return
                const first = nodes[0]
                const last = nodes[nodes.length - 1]
                if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
                else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
            }
        }
        document.addEventListener('keydown', onKey)
        const timer = window.setTimeout(() => panel.current?.querySelector('[data-drawer-close]')?.focus(), 30)
        return () => {
            window.clearTimeout(timer)
            document.removeEventListener('keydown', onKey)
            document.body.style.overflow = previous
            delete document.documentElement.dataset.overlayOpen
            if (lastFocus.current && typeof lastFocus.current.focus === 'function') lastFocus.current.focus()
        }
    }, [drawerOpen, dispatch])

    const add = (item) => dispatch(setLineQuantity({ productId: item.id, quantity: (cartItems[item.id] || 0) + 1 }))
    const count = lines.reduce((sum, line) => sum + line.quantity, 0)

    return (
        <div className={`cart-drawer ${drawerOpen ? 'is-open' : ''}`} aria-hidden={drawerOpen ? undefined : 'true'} inert={drawerOpen ? undefined : true}>
            <button type="button" tabIndex={-1} aria-label="Close cart" className="cart-drawer-scrim" onClick={close} />
            <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" className="cart-drawer-panel">
                <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
                    <div>
                        <h2 id="cart-drawer-title" className="text-lg font-semibold text-ink">Your cart</h2>
                        <p className="text-xs text-muted">{count} {count === 1 ? 'item' : 'items'}</p>
                    </div>
                    <button type="button" data-drawer-close onClick={close} className="btn-icon text-ink hover:bg-mint" aria-label="Close cart">
                        <IconClose size={20} />
                    </button>
                </header>
                {lines.length > 0 && (
                    <p className="flex items-center gap-2 bg-mint px-5 py-2.5 text-sm font-medium text-brandtext" role="status">
                        <IconCheckCircle size={18} aria-hidden="true" /> Added to your cart
                    </p>
                )}
                <div className="flex-1 overflow-y-auto px-5 py-4">
                    {lines.length === 0 ? (
                        <div className="py-10 text-center">
                            <p className="font-medium text-ink">Your cart is empty.</p>
                            <Link href="/shop" className="btn btn-primary mt-4" onClick={close}>Continue shopping</Link>
                        </div>
                    ) : (
                        <ul className="space-y-4">
                            {lines.map((item) => (
                                <li key={item.id} className="flex gap-3">
                                    <Link href={`/product/${item.slug}`} className="mint-tile flex size-20 shrink-0 items-center justify-center p-2" onClick={close}>
                                        {item.image ? <Image src={item.image} alt={item.name} width={80} height={80} sizes="80px" className="h-full w-full object-contain" /> : null}
                                    </Link>
                                    <div className="min-w-0 flex-1">
                                        <Link href={`/product/${item.slug}`} className="line-clamp-2 text-sm font-medium text-ink hover:text-brandtext" onClick={close}>{item.name}</Link>
                                        <p className="mt-0.5 text-sm font-semibold text-brandtext">{formatMoney(item.price)}</p>
                                        <div className="mt-1 flex items-center justify-between gap-2">
                                            <Counter productId={item.id} />
                                            <button type="button" onClick={() => dispatch(deleteItemFromCart({ productId: item.id }))} className="btn-icon text-muted hover:bg-mint hover:text-danger" aria-label={`Remove ${item.name}`}>
                                                <IconTrash size={18} />
                                            </button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                    {lines.length > 0 && addons.length > 0 && (
                        <section className="mt-6 border-t border-line pt-4" aria-labelledby="drawer-addons">
                            <h3 id="drawer-addons" className="text-sm font-semibold text-ink">{remaining > 0 ? `Add ${formatMoney(remaining)} more for free delivery` : 'Add to your order'}</h3>
                            <ul className="mt-3 space-y-3">
                                {addons.map((item) => (
                                    <li key={item.id} className="flex items-center gap-3">
                                        <span className="mint-tile flex size-14 shrink-0 items-center justify-center p-1.5">
                                            {item.image ? <Image src={item.image} alt="" width={56} height={56} sizes="56px" className="h-full w-full object-contain" /> : null}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="line-clamp-1 block text-sm text-ink">{item.name}</span>
                                            <span className="text-sm font-semibold text-brandtext">{formatMoney(item.price)}</span>
                                        </span>
                                        <button type="button" onClick={() => add(item)} className="btn-icon border border-brand text-brandtext hover:bg-mint" aria-label={`Add ${item.name}`}>
                                            <IconPlus size={18} />
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </div>
                {lines.length > 0 && (
                    <footer className="border-t border-line px-5 py-4">
                        <p className="text-xs text-muted">{remaining === 0 ? 'Your order qualifies for free delivery.' : `Add ${formatMoney(remaining)} more for free delivery.`}</p>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Progress toward free delivery" aria-valuemin={0} aria-valuemax={site.shipping.freeOver} aria-valuenow={Math.min(subtotal, site.shipping.freeOver)}>
                            <div className="h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
                        </div>
                        <p className="mt-3 flex justify-between text-base font-semibold text-ink"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></p>
                        <p className="text-xs text-muted">Delivery is added at checkout: {formatMoney(site.shipping.multan)} Multan, {formatMoney(site.shipping.pakistan)} other cities.</p>
                        <div className="mt-3 grid grid-cols-2 gap-2">
                            <Link href="/cart" className="btn btn-outline" onClick={close}>View cart</Link>
                            <Link href="/checkout" className="btn btn-primary" onClick={close}>Checkout</Link>
                        </div>
                        <PaymentBadges className="mt-3" />
                    </footer>
                )}
            </div>
        </div>
    )
}
