'use client'

import { IconArrowRight, IconCaretDown, IconCaretRight, IconClose, IconMapPin, IconMenu, IconTag, IconUser, IconWhatsApp } from './icons'
import { getSite } from '@/config/site'
import { CategoryGlyph, CategorySummary, MenuProduct } from './MenuParts'
import { formatMoney } from '@/lib/money'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

export default function CategoryNav({ categories = [], featured = null, dealsUnder = 1000, mobileOnly = false, buttonOnly = false }) {
    const [open, setOpen] = useState(false)
    const [more, setMore] = useState(false)
    const [hover, setHover] = useState(null)
    const root = useRef(null)
    const primary = categories.slice(0, 6)
    const extra = categories.slice(6)

    useEffect(() => {
        const close = (event) => {
            if (!root.current?.contains(event.target)) {
                setOpen(false)
                setMore(false)
            }
        }
        const onKey = (event) => {
            if (event.key !== 'Escape') return
            setOpen(false)
            setMore(false)
        }
        // 1.5: close on outside click, on Escape and when focus moves elsewhere (e.g. the search box).
        document.addEventListener('pointerdown', close)
        document.addEventListener('focusin', close)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('pointerdown', close)
            document.removeEventListener('focusin', close)
            document.removeEventListener('keydown', onKey)
        }
    }, [])

    useEffect(() => {
        if (!mobileOnly) return undefined
        if (open) document.documentElement.dataset.overlayOpen = 'true'
        else if (!document.querySelector('[data-overlay-panel="true"]')) delete document.documentElement.dataset.overlayOpen
        return () => {
            if (!document.querySelector('[data-overlay-panel="true"]')) delete document.documentElement.dataset.overlayOpen
        }
    }, [open, mobileOnly])

    if (mobileOnly) {
        const site = getSite()
        return (
            <div ref={root} className="md:hidden">
                <button type="button" aria-expanded={open} aria-label={open ? 'Close menu' : 'All categories'} className={`btn-icon border transition-colors ${open ? 'border-brand bg-brand text-white' : 'border-line text-ink hover:bg-mint'}`} onClick={() => { setOpen((value) => !value); setHover(null) }}>
                    {open ? <IconClose size={20} weight="bold" /> : <IconMenu size={20} />}
                </button>
                {open && (
                    <div data-overlay-panel="true" className="motion-sheet fixed inset-x-0 z-[60] overflow-y-auto overscroll-contain bg-white" style={{ top: 'var(--header-h, 85px)', bottom: 'var(--nav-h)' }}>
                        <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-line px-3 py-3">
                            <Link href={`/shop?max=${dealsUnder}`} onClick={() => setOpen(false)} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-sale/10 px-2.5 text-[13px] font-semibold text-sale"><IconTag size={16} weight="duotone" /> Under {formatMoney(dealsUnder)}</Link>
                            <Link href="/track-order" onClick={() => setOpen(false)} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-mint px-2.5 text-[13px] font-semibold text-brandtext"><IconMapPin size={16} weight="duotone" /> Track order</Link>
                            <Link href="/account" onClick={() => setOpen(false)} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-surface px-2.5 text-[13px] font-semibold text-ink"><IconUser size={16} weight="duotone" /> Account</Link>
                        </div>
                        <p className="px-5 pb-1 pt-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Shop by department</p>
                        <ul className="px-3">
                            {categories.map((category) => {
                                const expanded = hover === category.slug
                                const panelId = `m-dept-${category.slug}`
                                return (
                                    <li key={category.slug} className={`rounded-card transition-colors ${expanded ? 'bg-surface' : ''}`}>
                                        <button
                                            type="button"
                                            aria-expanded={expanded}
                                            aria-controls={panelId}
                                            onClick={() => setHover(expanded ? null : category.slug)}
                                            className="flex min-h-16 w-full items-center gap-3 px-2 text-left text-sm text-ink"
                                        >
                                            <CategoryGlyph category={category} active={expanded} size={48} />
                                            <span className="min-w-0 flex-1">
                                                <span className="block font-semibold">{category.name}</span>
                                                <span className="block text-xs text-muted"><CategorySummary category={category} /></span>
                                            </span>
                                            <IconCaretDown size={16} weight="bold" className={`shrink-0 text-line-strong transition-transform duration-200 ${expanded ? 'rotate-180 text-brandtext' : ''}`} />
                                        </button>
                                        {expanded && (
                                            <div id={panelId} className="motion-sheet pb-3">
                                                <ul className="no-scrollbar flex snap-x gap-2.5 overflow-x-auto px-2 pb-1">
                                                    {(category.products || []).map((product) => (
                                                        <li key={product.id} className="w-[8.5rem] shrink-0 snap-start">
                                                            <Link href={`/product/${product.slug}`} onClick={() => setOpen(false)} className="flex h-full flex-col rounded-thumb bg-white p-2 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
                                                                <span className="photo-well flex aspect-square w-full items-center justify-center overflow-hidden">
                                                                    {product.image && <Image src={product.image} alt="" width={160} height={160} sizes="136px" className="h-[84%] w-[84%] object-contain" />}
                                                                </span>
                                                                <span className="mt-2 line-clamp-2 text-xs font-semibold leading-4 text-ink">{product.name}</span>
                                                                <span data-product-price className="tabular mt-1 text-sm font-bold text-ink">{formatMoney(product.price)}</span>
                                                            </Link>
                                                        </li>
                                                    ))}
                                                </ul>
                                                <Link href={`/category/${category.slug}`} onClick={() => setOpen(false)} className="btn btn-primary mx-2 mt-2 flex">
                                                    Shop all {category.count} <IconArrowRight size={16} />
                                                </Link>
                                            </div>
                                        )}
                                    </li>
                                )
                            })}
                        </ul>
                        <div className="grid gap-3 p-4">
                            {featured && (
                                <Link href={`/product/${featured.slug}`} onClick={() => setOpen(false)} className="navy-panel flex items-center gap-4 p-3 pr-4">
                                    {featured.image && <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-thumb bg-white"><Image src={featured.image} alt="" width={112} height={112} sizes="56px" className="h-[84%] w-[84%] object-contain" /></span>}
                                    <span className="relative z-10 min-w-0 flex-1">
                                        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-lime">Pick under {formatMoney(dealsUnder)}</span>
                                        <span className="block truncate text-sm font-semibold text-white">{featured.name}</span>
                                    </span>
                                    <span data-product-price className="tabular relative z-10 text-base font-bold text-white">{formatMoney(featured.price)}</span>
                                </Link>
                            )}
                            <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-card bg-mint p-3">
                                <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-thumb bg-brand text-white"><IconWhatsApp size={22} weight="duotone" /></span>
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-ink">Not sure what fits? Ask on WhatsApp</span>
                                    <span className="block text-xs text-body">{site.hours}</span>
                                </span>
                            </a>
                        </div>
                    </div>
                )}
            </div>
        )
    }

    const shown = categories.find((category) => category.slug === hover) || categories[0]
    return (
        <div ref={root} className="hidden items-center gap-2 md:flex">
            <div className="relative">
                <button type="button" aria-expanded={open} aria-haspopup="true" className="btn btn-primary px-4" onClick={() => { setOpen((value) => !value); setMore(false); setHover(categories[0]?.slug || null) }}>
                    <IconMenu size={16} weight="bold" />
                    All Categories
                    <IconCaretDown size={16} aria-hidden="true" className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                </button>
                {open && shown && (
                    <div className="motion-sheet absolute left-0 top-full z-50 mt-3 grid w-[min(62rem,92vw)] grid-cols-[17.5rem_1fr] overflow-hidden rounded-card border border-line bg-white shadow-[0_24px_48px_-20px_rgba(11,27,43,0.38)]">
                        <ul className="max-h-[34rem] overflow-y-auto bg-surface p-2">
                            {categories.map((category) => {
                                const active = category.slug === shown.slug
                                return (
                                    <li key={category.slug}>
                                        <Link
                                            href={`/category/${category.slug}`}
                                            onMouseEnter={() => setHover(category.slug)}
                                            onFocus={() => setHover(category.slug)}
                                            onClick={() => setOpen(false)}
                                            className={`flex min-h-12 items-center gap-3 rounded-thumb px-2 py-1 text-sm transition-colors ${active ? 'bg-white text-brandtext shadow-[0_1px_2px_rgba(15,23,42,0.08)]' : 'text-ink hover:bg-white/70'}`}
                                        >
                                            <CategoryGlyph category={category} active={active} size={40} />
                                            <span className="min-w-0 flex-1">
                                                <span className="block font-semibold leading-tight">{category.name}</span>
                                                <span className="block text-xs text-muted">{category.count} {category.count === 1 ? 'product' : 'products'}</span>
                                            </span>
                                            <IconCaretRight size={14} weight="bold" className={active ? 'text-brandtext' : 'text-line-strong'} />
                                        </Link>
                                    </li>
                                )
                            })}
                        </ul>
                        <div className="flex min-w-0 flex-col p-5">
                            <div className="flex flex-wrap items-end justify-between gap-2 border-b border-line pb-3">
                                <div>
                                    <p className="font-display text-xl font-bold text-ink">{shown.name}</p>
                                    <p className="text-sm text-muted"><CategorySummary category={shown} /></p>
                                </div>
                                <Link href={`/category/${shown.slug}`} onClick={() => setOpen(false)} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brandtext hover:underline">
                                    Shop all {shown.count} <IconArrowRight size={16} />
                                </Link>
                            </div>
                            <ul className="mt-3 grid grid-cols-2 gap-1 xl:grid-cols-3">
                                {(shown.products || []).map((product) => (
                                    <li key={product.id}><MenuProduct product={product} onPick={() => setOpen(false)} /></li>
                                ))}
                            </ul>
                            {featured && (
                                <Link href={`/product/${featured.slug}`} onClick={() => setOpen(false)} className="navy-panel mt-auto flex items-center gap-4 p-3 pr-5">
                                    {featured.image && <span className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-thumb bg-white"><Image src={featured.image} alt="" width={112} height={112} sizes="56px" className="h-[84%] w-[84%] object-contain" /></span>}
                                    <span className="relative z-10 min-w-0 flex-1">
                                        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-lime">Pick under {formatMoney(dealsUnder)}</span>
                                        <span className="block truncate text-sm font-semibold text-white">{featured.name}</span>
                                    </span>
                                    <span data-product-price className="tabular relative z-10 text-base font-bold text-white">{formatMoney(featured.price)}</span>
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </div>
            {!buttonOnly && <nav aria-label="Top categories" className="hidden min-w-0 flex-1 items-center gap-1 lg:flex">
                {primary.map((category) => (
                    <Link key={category.slug} href={`/category/${category.slug}`} className="inline-flex min-h-11 items-center rounded-full px-3 text-sm whitespace-normal text-ink hover:bg-white">{category.name}</Link>
                ))}
                {extra.length > 0 && (
                    <div className="relative">
                        <button type="button" aria-expanded={more} className="inline-flex h-11 items-center gap-1 rounded-full px-3 text-sm text-body hover:bg-mint" onClick={() => { setMore((value) => !value); setOpen(false) }}>
                            More <IconCaretDown size={16} aria-hidden="true" />
                        </button>
                        {more && (
                            <ul className="absolute right-0 top-full z-40 mt-2 w-64 rounded-card border border-line bg-white p-2 shadow-lg">
                                {extra.map((category) => (
                                    <li key={category.slug}><Link href={`/category/${category.slug}`} className="flex min-h-11 items-center rounded-thumb px-3 text-sm whitespace-normal hover:bg-mint" onClick={() => setMore(false)}>{category.name}</Link></li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </nav>}
        </div>
    )
}
