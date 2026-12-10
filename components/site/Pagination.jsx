import { IconCaretRight } from './icons'
import Link from 'next/link'

export default function Pagination({ page, pages, makeHref }) {
    if (pages <= 1) return null
    const links = []
    for (let number = 1; number <= pages; number += 1) links.push(number)
    return (
        <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center gap-2">
            {links.map((number) => (
                <Link key={number} href={makeHref(number)} aria-current={number === page ? 'page' : undefined} className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full border px-3 text-sm font-semibold ${number === page ? 'border-brand bg-brand text-white' : 'border-line-strong bg-white text-ink hover:bg-mint'}`}>
                    {number}
                </Link>
            ))}
            {page < pages && (
                <Link href={makeHref(page + 1)} aria-label="Next page" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong bg-white text-brandtext">
                    <IconCaretRight size={16} aria-hidden="true" />
                </Link>
            )}
        </nav>
    )
}
