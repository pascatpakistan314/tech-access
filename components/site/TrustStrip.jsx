import { getSite } from '@/config/site'
import { formatMoney } from '@/lib/money'
import { IconBadge, IconChecked, IconMoney, IconReturns, IconShield, IconTruck } from './icons'

const ICONS = [IconTruck, IconMoney, IconReturns, IconChecked]

// variant="card": one rounded white card with four items and thin dividers (home page).
export default function TrustStrip({ variant = 'band' }) {
    const site = getSite()
    if (variant === 'card') {
        const items = [
            { icon: IconTruck, title: 'Delivery All Over Pakistan', text: `${formatMoney(site.shipping.multan)} Multan, ${formatMoney(site.shipping.pakistan)} other cities` },
            { icon: IconMoney, title: 'Cash on Delivery', text: 'Pay when your parcel arrives' },
            { icon: IconReturns, title: '7-Day Returns', text: 'Defective, damaged or wrong items' },
            { icon: IconShield, title: 'Checked Before Dispatch', text: `Packed in ${site.address.city}` },
        ]
        return (
            <section aria-label="Store notes" className="card grid grid-cols-2 lg:grid-cols-4">
                {items.map((item, index) => (
                    <div key={item.title} className={`flex items-center gap-2.5 px-3 py-3.5 sm:gap-3 sm:px-6 sm:py-5 ${index % 2 === 1 ? 'border-l border-line' : ''} ${index > 1 ? 'border-t border-line lg:border-t-0' : ''} ${index === 2 ? 'lg:border-l' : ''}`}>
                        <IconBadge icon={item.icon} size={36} iconSize={22} />
                        <span className="min-w-0">
                            <span className="block text-[13px] font-semibold leading-snug text-ink sm:text-sm">{item.title}</span>
                            <span className="mt-0.5 hidden text-xs text-muted sm:block">{item.text}</span>
                        </span>
                    </div>
                ))}
            </section>
        )
    }
    return (
        <section aria-label="Store notes" className="bg-mint">
            <ul className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
                {site.trust.map((item, index) => {
                    const Icon = ICONS[index] || IconChecked
                    return (
                        <li key={item.title} className={`flex items-center gap-3 px-4 py-5 md:px-6 ${index % 2 === 1 ? 'border-l border-mint2' : ''} ${index > 1 ? 'border-t border-mint2 md:border-t-0' : ''} ${index > 0 ? 'md:border-l md:border-mint2' : ''}`}>
                            <IconBadge icon={Icon} size={46} iconSize={24} tone="white" />
                            <span className="text-sm font-semibold leading-snug text-ink">{item.title}</span>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
