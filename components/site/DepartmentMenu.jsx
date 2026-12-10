'use client'

import { formatMoney } from '@/lib/money'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { IconArrowRight, IconCaretDown, IconMapPin, IconTag } from './icons'
import { CategoryGlyph, CategorySummary, MenuProduct, shortName } from './MenuParts'

const OPEN_DELAY = 90
const CLOSE_DELAY = 140

// Desktop department row. Hovering (or focusing) a department opens a full-width panel with that
// department's real products and a cover tile. Closes on mouse-out, Escape, outside click and navigation.
export default function DepartmentMenu({ categories = [], dealsUnder = 1000 }) {
    const [active, setActive] = useState(null)
    const [shownPath, setShownPath] = useState(null)
    const timer = useRef(null)
    const root = useRef(null)
    const pathname = usePathname()
    const departments = categories.slice(0, 10)
    // A panel only stays open on the page where it was opened, so it closes after navigation.
    const current = shownPath === pathname ? departments.find((category) => category.slug === active) : null

    const schedule = (slug, delay) => {
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => {
            setActive(slug)
            setShownPath(pathname)
        }, delay)
    }
    const close = () => schedule(null, 0)

    useEffect(() => {
        const onKey = (event) => { if (event.key === 'Escape') close() }
        const onPointer = (event) => { if (!root.current?.contains(event.target)) close() }
        document.addEventListener('keydown', onKey)
        document.addEventListener('pointerdown', onPointer)
        return () => {
            document.removeEventListener('keydown', onKey)
            document.removeEventListener('pointerdown', onPointer)
            window.clearTimeout(timer.current)
        }
    })

    if (!departments.length) return null
    const index = current ? departments.indexOf(current) : -1

    return (
        <nav
            ref={root}
            aria-label="Shop by department"
            className="relative hidden border-t border-line md:block"
            onMouseLeave={() => schedule(null, CLOSE_DELAY)}
            onBlur={(event) => { if (!root.current?.contains(event.relatedTarget)) close() }}
        >
            <ul className="no-scrollbar mx-auto flex h-12 max-w-7xl items-center gap-x-0.5 overflow-x-auto px-4 text-sm sm:px-6">
                <li className="mr-2 shrink-0">
                    <Link href={`/shop?max=${dealsUnder}`} onMouseEnter={() => schedule(null, 0)} className="inline-flex h-8 items-center gap-1.5 rounded-full bg-sale/10 px-3 font-semibold text-sale transition-colors hover:bg-sale hover:text-white">
                        <IconTag size={16} weight="duotone" /> Under {formatMoney(dealsUnder)}
                    </Link>
                </li>
                {departments.map((category) => {
                    const open = current?.slug === category.slug
                    return (
                        <li key={category.slug} className="shrink-0">
                            <Link
                                href={`/category/${category.slug}`}
                                aria-haspopup="true"
                                aria-expanded={open}
                                onMouseEnter={() => schedule(category.slug, current ? 0 : OPEN_DELAY)}
                                onFocus={() => schedule(category.slug, 0)}
                                onClick={close}
                                className={`group relative inline-flex h-12 items-center gap-1 whitespace-nowrap px-2.5 font-medium transition-colors lg:px-3 ${open ? 'text-brandtext' : 'text-body hover:text-ink'}`}
                            >
                                {shortName(category.name)}
                                <IconCaretDown size={12} weight="bold" className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
                                <span aria-hidden="true" className={`absolute inset-x-2.5 bottom-0 h-0.5 origin-left rounded-full bg-brand transition-transform duration-200 lg:inset-x-3 ${open ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`} />
                            </Link>
                        </li>
                    )
                })}
                <li className="ml-auto shrink-0 pl-4">
                    <Link href="/track-order" onMouseEnter={() => schedule(null, 0)} className="inline-flex h-11 items-center gap-1.5 font-semibold text-brandtext hover:underline">
                        <IconMapPin size={16} weight="duotone" /> Track order
                    </Link>
                </li>
            </ul>

            {current && (
                <div
                    className="motion-sheet absolute inset-x-0 top-full z-40 border-t border-line bg-white shadow-[0_24px_48px_-20px_rgba(11,27,43,0.38)]"
                    onMouseEnter={() => window.clearTimeout(timer.current)}
                >
                    <div className="mx-auto grid max-w-7xl gap-8 px-6 py-7 lg:grid-cols-[1fr_19rem]">
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                                <div className="flex items-center gap-3">
                                    <CategoryGlyph category={current} size={56} />
                                    <div>
                                        <p className="font-display text-xl font-bold text-ink">{current.name}</p>
                                        <p className="text-sm text-muted"><CategorySummary category={current} /></p>
                                    </div>
                                </div>
                                <Link href={`/category/${current.slug}`} onClick={close} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brandtext hover:underline">
                                    Shop all {current.count} <IconArrowRight size={16} />
                                </Link>
                            </div>
                            <ul className="mt-4 grid grid-cols-2 gap-1 xl:grid-cols-3">
                                {current.products.map((product) => (
                                    <li key={product.id}><MenuProduct product={product} onPick={close} /></li>
                                ))}
                            </ul>
                        </div>
                        <Link
                            href={`/category/${current.slug}`}
                            onClick={close}
                            data-tone={String((index % 6) + 1)}
                            className="cat-tile menu-tile hidden min-h-[15rem] lg:flex"
                        >
                            <span className="relative z-10 text-xs font-semibold uppercase tracking-[0.14em] opacity-80">Department</span>
                            <span className="relative z-10 mt-1 font-display text-2xl font-bold leading-tight">{current.name}</span>
                            <span className="relative z-10 mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">Shop now <IconArrowRight size={16} /></span>
                            {current.image && <Image src={current.image} alt="" width={320} height={320} sizes="180px" className="cat-tile-photo" />}
                        </Link>
                    </div>
                </div>
            )}
        </nav>
    )
}
