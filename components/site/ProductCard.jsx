import AddToCart from '@/components/site/AddToCart'
import Stars from '@/components/site/Stars'
import WishlistButton from '@/components/site/WishlistButton'
import { getSite } from '@/config/site'
import { imageAlt, mediaSrc } from '@/lib/media'
import { formatMoney } from '@/lib/money'
import { cardBadges, saleFacts } from '@/lib/badges'
import Image from 'next/image'
import Link from 'next/link'

// Badges follow lib/badges.js: one price badge on top, one status badge under it, all catalogue facts.
export default function ProductCard({ product, priority = false, headingLevel = 3 }) {
    const Heading = headingLevel === 2 ? 'h2' : 'h3'
    const site = getSite()
    const image = product.images?.[0]
    const src = mediaSrc(image)
    // A second real photo, shown on hover on devices with a mouse (as on premium stores); none on touch screens.
    const second = product.images?.[1]
    const altSrc = mediaSrc(second)
    const { onSale, percent } = saleFacts(product)
    // One quiet status label on the photo; the discount sits beside the price, where it is read.
    const status = cardBadges(product, site).find((badge) => badge.tone !== 'sale')
    const category = typeof product.categoryName === 'string' ? product.categoryName : ''
    return (
        <article className="product-card group relative flex h-full flex-col p-2.5 sm:p-3">
            <div className="card-wish absolute right-4 top-4 z-10 sm:right-5 sm:top-5">
                <WishlistButton id={product.id} name={product.name} compact />
            </div>
            {status && (
                <div className="card-chip pointer-events-none absolute left-4 top-4 z-10 sm:left-5 sm:top-5">
                    <span className={`chip-glass chip-${status.tone}`}>{status.label}</span>
                </div>
            )}
            <Link href={`/product/${product.slug}`} className="card-link flex h-full flex-col rounded-card focus:outline-none focus-visible:ring-2 focus-visible:ring-brand">
                <div className={`photo-well relative flex aspect-square w-full items-center justify-center overflow-hidden${altSrc && altSrc !== src ? ' has-alt' : ''}`}>
                    {src ? (
                        <Image
                            src={src}
                            alt={imageAlt(image, product.name)}
                            width={400}
                            height={400}
                            priority={priority}
                            className="product-photo h-[88%] w-[88%] object-contain drop-shadow-[0_14px_16px_rgba(11,27,43,0.18)]"
                            sizes="(max-width: 640px) 45vw, 240px"
                        />
                    ) : (
                        <p className="px-4 text-center text-sm text-muted">Photo coming soon</p>
                    )}
                    {src && altSrc && altSrc !== src && (
                        <Image
                            src={altSrc}
                            alt=""
                            width={400}
                            height={400}
                            loading="lazy"
                            className="product-photo-alt absolute inset-0 m-auto h-[88%] w-[88%] object-contain drop-shadow-[0_14px_16px_rgba(11,27,43,0.18)]"
                            sizes="240px"
                        />
                    )}
                </div>
                <div className="flex flex-1 flex-col px-1.5 pt-3">
                    {category && <p className="truncate text-[11px] font-semibold uppercase tracking-wider text-muted">{category}</p>}
                    <Heading className="mt-1 line-clamp-2 min-h-[2.5rem] font-sans text-[15px] font-semibold leading-5 tracking-normal text-ink group-hover:text-brandtext">{product.name}</Heading>
                    <Stars rating={product.averageRating} count={product.reviewCount} />
                </div>
            </Link>
            <div className="card-foot mt-auto flex items-end justify-between gap-2 px-1.5 pb-1 pt-2">
                <div className="min-w-0">
                    {onSale && (
                        <p className="flex items-center gap-1 whitespace-nowrap text-xs text-muted">
                            <span><span className="sr-only">Was </span><span className="line-through">{formatMoney(product.mrp)}</span></span>
                            {percent > 0 && <span className="off-tag"><span aria-hidden="true"><span className="hidden sm:inline">{percent}% OFF</span><span className="sm:hidden">-{percent}%</span></span><span className="sr-only">Save {percent} percent</span></span>}
                        </p>
                    )}
                    <p data-product-price className="tabular whitespace-nowrap text-lg font-extrabold leading-6 tracking-tight text-ink sm:text-[19px] sm:leading-7 xl:text-[22px]">{formatMoney(product.price)}</p>
                </div>
                <AddToCart product={product} variant="card" />
            </div>
        </article>
    )
}
