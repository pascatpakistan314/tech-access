'use client'

const VIEWS = [
    { value: '', label: 'Grid view', icon: <path d="M2 2h4v4H2zM8 2h4v4H8zM14 2h4v4h-4zM2 8h4v4H2zM8 8h4v4H8zM14 8h4v4h-4zM2 14h4v4H2zM8 14h4v4H8zM14 14h4v4h-4z" /> },
    { value: 'large', label: 'Large view', icon: <path d="M2 2h7v7H2zM11 2h7v7h-7zM2 11h7v7H2zM11 11h7v7h-7z" /> },
    { value: 'list', label: 'List view', icon: <path d="M2 3h4v4H2zM8 4h10v2H8zM2 8.5h4v4H2zM8 9.5h10v2H8zM2 14h4v4H2zM8 15h10v2H8z" /> },
]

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
                <fieldset className="view-switch shrink-0">
                    <legend className="sr-only">Product view</legend>
                    {VIEWS.map((view) => (
                        <label key={view.value || 'grid'} title={view.label}>
                            <input type="radio" name="view" value={view.value} defaultChecked={(values.view || '') === view.value} onChange={submit} className="sr-only" />
                            <span className="sr-only">{view.label}</span>
                            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="currentColor">{view.icon}</svg>
                        </label>
                    ))}
                </fieldset>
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
