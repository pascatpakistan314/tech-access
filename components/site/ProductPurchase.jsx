'use client'

import AddToCart from '@/components/site/AddToCart'
import WishlistButton from '@/components/site/WishlistButton'
import { getSite } from '@/config/site'
import { formatMoney } from '@/lib/money'
import { productWhatsapp } from '@/lib/whatsapp'
import { deliveryWindow, formatDay } from '@/lib/delivery'
import Link from 'next/link'
import { IconBadge, IconCheck, IconMinus, IconMoney, IconPlus, IconReturns, IconShield, IconTruck, IconWhatsApp } from './icons'
import { useEffect, useState, useSyncExternalStore } from 'react'

const noop = () => () => {}
const yes = () => true
const no = () => false
import { useSelector } from 'react-redux'

export default function ProductPurchase({ product, url, bullets = [] }) {
    const site = getSite()
    const [quantity, setQuantity] = useState(1)
    const [showSticky, setShowSticky] = useState(false)
    const [city, setCity] = useState(site.shipping.city)
    // Dates only after hydration, so server and browser HTML match.
    const mounted = useSyncExternalStore(noop, yes, no)
    const estimate = mounted ? deliveryWindow(city, new Date(), site.shipping.city) : null
    const fee = product.price * quantity >= site.shipping.freeOver ? 0 : (city === site.shipping.city ? site.shipping.multan : site.shipping.pakistan)
    const inCart = useSelector((state) => state.cart.cartItems[product.id] || 0)
    useEffect(() => {
        const update = () => {
            const price = document.querySelector('[data-product-price]')
            if (!price) return
            const rect = price.getBoundingClientRect()
            setShowSticky(rect.bottom < 64)
        }
        update()
        window.addEventListener('scroll', update, { passive: true })
        window.addEventListener('resize', update)
        return () => {
            window.removeEventListener('scroll', update)
            window.removeEventListener('resize', update)
        }
    }, [])
    const message = productWhatsapp({
        name: product.name,
        variation: 'Standard',
        quantity,
        price: product.price * quantity,
        url,
    })
    // 2.3: shipping shown once, as three tiles in one row.
    const cards = [
        { icon: IconTruck, title: 'Nationwide delivery', text: `${formatMoney(site.shipping.multan)} Multan · ${formatMoney(site.shipping.pakistan)} others · free over ${formatMoney(site.shipping.freeOver)}` },
        { icon: IconMoney, title: 'Cash on delivery', text: 'Pay when the parcel arrives' },
        { icon: IconReturns, title: '7-day returns', text: 'Defective, damaged or wrong items' },
    ]
    return (
        <div className="pb-28 md:pb-0">
            <div className="mt-4 flex items-center gap-3">
                <span className="text-sm font-medium text-ink">Quantity</span>
                <div className="inline-flex items-center rounded-full border border-line-strong">
                    <button type="button" aria-label="Decrease quantity" className="inline-flex h-11 w-11 items-center justify-center" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><IconMinus size={16} weight="bold" /></button>
                    <span className="w-8 text-center text-sm" aria-live="polite">{quantity}</span>
                    <button type="button" aria-label="Increase quantity" className="inline-flex h-11 w-11 items-center justify-center" onClick={() => setQuantity((value) => Math.min(99, value + 1))}><IconPlus size={16} weight="bold" /></button>
                </div>
                <WishlistButton id={product.id} name={product.name} />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <AddToCart product={product} quantity={quantity} variant="buy" showPrice />
                <AddToCart product={product} quantity={quantity} variant="now" />
                <a href={message} target="_blank" rel="noopener noreferrer" className="btn btn-outline sm:col-span-2">
                    <IconWhatsApp size={20} /> Order on WhatsApp
                </a>
            </div>
            {bullets.length > 0 && (
                <ul className="mt-4 space-y-2">
                    {bullets.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-ink">
                            <IconCheck className="mt-0.5 shrink-0 text-brandtext" size={16} weight="bold" />
                            <span>{item}</span>
                        </li>
                    ))}
                </ul>
            )}
            <div className="mt-4 rounded-card border border-line p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="flex items-center gap-2 text-sm font-semibold text-ink"><IconTruck size={18} className="text-brandtext" aria-hidden="true" /> Delivery estimate</p>
                    <label className="flex items-center gap-2 text-xs text-muted">
                        <span>City</span>
                        <select value={city} onChange={(event) => setCity(event.target.value)} className="h-9 rounded-full border border-line-strong bg-white px-3 text-sm text-ink">
                            {site.cities.filter((item) => item !== 'Other').map((item) => <option key={item}>{item}</option>)}
                            <option value="Other">Other city</option>
                        </select>
                    </label>
                </div>
                <p className="mt-2 text-sm text-body" aria-live="polite">
                    {estimate ? <>Order today, arrives <span className="font-semibold text-ink">{formatDay(estimate.from)} – {formatDay(estimate.to)}</span></> : <>{city === site.shipping.city ? site.shipping.multanDays : site.shipping.otherDays}</>}
                    {' · '}{fee === 0 ? 'Free delivery' : `Delivery ${formatMoney(fee)}`}
                </p>
                <p className="mt-1 text-xs text-muted">Estimate after we confirm your order. Deliveries run Monday to Saturday.</p>
            </div>
            <ul className="mt-3 grid grid-cols-3 gap-2">
                {cards.map((card) => (
                    <li key={card.title} className="rounded-card bg-mint p-3 text-center sm:text-left">
                        <span className="flex justify-center sm:justify-start"><IconBadge icon={card.icon} size={36} iconSize={20} tone="white" /></span>
                        <p className="mt-2 text-xs font-semibold text-ink sm:text-sm">{card.title}</p>
                        <p className="mt-0.5 hidden text-xs text-muted sm:block">{card.text}</p>
                    </li>
                ))}
            </ul>
            <p className="mt-3 flex items-start gap-2 text-xs text-body"><IconShield size={16} className="mt-0.5 shrink-0 text-brandtext" aria-hidden="true" /> <span>{site.warrantyLine}. <Link href="/warranty" className="text-brandtext underline">Warranty</Link> · <Link href="/returns" className="text-brandtext underline">Returns</Link></span></p>
            {showSticky && <div data-sticky-bar="true" className="fixed left-0 right-0 z-30 border-t border-line bg-white px-4 py-2 md:hidden" style={{ bottom: 'var(--nav-h)' }}>
                <div className="flex items-center gap-2">
                    <p className="shrink-0 leading-tight">
                        <span className="block text-sm font-bold text-ink tabular">{formatMoney(product.price)}</span>
                        {product.mrp > product.price && <span className="block text-xs text-muted line-through"><span className="sr-only">Was </span>{formatMoney(product.mrp)}</span>}
                    </p>
                    <div className="min-w-0 flex-1"><AddToCart product={product} quantity={quantity} variant="buy" /></div>
                    <a href={message} target="_blank" rel="noopener noreferrer" aria-label="Order on WhatsApp" className="btn-icon shrink-0 border border-brand text-brandtext">
                        <IconWhatsApp size={20} />
                    </a>
                </div>
                {inCart > 0 && <a href="/cart" className="mt-1 inline-flex min-h-11 w-full items-center justify-center text-xs text-brandtext underline">View cart ({inCart})</a>}
            </div>}
        </div>
    )
}
