'use client'

import Counter from '@/components/Counter'
import TrustStrip from '@/components/site/TrustStrip'
import CartSkeleton from '@/components/site/CartSkeleton'
import AddToCart from '@/components/site/AddToCart'
import { getSite } from '@/config/site'
import { pickAddons } from '@/lib/addons'
import { deleteItemFromCart } from '@/lib/features/cart/cartSlice'
import { imageAlt, mediaSrc } from '@/lib/media'
import { formatMoney } from '@/lib/money'
import { IconTrash } from './icons'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'

const OrderSummary = dynamic(() => import('@/components/OrderSummary'))
import { useDispatch, useSelector } from 'react-redux'
import { useSyncExternalStore } from 'react'

const subscribeNever = () => () => {}

export default function CartScreen({ products }) {
    const { cartItems, hydrated } = useSelector((state) => state.cart)
    // The server always renders the skeleton. Render the same thing on the browser's first pass,
    // then switch to the real cart, so React never has to throw the server HTML away.
    const mounted = useSyncExternalStore(subscribeNever, () => true, () => false)
    const dispatch = useDispatch()
    const site = getSite()
    const lines = Object.entries(cartItems).map(([id, quantity]) => {
        const product = products.find((item) => item.id === id)
        return product ? { ...product, quantity } : null
    }).filter(Boolean)
    const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
    // Real savings against the regular price, only where WooCommerce has a sale price.
    const savings = lines.reduce((sum, line) => sum + Math.max(0, (Number(line.mrp) || 0) - line.price) * line.quantity, 0)
    const remaining = Math.max(0, site.shipping.freeOver - total)
    const addons = pickAddons(products, lines.map((line) => line.id), { limit: 4, maxPrice: 1000 })

    // 1.1: never show the empty state before the saved cart has been read.
    if (!hydrated || !mounted) return <CartSkeleton />

    if (!lines.length) {
        const popular = pickAddons(products, [], { limit: 4, maxPrice: Infinity })
        return (
            <>
                <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
                    <div className="card mx-auto max-w-xl p-8 text-center">
                        <h1 className="page-title">Your cart is empty</h1>
                        <p className="mt-2 text-sm text-body">Browse the shop, or message us on WhatsApp and we will help you choose.</p>
                        <div className="mt-5 flex flex-wrap justify-center gap-3">
                            <Link href="/shop" className="btn btn-primary">Continue shopping</Link>
                            <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">Ask on WhatsApp</a>
                        </div>
                    </div>
                    {popular.length > 0 && (
                        <section className="mt-10">
                            <h2 className="text-xl font-semibold text-ink">You might like</h2>
                            <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                                {popular.map((item) => <AddonTile key={item.id} item={item} />)}
                            </ul>
                        </section>
                    )}
                </div>
                <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6"><TrustStrip variant="card" /></div>
            </>
        )
    }

    return (
        <>
        <div className="mx-auto max-w-7xl px-4 py-6 pb-36 sm:px-6 md:py-8 md:pb-8">
            <h1 className="page-title">Your cart</h1>
            <p className="mt-1 text-sm text-muted">{lines.length} {lines.length === 1 ? 'product' : 'products'}</p>
            <ul className="mt-6 space-y-3 md:hidden">
                {lines.map((item) => (
                    <li key={item.id} className="card p-3">
                        <Link href={`/product/${item.slug}`} className="flex items-center gap-3">
                            <span className="mint-tile flex size-16 shrink-0 items-center justify-center">
                                {mediaSrc(item.images?.[0]) ? <Image src={mediaSrc(item.images[0])} alt={imageAlt(item.images[0], item.name)} width={64} height={64} sizes="64px" className="h-12 w-auto object-contain" /> : null}
                            </span>
                            <span className="min-w-0">
                                <span className="line-clamp-2 block font-medium text-ink">{item.name}</span>
                                <span className="text-xs text-muted">{item.categoryName}</span>
                            </span>
                        </Link>
                        <div className="mt-3 flex items-center justify-between gap-3">
                            <Counter productId={item.id} />
                            <span className="text-sm font-semibold">{formatMoney(item.price * item.quantity)}</span>
                            <button type="button" onClick={() => dispatch(deleteItemFromCart({ productId: item.id }))} className="btn-icon text-muted hover:bg-mint hover:text-danger" aria-label={`Remove ${item.name}`}>
                                <IconTrash size={20} aria-hidden="true" />
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
            <div data-sticky-bar="true" className="fixed left-0 right-0 z-30 border-t border-line bg-white p-3 md:hidden" style={{ bottom: 'var(--nav-h)' }}>
                <div className="flex items-center gap-3">
                    <p className="shrink-0 leading-tight">
                        <span className="block text-xs text-muted">Subtotal</span>
                        <span className="block text-base font-bold text-ink tabular">{formatMoney(total)}</span>
                        {savings > 0 && <span className="block text-xs font-semibold text-sale-ink">You save {formatMoney(savings)}</span>}
                    </p>
                    <a href="/checkout" className="btn btn-primary min-w-0 flex-1">Checkout</a>
                </div>
            </div>
            <div className="mt-8 hidden items-start gap-8 md:flex lg:flex-row">
                <table className="w-full text-sm text-body">
                    <caption className="sr-only">Products in your cart</caption>
                    <thead>
                        <tr className="text-left">
                            <th scope="col" className="py-2">Product</th>
                            <th scope="col" className="py-2">Quantity</th>
                            <th scope="col" className="py-2">Total</th>
                            <th scope="col" className="py-2"><span className="sr-only">Remove</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {lines.map((item) => (
                            <tr key={item.id} className="border-t border-line">
                                <td className="py-4">
                                    <Link href={`/product/${item.slug}`} className="flex items-center gap-3">
                                        <span className="mint-tile flex size-16 items-center justify-center">
                                            {mediaSrc(item.images?.[0]) ? <Image src={mediaSrc(item.images[0])} alt={imageAlt(item.images[0], item.name)} width={64} height={64} sizes="64px" className="h-12 w-auto object-contain" /> : null}
                                        </span>
                                        <span>
                                            <span className="block font-medium text-ink">{item.name}</span>
                                            <span className="text-xs text-muted">{item.categoryName}</span>
                                            <span className="block">{formatMoney(item.price)}</span>
                                        </span>
                                    </Link>
                                </td>
                                <td className="py-4"><Counter productId={item.id} /></td>
                                <td className="py-4">{formatMoney(item.price * item.quantity)}</td>
                                <td className="py-4">
                                    <button type="button" onClick={() => dispatch(deleteItemFromCart({ productId: item.id }))} className="btn-icon text-muted hover:bg-mint hover:text-danger" aria-label={`Remove ${item.name}`}>
                                        <IconTrash size={20} aria-hidden="true" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <OrderSummary totalPrice={total} items={lines} savings={savings} />
            </div>
            <div className="mt-6 md:hidden">
                <OrderSummary totalPrice={total} items={lines} savings={savings} />
            </div>
            {addons.length > 0 && (
                <section className="mt-10" aria-labelledby="addons-title">
                    <h2 id="addons-title" className="text-xl font-semibold text-ink">{remaining > 0 ? `Add ${formatMoney(remaining)} more for free delivery` : 'You might also need'}</h2>
                    <p className="mt-1 text-sm text-muted">In-stock picks at {formatMoney(1000)} or less.</p>
                    <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                        {addons.map((item) => <AddonTile key={item.id} item={item} />)}
                    </ul>
                </section>
            )}
        </div>
        <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6"><TrustStrip variant="card" /></div>
        </>
    )
}

function AddonTile({ item }) {
    const src = mediaSrc(item.images?.[0])
    return (
        <li className="product-card flex h-full flex-col p-3">
            <Link href={`/product/${item.slug}`} className="flex flex-1 flex-col">
                <span className="mint-tile flex aspect-square items-center justify-center p-3">
                    {src ? <Image src={src} alt={imageAlt(item.images[0], item.name)} width={200} height={200} sizes="160px" className="h-4/5 w-4/5 object-contain" /> : null}
                </span>
                <span className="mt-2 line-clamp-2 text-sm font-medium text-ink">{item.name}</span>
                <span className="mt-1 text-sm font-bold text-brandtext">{formatMoney(item.price)}</span>
            </Link>
            <AddToCart product={item} variant="card" />
        </li>
    )
}
