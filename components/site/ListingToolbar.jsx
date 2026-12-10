'use client'

export default function ListingToolbar({ values, total, start, end, hasQuery, hasReviews = false }) {
    const submit = (event) => event.currentTarget.form?.requestSubmit()
    const select = 'field min-w-0 flex-1 !w-auto px-3 text-sm sm:flex-none'
    return (
        <div id="listing-controls" className="relative z-20 mb-4 flex flex-col gap-3 text-sm text-ink sm:flex-row sm:items-center sm:justify-between">
            <p>Showing {start}–{end} of {total} products</p>
            {/* One row on phones too: sort takes the room, the page size stays compact. */}
            <div className="flex min-w-0 flex-row items-center gap-2 sm:flex-wrap">
                <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 sm:flex-none"><span className="shrink-0">Sort<span className="max-sm:sr-only"> by</span></span>
                    <select name="sort" defaultValue={values.sort || (hasQuery ? '' : 'best')} onChange={submit} className={select}>
                        {hasQuery && <option value="">Relevance</option>}
                        <option value="best">Best selling</option>
                        <option value="newest">Newest</option>
                        <option value="price-asc">Price low to high</option>
                        <option value="price-desc">Price high to low</option>
                        {hasReviews && <option value="rating">Top rated</option>}
                    </select>
                </label>
                <label className="flex min-h-11 shrink-0 items-center gap-2"><span className="max-sm:sr-only">Show</span>
                    <select name="show" defaultValue={values.show || '16'} onChange={submit} className="field !w-auto px-3 text-sm">
                        <option value="16">16</option>
                        <option value="24">24</option>
                        <option value="32">32</option>
                    </select>
                </label>
            </div>
        </div>
    )
}
