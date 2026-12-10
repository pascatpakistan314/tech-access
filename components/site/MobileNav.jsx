'use client'

import { getSite } from '@/config/site'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { IconCart, IconGrid, IconHome, IconSearch, IconWhatsApp } from './icons'

const links = [
    { href: '/', label: 'Home', icon: IconHome },
    { href: '/shop', label: 'Categories', icon: IconGrid },
    { href: '/search', label: 'Search', icon: IconSearch },
    { href: '/cart', label: 'Cart', icon: IconCart },
]

export default function MobileNav() {
    const site = getSite()
    const pathname = usePathname() || ''
    const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href))
    return (
        <nav aria-label="Mobile" className="fixed inset-x-0 bottom-0 z-50 grid h-16 grid-cols-5 border-t border-line bg-white md:hidden">
            {links.map((link) => {
                const active = isActive(link.href)
                const Icon = link.icon
                return (
                    <Link key={link.href} href={link.href} aria-current={active ? 'page' : undefined} className={`mobile-nav-item flex h-16 flex-col items-center justify-center gap-0.5 px-1 text-center text-[11px] font-medium ${active ? 'text-brandtext' : 'text-body'}`}>
                        <span className={`mobile-nav-icon inline-flex h-7 w-11 items-center justify-center rounded-full ${active ? 'bg-mint' : ''}`}>
                            <Icon size={20} weight={active ? 'duotone' : 'regular'} />
                        </span>
                        {link.label}
                    </Link>
                )
            })}
            <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mobile-nav-item flex h-16 flex-col items-center justify-center gap-0.5 px-1 text-center text-[11px] font-medium text-brandtext">
                <span className="mobile-nav-icon inline-flex h-7 w-11 items-center justify-center rounded-full">
                    <IconWhatsApp size={20} />
                </span>
                WhatsApp
            </a>
        </nav>
    )
}
