'use client'

import { getSite, isValidPkPhone, shippingQuote } from '@/config/site'
import { clearCart } from '@/lib/features/cart/cartSlice'
import { formatMoney } from '@/lib/money'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { IconBadge, IconCard, IconCheckCircle, IconMoney, IconReturns, IconShield, IconWhatsApp } from '@/components/site/icons'
import CartSkeleton from '@/components/site/CartSkeleton'
import PaymentBadges from '@/components/site/PaymentBadges'
import Image from 'next/image'
import Link from 'next/link'

export default function CheckoutForm({ products }) {
    const site = getSite()
    const router = useRouter()
    const dispatch = useDispatch()
    const cartItems = useSelector((state) => state.cart.cartItems)
    const hydrated = useSelector((state) => state.cart.hydrated)
    const [phone, setPhone] = useState('')
    const [phoneTouched, setPhoneTouched] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [city, setCity] = useState(site.shipping.city)
    const [payment, setPayment] = useState('COD')
    const [error, setError] = useState('')
    const [emailError, setEmailError] = useState('')
    const lines = useMemo(() => Object.entries(cartItems).map(([id, quantity]) => {
        const product = products.find((item) => item.id === id)
        return product ? { ...product, quantity } : null
    }).filter(Boolean), [cartItems, products])
    const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0)
    const quote = shippingQuote(city, subtotal)
    const savings = lines.reduce((sum, line) => sum + Math.max(0, (Number(line.mrp) || 0) - line.price) * line.quantity, 0)
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0)
    // "Delivery in Multan" already names the city; other cities are added in brackets.
    const deliveryLabel = quote.title.toLowerCase().includes(String(city).toLowerCase()) || city === 'Other' ? quote.title : `${quote.title} (${city})`

    const onSubmit = async (event) => {
        event.preventDefault()
        setError('')
        const form = new FormData(event.currentTarget)
        const phone = String(form.get('phone') || '')
        if (!isValidPkPhone(phone)) {
            setPhoneTouched(true)
            setError('Check your phone number: it should be 11 digits starting with 03, like 03001234567.')
            document.getElementById('phone')?.focus()
            return
        }
        const email = String(form.get('email') || '').trim()
        if (email && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(email)) {
            setEmailError('Please enter a valid email address, like name@example.com, or leave it blank.')
            document.getElementById('email')?.focus()
            return
        }
        setEmailError('')
        const address = {
            name: form.get('name'),
            phone,
            email,
            street: form.get('street'),
            city,
            state: quote.state || (city === 'Other' ? 'Pakistan' : city),
            zip: quote.postcode,
            country: 'Pakistan',
            note: form.get('note') || '',
            shippingFee: quote.fee,
            shippingLabel: quote.title,
            subtotal,
        }
        setSubmitting(true)
        const response = await fetch('/api/checkout', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                items: lines.map((line) => ({ productId: line.id, quantity: line.quantity })),
                address,
                paymentMethod: payment,
            }),
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
            setSubmitting(false)
            const message = data.error || 'Could not place the order.'
            if (/email/i.test(message)) setEmailError(message)
            else setError(message)
            return
        }
        sessionStorage.setItem('tech-last-order', JSON.stringify({
            id: data.orderId || 'PREVIEW',
            lines,
            subtotal,
            shipping: quote.fee,
            payment,
            city,
        }))
        if (payment === 'CARD' && data.paymentUrl) {
            window.location.assign(data.paymentUrl)
            return
        }
        dispatch(clearCart())
        router.push(data.next || `/order-confirmation?order=${data.orderId || ''}`)
    }

    const digits = phone.replace(/\D/g, '')
    const phoneOk = isValidPkPhone(phone)
    // Live as the shopper types; it turns red only once they leave the field.
    const phoneHint = !digits.length ? '' : phoneOk ? '' : !'03'.startsWith(digits.slice(0, 2)) ? 'Mobile numbers start with 03.' : digits.length < 11 ? `${11 - digits.length} more ${11 - digits.length === 1 ? 'digit' : 'digits'} needed (11 in total).` : 'That is more than 11 digits.'

    // 1.1: never flash "empty" before the saved cart is read.
    if (!hydrated) return <CartSkeleton title="Checkout" />

    if (!lines.length) {
        return (
            <div className="mx-auto max-w-xl px-4 py-12 text-center sm:px-6">
                <div className="card p-8">
                    <h1 className="page-title">Your cart is empty</h1>
                    <p className="mt-2 text-sm text-body">Add a product to your cart, then come back to check out.</p>
                    <Link href="/shop" className="btn btn-primary mt-5">Continue shopping</Link>
                </div>
            </div>
        )
    }

    const summaryBody = (
        <>
            <ul className="mt-4 space-y-3">
                {lines.map((line) => (
                    <li key={line.id} className="flex items-center gap-3">
                        <span className="relative mint-tile flex size-14 shrink-0 items-center justify-center p-1.5">
                            {line.image ? <Image src={line.image} alt="" width={56} height={56} sizes="56px" className="h-full w-full object-contain" /> : null}
                            <span className="absolute -right-1.5 -top-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-navy px-1 text-[11px] font-semibold text-white">{line.quantity}</span>
                        </span>
                        <span className="min-w-0 flex-1 text-ink">{line.name}</span>
                        <span className="font-medium text-ink">{formatMoney(line.price * line.quantity)}</span>
                    </li>
                ))}
            </ul>
            <div className="mt-4 space-y-1.5 border-t border-line pt-4">
                <p className="flex justify-between"><span>Subtotal</span><span className="text-ink">{formatMoney(subtotal)}</span></p>
                <p className="flex justify-between"><span>{deliveryLabel}</span><span className="text-ink">{quote.fee === 0 ? 'Free' : formatMoney(quote.fee)}</span></p>
            </div>
            <p className="mt-3 flex justify-between border-t border-line pt-3 text-base font-semibold text-ink"><span>Total</span><span>{formatMoney(subtotal + quote.fee)}</span></p>
            {savings > 0 && <p className="mt-2 rounded-thumb bg-sale-soft px-3 py-2 text-xs font-semibold text-sale-ink">You save {formatMoney(savings)} on sale prices in this order.</p>}
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted"><IconCheckCircle size={16} className="text-brandtext" aria-hidden="true" /> Estimated delivery: {quote.days} after confirmation.</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted"><IconShield size={16} className="text-brandtext" aria-hidden="true" /> {site.warrantyLine}.</p>
        </>
    )

    return (
        <div className="mx-auto grid max-w-5xl items-start gap-6 px-4 py-6 sm:px-6 md:grid-cols-[1.25fr_0.9fr] md:gap-8 md:py-10">
            {/* Phones: what is being bought and the total, before the form (folds open on tap). */}
            <details className="card group text-sm text-body md:hidden">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 [&::-webkit-details-marker]:hidden">
                    <span className="font-semibold text-ink">Order summary <span className="font-normal text-muted">· {itemCount} {itemCount === 1 ? 'item' : 'items'}</span></span>
                    <span className="flex items-center gap-2 font-semibold text-ink tabular">{formatMoney(subtotal + quote.fee)} <span className="text-xs font-medium text-brandtext underline group-open:hidden">Show</span><span className="hidden text-xs font-medium text-brandtext underline group-open:inline">Hide</span></span>
                </summary>
                <div className="border-t border-line px-5 pb-5">
                    {summaryBody}
                </div>
            </details>
            <form onSubmit={onSubmit} noValidate className="card grid content-start gap-3 p-5 text-sm sm:p-7">
                <h1 className="page-title">Checkout</h1>
                <p className="-mt-1 text-sm text-muted">Delivery details. We confirm every order on WhatsApp or by phone before dispatch.</p>
                <label htmlFor="name" className="field-label mt-2">Full name</label>
                <input id="name" name="name" required autoComplete="name" className="field" />
                <label htmlFor="phone" className="field-label">Mobile number</label>
                <input id="phone" name="phone" required inputMode="numeric" autoComplete="tel" placeholder="03XXXXXXXXX" maxLength={14} value={phone}
                    onChange={(event) => setPhone(event.target.value.replace(/[^\d\s-]/g, ''))}
                    onBlur={() => setPhoneTouched(true)}
                    aria-invalid={phoneHint && phoneTouched ? 'true' : undefined} aria-describedby="phone-help" className="field" />
                <p id="phone-help" className={`-mt-1 text-xs ${phoneHint ? (phoneTouched ? 'text-danger' : 'text-body') : phoneOk ? 'text-brandtext' : 'text-muted'}`} aria-live="polite">
                    {phoneHint || (phoneOk ? 'Looks good.' : 'Pakistani mobile, 11 digits, for example 03001234567.')}
                </p>
                <label htmlFor="city" className="field-label">City</label>
                <select id="city" value={city} onChange={(event) => setCity(event.target.value)} className="field">
                    {site.cities.map((item) => <option key={item}>{item}</option>)}
                </select>
                <p className="-mt-1 text-xs text-muted">{quote.fee === 0 ? 'Free delivery' : `Delivery ${formatMoney(quote.fee)}`} · {quote.days}</p>
                <label htmlFor="street" className="field-label">Full address</label>
                <textarea id="street" name="street" required rows={3} placeholder="House, street, area and a nearby landmark" className="field" />
                <label htmlFor="note" className="field-label">Order notes (optional)</label>
                <textarea id="note" name="note" rows={2} className="field" />
                <label htmlFor="email" className="field-label">Email (optional, for the receipt)</label>
                <input id="email" name="email" type="text" inputMode="email" autoComplete="email" autoCapitalize="off" spellCheck={false} aria-invalid={emailError ? 'true' : undefined} aria-describedby={emailError ? 'email-error' : undefined} onChange={() => emailError && setEmailError('')} className="field" />
                {emailError && <p id="email-error" role="alert" className="-mt-1 text-sm text-danger">{emailError}</p>}
                <fieldset className="mt-2">
                    <legend className="field-label">Payment</legend>
                    <label className={`mt-2 flex min-h-12 w-full items-center gap-3 rounded-thumb border px-3 text-ink ${payment === 'COD' ? 'border-brand bg-mint' : 'border-line'}`}><input className="h-5 w-5 accent-brand" type="radio" name="pay" checked={payment === 'COD'} onChange={() => setPayment('COD')} /> <IconBadge icon={IconMoney} size={34} iconSize={20} /> Cash on delivery</label>
                    <label className={`mt-2 flex min-h-12 w-full items-center gap-3 rounded-thumb border px-3 text-ink ${payment === 'CARD' ? 'border-brand bg-mint' : 'border-line'}`}><input className="h-5 w-5 accent-brand" type="radio" name="pay" checked={payment === 'CARD'} onChange={() => setPayment('CARD')} /> <IconBadge icon={IconCard} size={34} iconSize={20} /> Card (Visa, Mastercard, Safepay)</label>
                </fieldset>
                {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                <button type="submit" disabled={submitting} className="btn btn-primary mt-2 w-full">{submitting ? 'Placing order…' : `Place order · ${formatMoney(subtotal + quote.fee)}`}</button>
                <ul className="mt-1 grid gap-2 text-xs text-body sm:grid-cols-3" aria-label="Order promises">
                    <li className="flex items-center gap-1.5"><IconMoney size={16} className="shrink-0 text-brandtext" aria-hidden="true" /> Pay cash on delivery</li>
                    <li className="flex items-center gap-1.5"><IconReturns size={16} className="shrink-0 text-brandtext" aria-hidden="true" /> 7-day returns (defective, damaged, wrong)</li>
                    <li className="flex items-center gap-1.5"><IconWhatsApp size={16} className="shrink-0 text-brandtext" /> We confirm every order</li>
                </ul>
                <PaymentBadges className="mt-1" />
            </form>
            <aside className="card hidden h-fit p-5 text-sm text-body sm:p-6 md:sticky md:top-6 md:block" aria-labelledby="summary-title">
                <h2 id="summary-title" className="text-xl font-semibold text-ink">Order summary</h2>
                {summaryBody}
                <Link href="/cart" className="mt-3 inline-flex min-h-11 items-center text-sm text-brandtext underline">Edit cart</Link>
            </aside>
        </div>
    )
}
