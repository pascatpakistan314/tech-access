'use client'
import { getSite, shippingQuote } from '@/config/site';
import { formatMoney } from '@/lib/money';
import { cartWhatsapp } from '@/lib/whatsapp';
import { IconClose, IconWhatsApp } from '@/components/site/icons';
import PaymentBadges from '@/components/site/PaymentBadges';
import { useState } from 'react'
import toast from 'react-hot-toast';

const OrderSummary = ({ totalPrice, items, savings = 0 }) => {
    const site = getSite();
    const [city, setCity] = useState(site.shipping.city);
    const [couponCodeInput, setCouponCodeInput] = useState('');
    const [coupon, setCoupon] = useState('');

    const discountAmount = coupon
        ? (coupon.fixed ? Number(coupon.fixed) : (Number(coupon.discount) / 100) * totalPrice)
        : 0
    const merchandise = Math.max(0, totalPrice - discountAmount)
    const quote = shippingQuote(city, merchandise)
    const grandTotal = merchandise + quote.fee
    const remaining = Math.max(0, site.shipping.freeOver - merchandise)
    const progress = Math.min(100, site.shipping.freeOver ? (merchandise / site.shipping.freeOver) * 100 : 0)

    const handleCouponCode = async (event) => {
        event.preventDefault();
        const response = await fetch('/api/coupons', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code: couponCodeInput }),
        })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || 'That coupon is not valid.')
        setCoupon(data.coupon)
    }

    return (
        <div className='card w-full max-w-lg p-6 text-sm text-body md:sticky md:top-6 lg:max-w-[360px]'>
            <h2 className='text-xl font-semibold text-ink'>Order summary</h2>
            <label htmlFor="cart-city" className="field-label mt-4 block">Delivery city</label>
            <select id="cart-city" value={city} onChange={(event) => setCity(event.target.value)} className="field mt-1">
                {site.cities.map((item) => <option key={item}>{item}</option>)}
            </select>
            <p className="mt-2 text-xs text-muted">{quote.title}: {quote.days}.</p>
            <div className='mt-4 space-y-1.5 border-t border-line pt-4'>
                <p className='flex justify-between'><span className='text-muted'>Subtotal</span><span className='font-medium text-ink'>{formatMoney(totalPrice)}</span></p>
                {coupon && <p className='flex justify-between'><span className='text-muted'>Coupon</span><span className='font-medium text-ink'>-{formatMoney(discountAmount)}</span></p>}
                <p className='flex justify-between'><span className='text-muted'>Delivery ({city})</span><span className='font-medium text-ink'>{quote.fee === 0 ? 'Free' : formatMoney(quote.fee)}</span></p>
            </div>
            <p className='mt-3 flex justify-between border-t border-line pt-3 text-base font-semibold text-ink'><span>Total</span><span>{formatMoney(grandTotal)}</span></p>
            {savings > 0 && <p className='mt-2 rounded-thumb bg-sale-soft px-3 py-2 text-xs font-semibold text-sale-ink'>You save {formatMoney(savings)} on sale prices in this order.</p>}
            <p className="mt-3 text-xs text-muted">{remaining === 0 ? 'This order qualifies for free delivery.' : `Add ${formatMoney(remaining)} more for free delivery.`}</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" role="progressbar" aria-label="Progress toward free delivery" aria-valuemin={0} aria-valuemax={site.shipping.freeOver} aria-valuenow={Math.min(merchandise, site.shipping.freeOver)}>
                <div className="h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
            </div>
            {
                !coupon ? (
                    <form onSubmit={e => toast.promise(handleCouponCode(e), { loading: 'Checking coupon…', success: 'Coupon applied', error: (err) => err.message })} className='mt-4 flex items-center gap-2'>
                        <label htmlFor="coupon-code" className="sr-only">Coupon code</label>
                        <input id="coupon-code" onChange={(e) => setCouponCodeInput(e.target.value)} value={couponCodeInput} type="text" placeholder='Coupon code' className='field' />
                        <button className='btn btn-outline shrink-0'>Apply</button>
                    </form>
                ) : (
                    <div className='mt-3 flex w-full items-center justify-center gap-2 text-xs'>
                        <p>Code: <span className='ml-1 font-semibold'>{coupon.code.toUpperCase()}</span></p>
                        <p>{coupon.description}</p>
                        <button type="button" aria-label="Remove coupon" onClick={() => setCoupon('')} className='transition hover:text-danger'><IconClose size={20} /></button>
                    </div>
                )
            }
            <a href="/checkout" className='btn btn-primary mt-4 w-full'>Checkout · {formatMoney(grandTotal)}</a>
            <a href={cartWhatsapp(items || [], { subtotal: merchandise, fee: quote.fee, city, total: grandTotal })} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-2 w-full"><IconWhatsApp size={18} /> Order via WhatsApp</a>
            <PaymentBadges className="mt-4" />
        </div>
    )
}

export default OrderSummary
