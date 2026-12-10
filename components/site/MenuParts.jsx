import { formatMoney } from '@/lib/money'
import Image from 'next/image'
import Link from 'next/link'
import { categoryIcon, iconHue, renderCategoryIcon } from './icons'

// "Home Safety & Security" -> "Home Safety": keeps the department row on one line.
export function shortName(name = '') {
    return String(name).replace(/&amp;/g, '&').split(' & ')[0].trim()
}

// Department tile: the department's own product photo on a studio-lit well. Falls back to the
// department icon only when the department has no product photo yet.
export function CategoryGlyph({ category, active = false, size = 40 }) {
    const ring = active ? 'ring-2 ring-brand' : 'ring-1 ring-line'
    if (category?.image) {
        return (
            <span className={`photo-well inline-flex shrink-0 items-center justify-center overflow-hidden transition-shadow ${ring}`} style={{ width: size, height: size }}>
                <Image src={category.image} alt="" width={size * 2} height={size * 2} sizes={`${size}px`} className="h-[86%] w-[86%] object-contain" />
            </span>
        )
    }
    return (
        <span
            className={`icon-badge inline-flex shrink-0 items-center justify-center ${active ? 'ring-2 ring-brand ring-offset-2' : ''}`}
            data-hue={iconHue(categoryIcon(category?.slug))}
            style={{ width: size, height: size }}
        >
            {renderCategoryIcon(category?.slug, { size: Math.round(size * 0.52), weight: 'fill' })}
        </span>
    )
}

// One product row inside a menu panel: real photo, name and price from the catalogue.
export function MenuProduct({ product, onPick }) {
    const onSale = product.mrp > product.price && product.price > 0
    return (
        <Link
            href={`/product/${product.slug}`}
            onClick={onPick}
            className="group/item flex items-center gap-3 rounded-thumb p-2 transition-colors hover:bg-surface focus-visible:bg-surface"
        >
            <span className="photo-well flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden">
                {product.image
                    ? <Image src={product.image} alt="" width={128} height={128} sizes="64px" className="h-[86%] w-[86%] object-contain transition-transform duration-200 group-hover/item:scale-105" />
                    : null}
            </span>
            <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-semibold leading-5 text-ink group-hover/item:text-brandtext">{product.name}</span>
                <span className="mt-0.5 flex items-baseline gap-1.5">
                    <span data-product-price className="tabular text-sm font-bold text-ink">{formatMoney(product.price)}</span>
                    {onSale && <span className="text-xs text-muted line-through">{formatMoney(product.mrp)}</span>}
                </span>
            </span>
        </Link>
    )
}

export function CategorySummary({ category }) {
    return (
        <>
            {category.count} {category.count === 1 ? 'product' : 'products'}
            {category.from > 0 ? ` · from ${formatMoney(category.from)}` : ''}
        </>
    )
}
