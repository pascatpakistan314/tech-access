'use client'

import { imageAlt, mediaSrc } from '@/lib/media'
import { formatMoney } from '@/lib/money'
import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useSyncExternalStore } from 'react'

const KEY = 'tech-recent'
const EVENT = 'tech-recent-change'

function readRecent() {
    return localStorage.getItem(KEY) || '[]'
}

function subscribe(callback) {
    window.addEventListener(EVENT, callback)
    window.addEventListener('storage', callback)
    return () => {
        window.removeEventListener(EVENT, callback)
        window.removeEventListener('storage', callback)
    }
}

export default function RecentlyViewed({ currentId, products }) {
    useEffect(() => {
        const existing = JSON.parse(localStorage.getItem(KEY) || '[]')
        const next = [currentId, ...existing.filter((id) => id !== currentId)].slice(0, 8)
        localStorage.setItem(KEY, JSON.stringify(next))
        window.dispatchEvent(new Event(EVENT))
    }, [currentId])
    const raw = useSyncExternalStore(subscribe, readRecent, () => '[]')
    let ids = []
    try {
        ids = JSON.parse(raw)
    } catch {
        ids = []
    }
    const items = ids
        .filter((id) => id !== currentId)
        .map((id) => products.find((product) => product.id === id))
        .filter(Boolean)
    if (!items.length) return null
    return (
        <section className="mt-14">
            <h2 className="text-2xl font-semibold text-ink">Recently viewed</h2>
            <ul className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {items.map((product) => {
                    const src = mediaSrc(product.image)
                    return (
                        <li key={product.id} className="w-36 shrink-0">
                            <Link href={`/product/${product.slug}`} className="mint-tile block p-3">
                                <span className="flex h-20 items-center justify-center">
                                    {src ? <Image src={src} alt={imageAlt(product.image, product.name)} width={120} height={120} className="max-h-16 w-auto object-contain" sizes="80px" /> : null}
                                </span>
                                <span className="mt-2 line-clamp-2 block text-sm font-medium text-ink">{product.name}</span>
                                <span className="mt-1 block text-sm font-semibold text-ink">{formatMoney(product.price)}</span>
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
