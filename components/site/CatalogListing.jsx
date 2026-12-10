import Breadcrumbs from '@/components/site/Breadcrumbs'
import CategoryHero from '@/components/site/CategoryHero'
import FilterDrawer from '@/components/site/FilterDrawer'
import ListingToolbar from '@/components/site/ListingToolbar'
import Pagination from '@/components/site/Pagination'
import PriceFields from '@/components/site/PriceFields'
import ProductCard from '@/components/site/ProductCard'
import Reveal from '@/components/site/Reveal'
import TrustStrip from '@/components/site/TrustStrip'
import { mediaSrc } from '@/lib/media'
import Image from 'next/image'
import Link from 'next/link'

export default function CatalogListing({
    action,
    crumbs,
    hero,
    values,
    result,
    sidebarCategories = [],
    currentSlug = '',
    brands = [],
    availability = { inStock: 0, out: 0 },
    priceBounds = { min: 0, max: 0 },
    makeHref,
    empty,
    hasQuery = false,
    hasReviews = false,
    heading = '',
    headingCount = null,
    suggestions = [],
    hideFilters = false,
}) {
    const start = result.total === 0 ? 0 : (result.page - 1) * result.perPage + 1
    const end = Math.min(result.total, result.page * result.perPage)
    const base = values.q ? `${action}?q=${encodeURIComponent(values.q)}` : action
    const join = base.includes('?') ? '&' : '?'
    // Quick price bands, shown only where the listing has products in range.
    const bands = [
        { label: 'Under Rs 1,000', min: '', max: '1000' },
        { label: 'Rs 1,000 to 3,000', min: '1000', max: '3000' },
        { label: 'Rs 3,000 to 5,000', min: '3000', max: '5000' },
        { label: 'Over Rs 5,000', min: '5000', max: '' },
    ].filter((band) => (band.min === '' || Number(band.min) < priceBounds.max) && (band.max === '' || Number(band.max) > priceBounds.min))
    const bandHref = (band) => `${base}${join}${[band.min && `min=${band.min}`, band.max && `max=${band.max}`].filter(Boolean).join('&')}#products`
    const filtered = (values.min !== '' && Number(values.min) > priceBounds.min) || (values.max !== '' && Number(values.max) < priceBounds.max) || values.instock === '1' || values.outstock === '1' || Boolean(values.brand)
    const gridClass = values.view === 'list' ? 'view-list grid grid-cols-1 gap-3' : values.view === 'large' ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3' : 'grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4'
    return (
        <div className="bg-white">
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
                {hero ? <CategoryHero {...hero} crumbs={crumbs} /> : (
                    <>
                        <Breadcrumbs items={crumbs} />
                        {heading && (
                            <div className="mb-4">
                                <h1 className="page-title">{heading}</h1>
                                {headingCount != null && <p className="mt-1 text-sm text-ink">{headingCount} {headingCount === 1 ? 'product' : 'products'}</p>}
                            </div>
                        )}
                    </>
                )}
                <form action={action} method="get" className="mt-6">
                    {values.q ? <input type="hidden" name="q" value={values.q} /> : null}
                    <div className={`grid items-start gap-6 ${hideFilters ? '' : 'lg:grid-cols-[15rem_1fr]'}`}>
                        {!hideFilters && <FilterDrawer>
                            {filtered && <Link href={`${base}#products`} className="btn btn-dark mb-4 w-full">Clear all filters</Link>}
                            {bands.length > 1 && (
                                <div className="mb-5">
                                    <p className="text-sm font-semibold text-ink">Shop by price</p>
                                    <ul className="mt-2 flex flex-wrap gap-2">
                                        {bands.map((band) => {
                                            const on = String(values.min || '') === band.min && String(values.max || '') === band.max
                                            return <li key={band.label}><Link href={bandHref(band)} aria-current={on ? 'true' : undefined} className={`band-chip${on ? ' is-on' : ''}`}>{band.label}</Link></li>
                                        })}
                                    </ul>
                                </div>
                            )}
                            <PriceFields minBound={priceBounds.min} maxBound={priceBounds.max} min={values.min} max={values.max} />
                            {sidebarCategories.length > 0 && (
                                <div className="mt-6">
                                    <p className="text-sm font-semibold text-ink">Categories</p>
                                    <ul className="mt-2 space-y-1 text-sm">
                                        {sidebarCategories.map((category) => (
                                            <li key={category.slug}>
                                                <Link href={`/category/${category.slug}`} className={`flex min-h-11 items-center justify-between rounded-thumb px-2 hover:bg-mint ${category.slug === currentSlug ? 'bg-mint font-medium text-brandtext' : 'text-ink'}`}>
                                                    <span>{category.name}</span>
                                                    <span className="text-xs text-muted">{category.count}</span>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            {brands.length > 0 && (
                                <fieldset className="mt-6">
                                    <legend className="text-sm font-semibold text-ink">Brand</legend>
                                    <label className="mt-2 flex min-h-11 items-center gap-2 text-sm"><input type="radio" name="brand" value="" defaultChecked={!values.brand} /> All</label>
                                    {brands.map((brand) => (
                                        <label key={brand.slug} className="mt-1 flex min-h-11 items-center gap-2 text-sm">
                                            <input type="radio" name="brand" value={brand.slug} defaultChecked={values.brand === brand.slug} />
                                            {brand.name} <span className="text-xs text-muted">({brand.count})</span>
                                        </label>
                                    ))}
                                </fieldset>
                            )}
                            <fieldset className="mt-6">
                                <legend className="text-sm font-semibold text-ink">Availability</legend>
                                <label className="mt-2 flex min-h-11 items-center gap-3 text-sm">
                                    <input className="h-5 w-5 accent-brand" type="checkbox" name="instock" value="1" defaultChecked={values.instock === '1'} />
                                    In stock <span className="text-xs text-muted">({availability.inStock})</span>
                                </label>
                                <label className="mt-1 flex min-h-11 items-center gap-3 text-sm">
                                    <input className="h-5 w-5 accent-brand" type="checkbox" name="outstock" value="1" defaultChecked={values.outstock === '1'} />
                                    Out of stock <span className="text-xs text-muted">({availability.out})</span>
                                </label>
                            </fieldset>
                        </FilterDrawer>}
                        <div id="products" className="min-w-0 pb-4">
                            {!hideFilters && <ListingToolbar values={values} total={result.total} start={start} end={end} hasQuery={hasQuery} hasReviews={hasReviews} />}
                            {result.items.length ? (
                                <Reveal className={`stagger ${gridClass}`}>
                                    {result.items.map((product) => <ProductCard key={product.id} product={product} headingLevel={2} />)}
                                </Reveal>
                            ) : (
                                empty || <p className="text-ink">No products match those filters.</p>
                            )}
                            {result.total < 8 && suggestions.length > 0 && (
                                <section className="mt-10">
                                    <h2 className="text-xl font-semibold text-ink">More categories</h2>
                                    <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                                        {suggestions.map((category) => {
                                            const src = mediaSrc(category.image)
                                            return (
                                                <Link key={category.slug} href={`/category/${category.slug}`} className="mint-tile flex h-full flex-col items-center p-4 text-center shadow-sm">
                                                    <span className="flex h-28 w-full items-center justify-center">
                                                        {src && <Image src={src} alt={category.imageAlt || category.name} width={200} height={200} className="max-h-24 w-auto object-contain" sizes="140px" />}
                                                    </span>
                                                    <span className="mt-3 text-sm font-medium text-ink">{category.name}</span>
                                                </Link>
                                            )
                                        })}
                                    </div>
                                </section>
                            )}
                            <Pagination page={result.page} pages={result.pages} makeHref={makeHref} />
                        </div>
                    </div>
                </form>
            </div>
            <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6"><TrustStrip variant="card" /></div>
        </div>
    )
}
