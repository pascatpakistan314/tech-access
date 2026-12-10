import { getSite } from '@/config/site'
import {

    IconCaretDown,
    IconClock,
    IconMail,
    IconMapPin,
    IconMoney,
    IconPhone,
    IconFacebook,
    IconInstagram,
    IconWhatsApp,
    IconYoutube,
} from './icons'
import Link from 'next/link'
import Logo from './Logo'
import NewsletterForm from './NewsletterForm'
import PaymentBadges from './PaymentBadges'

// Footer link groups. Only real, existing pages are listed here.
const HELP = [
    ['/shipping', 'Shipping Information'],
    ['/returns', 'Returns & Refunds'],
    ['/track-order', 'Track Your Order'],
    ['/faqs', 'FAQ'],
    ['/contact', 'Contact Us'],
]
const COMPANY = [
    ['/about', 'About Us'],
    ['/privacy-policy', 'Privacy Policy'],
    ['/terms', 'Terms of Service'],
    ['/warranty', 'Warranty'],
    ['/wishlist', 'Wishlist'],
]

const linkClass = 'inline-flex min-h-11 min-w-11 items-center text-sm text-white/95 transition-colors hover:text-white hover:underline'

function LinkList({ items, className = '' }) {
    return (
        <ul className={className}>
            {items.map(([href, label]) => (
                <li key={href}><Link href={href} className={linkClass}>{label}</Link></li>
            ))}
        </ul>
    )
}

// Mobile: collapsible section (native <details>). Desktop (md+): always open, heading static.
function FooterGroup({ title, children, defaultOpen = false }) {
    return (
        <details open={defaultOpen || undefined} className="footer-group border-b border-white/10 md:border-0">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-1 text-sm font-semibold uppercase tracking-wide text-white md:min-h-0 md:cursor-default md:pb-3 md:pt-0">
                {title}
                <IconCaretDown size={16} className="footer-group-caret shrink-0 transition-transform md:hidden" />
            </summary>
            <div className="pb-3 md:pb-0">{children}</div>
        </details>
    )
}

function SocialRow({ site }) {
    const social = site.social || {}
    const items = [
        { id: 'whatsapp', label: 'WhatsApp', href: social.whatsapp, Icon: IconWhatsApp },
        { id: 'facebook', label: 'Facebook', href: social.facebook, Icon: IconFacebook },
        { id: 'instagram', label: 'Instagram', href: social.instagram, Icon: IconInstagram },
        { id: 'youtube', label: 'YouTube', href: social.youtube, Icon: IconYoutube },
    ].filter((item) => item.href)
    if (!items.length) return null
    return (
        <ul className="mt-5 flex flex-wrap gap-3" aria-label="Follow us">
            {items.map(({ id, label, href, Icon }) => (
                <li key={id}>
                    <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${site.name} on ${label}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition-colors hover:border-lime hover:bg-lime hover:text-navy"
                    >
                        <Icon size={20} />
                    </a>
                </li>
            ))}
        </ul>
    )
}

export default function Footer({ site = getSite(), categories = [] }) {
    const year = new Date().getFullYear()
    const shop = categories.map((category) => [`/category/${category.slug}`, category.name])
    return (
        <footer className="mt-16 bg-footer pb-24 text-white md:pb-0">
            {/* Newsletter band, on every page, directly above the footer columns */}
            <section data-newsletter="true" aria-labelledby="footer-newsletter-title" className="border-b border-white/10 bg-[radial-gradient(70%_140%_at_90%_0%,rgba(34,197,94,0.22),transparent_60%)]">
                <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 sm:px-6 md:flex-row md:items-center md:justify-between md:py-9">
                    <div className="flex items-start gap-4">
                        <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-card bg-white/10 text-accent sm:inline-flex">
                            <IconMail size={26} weight="duotone" />
                        </span>
                        <div>
                            <h2 id="footer-newsletter-title" className="text-xl font-bold text-white sm:text-[28px]">Hear about new arrivals and deals first</h2>
                            <p className="mt-1 text-sm text-white/95">Occasional emails from {site.name} in {site.address.city}. No account needed.</p>
                        </div>
                    </div>
                    <div className="w-full md:max-w-md">
                        <NewsletterForm variant="band" />
                    </div>
                </div>
            </section>

            <div className="mx-auto grid max-w-7xl gap-x-8 px-4 sm:px-6 md:grid-cols-2 md:gap-y-10 md:py-14 lg:grid-cols-[1.25fr_2fr_0.9fr_0.9fr_1.35fr]">
                <div className="py-8 md:col-span-2 md:py-0 lg:col-span-1">
                    <Logo tone="light" uid="ftr" />
                    <p className="mt-4 max-w-xs text-sm leading-6 text-white/95">Your one-stop shop for quality tech accessories in Pakistan.</p>
                    <SocialRow site={site} />
                </div>

                <FooterGroup title="Shop">
                    <LinkList items={shop} className="sm:columns-2 sm:gap-x-6 [&>li]:break-inside-avoid" />
                    <Link href="/shop" className={`${linkClass} font-semibold text-lime`}>All Categories</Link>
                </FooterGroup>

                <FooterGroup title="Help">
                    <LinkList items={HELP} />
                </FooterGroup>

                <FooterGroup title="Company">
                    <LinkList items={COMPANY} />
                </FooterGroup>

                <FooterGroup title={`Our Store - ${site.address.city}`} defaultOpen>
                    <ul className="text-sm text-white/95">
                        <li className="flex items-start gap-3 py-2.5"><IconMapPin size={20} className="mt-0.5 shrink-0 text-lime" /><span className="leading-6">{site.address.line}</span></li>
                        <li><a className="inline-flex min-h-11 items-center gap-3 hover:text-white hover:underline" href={`tel:${site.phoneDisplay.replace(/\s/g, '')}`}><IconPhone size={20} className="shrink-0 text-lime" />{site.phoneDisplay}</a></li>
                        <li><a className="inline-flex min-h-11 items-center gap-3 hover:text-white hover:underline" href={site.whatsappUrl} target="_blank" rel="noopener noreferrer"><IconWhatsApp size={20} className="shrink-0 text-lime" />WhatsApp {site.phoneDisplay}</a></li>
                        <li><a className="inline-flex min-h-11 items-center gap-3 break-all hover:text-white hover:underline" href={`mailto:${site.email}`}><IconMail size={20} className="shrink-0 text-lime" />{site.email}</a></li>
                        <li className="flex items-start gap-3 py-2.5"><IconClock size={20} className="mt-0.5 shrink-0 text-lime" /><span className="leading-6">{site.hours}</span></li>
                    </ul>
                </FooterGroup>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col items-center gap-3 px-4 py-4 text-xs text-white/95 sm:px-6 md:flex-row md:justify-between">
                    <p className="inline-flex min-h-11 flex-wrap items-center gap-x-2">
                        <span>© {year} {site.name}. All rights reserved.</span>
                        <span className="text-white/60">Website by Pascat Graphics &amp; Marketing Company</span>
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
                        <span className="w-full text-center text-xs font-medium text-white/95 sm:w-auto">We accept</span>
                        <PaymentBadges layout="row" />
                    </div>
                </div>
            </div>
        </footer>
    )
}
