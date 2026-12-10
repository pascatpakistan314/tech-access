'use client'

import { getSite } from '@/config/site'
import { IconHeadset, IconMoney, IconReturns, IconSearch, IconTruck, IconUser, IconWhatsApp } from './icons'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import CartLink from './CartLink'
import CategoryNav from './CategoryNav'
import Logo from './Logo'
import SearchForm from './SearchForm'
import WishlistLink from './WishlistLink'
import DepartmentMenu from './DepartmentMenu'

export default function Header({ name, categories = [], featured = null, dealsUnder = 1000 }) {
    const site = getSite()
    const headerRef = useRef(null)
    const [searchOpen, setSearchOpen] = useState(false)
    const [message, setMessage] = useState(0)
    const messages = ['Delivery All Over Pakistan', 'Cash on Delivery', '7-Day Easy Returns']

    useEffect(() => {
        const timer = setInterval(() => setMessage((index) => (index + 1) % messages.length), 3500)
        return () => clearInterval(timer)
    }, [messages.length])

    useEffect(() => {
        const node = headerRef.current
        if (!node) return undefined
        const setHeight = () => {
            document.documentElement.style.setProperty('--header-h', `${node.offsetHeight}px`)
        }
        setHeight()
        window.addEventListener('resize', setHeight)
        return () => window.removeEventListener('resize', setHeight)
    }, [searchOpen])

    return (
        <header ref={headerRef} data-site-header="true" className={`site-header border-b border-line bg-white ${searchOpen ? '' : 'max-md:h-[85px] max-md:overflow-hidden'}`}>
            <div className="overflow-hidden bg-navy text-white">
                <p className="flex h-7 items-center justify-center px-3 text-[11px] md:hidden">
                    <span className="truncate">{messages[message]}</span>
                </p>
                <div className="mx-auto hidden h-10 max-w-7xl items-center justify-between gap-4 px-6 text-xs md:flex">
                    <ul className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
                        <li className="inline-flex items-center gap-1.5"><IconTruck size={16} aria-hidden="true" className="text-accent" /> Delivery All Over Pakistan</li>
                        <li className="inline-flex items-center gap-1.5"><IconMoney size={16} aria-hidden="true" className="text-accent" /> Cash on Delivery</li>
                        <li className="inline-flex items-center gap-1.5"><IconReturns size={16} aria-hidden="true" className="text-accent" /> <span title={site.returnsLine}>7-Day Easy Returns</span></li>
                    </ul>
                    <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 shrink-0 items-center gap-1.5 font-medium" aria-label={`WhatsApp ${site.name}`}>
                        <IconWhatsApp size={16} className="text-accent" /> WhatsApp Support
                    </a>
                </div>
            </div>
            <div className="mx-auto flex h-14 max-w-7xl items-center gap-1 px-3 sm:px-6 md:h-[80px] md:gap-3">
                <CategoryNav categories={categories} featured={featured} dealsUnder={dealsUnder} mobileOnly />
                <Link href="/" aria-label={name} className="flex h-11 min-w-0 shrink-0 items-center">
                    <Logo uid="hdr" />
                </Link>
                <div className="ml-2 hidden shrink-0 md:block"><CategoryNav categories={categories} featured={featured} dealsUnder={dealsUnder} buttonOnly /></div>
                <div className="hidden min-w-0 flex-1 md:block"><SearchForm /></div>
                <div className="ml-auto flex shrink-0 items-center">
                    <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="mr-1 hidden h-11 items-center gap-2.5 rounded-full pl-1 pr-3 text-left hover:bg-mint xl:inline-flex">
                        <span className="icon-badge inline-flex h-9 w-9 items-center justify-center" data-hue="green"><IconHeadset size={19} weight="fill" /></span>
                        <span className="flex flex-col leading-tight">
                            <span className="text-[11px] text-muted">Not sure what fits?</span>
                            <span className="text-sm font-semibold text-ink">Ask on WhatsApp</span>
                        </span>
                    </a>
                    <button type="button" className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink md:hidden" aria-label="Search" aria-expanded={searchOpen} onClick={() => setSearchOpen((open) => !open)}>
                        <IconSearch size={20} />
                    </button>
                    <Link href="/account" aria-label="Account" className="hidden h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 text-sm text-ink hover:bg-mint md:inline-flex">
                        <IconUser size={20} /> <span className="hidden lg:inline">Account</span>
                    </Link>
                    <WishlistLink />
                    <CartLink />
                </div>
            </div>
            <DepartmentMenu categories={categories} dealsUnder={dealsUnder} />
            {searchOpen && (
                <div className="border-t border-line px-3 py-2 md:hidden">
                    <SearchForm />
                </div>
            )}
        </header>
    )
}
