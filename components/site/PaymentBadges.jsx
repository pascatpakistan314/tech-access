import { IconMoney } from './icons'

// Payment marks shown in the cart, drawer, checkout and both footers. Visa, Mastercard and Safepay are
// the brands' own logo files (see public/payments/SOURCES.md), shown unaltered, in their own aspect
// ratio, on white chips with clear space around them. Chips are 36px tall on phones, 44px from sm up.
const marks = [
    { src: '/payments/visa.svg', alt: 'Visa', width: 64, height: 21 },
    { src: '/payments/mastercard.svg', alt: 'Mastercard', width: 39, height: 24 },
    { src: '/payments/safepay.svg', alt: 'Safepay', width: 80, height: 24 },
]

// layout "grid": always a centred 2 + 2 grid (cart, drawer, checkout).
// layout "row": 2 + 2 grid on phones, one centred row from sm up (footers).
export default function PaymentBadges({ className = '', tone = 'light', layout = 'grid' }) {
    const cod = tone === 'dark'
        ? 'border-white/20 bg-white/5 text-white'
        : 'border-line bg-white text-ink'
    const list = layout === 'row'
        ? 'grid w-full max-w-[20rem] grid-cols-2 gap-2 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:justify-center'
        : 'grid w-full max-w-[20rem] grid-cols-2 gap-2'
    const chip = 'inline-flex h-9 items-center justify-center rounded-lg border sm:h-11'
    return (
        <ul className={`mx-auto ${list} ${className}`} aria-label="Payment methods">
            <li className={`${chip} gap-1.5 whitespace-nowrap px-2 text-xs font-semibold sm:gap-2 sm:px-4 sm:text-sm ${cod}`}>
                <IconMoney size={18} aria-hidden="true" className={tone === 'dark' ? 'text-accent' : 'text-brandtext'} /> <span>Cash on Delivery</span>
            </li>
            {marks.map((mark) => (
                <li key={mark.alt} className={`${chip} border-line bg-white px-3 sm:px-4`}>
                    {/* eslint-disable-next-line @next/next/no-img-element -- static SVG logo, no optimisation needed */}
                    <img src={mark.src} alt={mark.alt} width={mark.width} height={mark.height} loading="lazy" decoding="async" className="block shrink-0 object-contain" style={{ width: mark.width, height: mark.height }} />
                </li>
            ))}
        </ul>
    )
}
