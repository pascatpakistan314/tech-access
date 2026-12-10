'use client'

export default function ListingToolbar({ values, total, start, end, hasQuery, hasReviews = false }) {
    const submit = (event) => event.currentTarget.form?.requestSubmit()
    const select = 'field min-w-0 flex-1 !w-auto px-3 text-sm sm:flex-none'
    return (
        <div id="listing-controls" className="relative z-20 mb-4 flex flex-col gap-3 text-sm text-ink sm:flex-row sm:items-center sm:justify-between">
            <p>Showing {start}–{end} of {total} products</p>
            <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
                <label className="flex min-h-11 min-w-0 items-center gap-2">Sort by
                    <select name="sort" defaultValue={values.sort || (hasQuery ? '' : 'best')} onChange={submit} className={select}>
                        {hasQuery && <option value="">Relevance</option>}
                        <option value="best">Best selling</option>
                        <option value="newest">Newest</option>
                        <option value="price-asc">Price low to high</option>
                        <option value="price-desc">Price high to low</option>
                        {hasReviews && <option value="rating">Top rated</option>}
                    </select>
                </label>
                <label className="flex min-h-11 min-w-0 items-center gap-2">Show
                    <select name="show" defaultValue={values.show || '16'} onChange={submit} className={select}>
                        <option value="16">16</option>
                        <option value="24">24</option>
                        <option value="32">32</option>
                    </select>
                </label>
            </div>
        </div>
    )
}
