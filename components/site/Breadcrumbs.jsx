import Link from 'next/link'

export default function Breadcrumbs({ items, tone = 'default' }) {
    const link = tone === 'inverse' ? 'text-white/95 hover:text-white' : 'text-ink hover:text-brandtext'
    const current = tone === 'inverse' ? 'text-white' : 'text-ink'
    return (
        <nav aria-label="Breadcrumb" className="mb-3 text-sm md:mb-5">
            <ol className="flex flex-wrap items-center gap-1">
                {/* Separator trails the previous item inside the same <li>, so on narrow screens a wrapped line never starts with a lone "›". */}
                {items.map((item, index) => (
                    <li key={item.href || item.name} className="flex items-center gap-1">
                        {item.href && index < items.length - 1 ? (
                            <Link href={item.href} className={`inline-flex min-h-11 min-w-11 items-center hover:underline ${link}`}>{item.name}</Link>
                        ) : (
                            <span className={`inline-flex min-h-11 items-center ${current}`} aria-current={index === items.length - 1 ? 'page' : undefined}>{item.name}</span>
                        )}
                        {index < items.length - 1 && <span aria-hidden="true" className={current}>›</span>}
                    </li>
                ))}
            </ol>
        </nav>
    )
}
