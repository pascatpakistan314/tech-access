import ReviewForm from '@/components/site/ReviewForm'
import Stars from '@/components/site/Stars'

function when(value) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) || date.getFullYear() < 2000 ? '' : date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Real WooCommerce reviews only (status approved). Nothing is seeded or estimated.
export default function ReviewList({ productId, productName = '', average = 0, count = 0, reviews = [] }) {
    const shown = reviews.length || 0
    const total = Math.max(count, shown)
    const avg = Number(average) || (shown ? reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / shown : 0)
    const buckets = [5, 4, 3, 2, 1].map((star) => ({
        star,
        total: reviews.filter((review) => Math.round(Number(review.rating) || 0) === star).length,
    }))
    if (total === 0) {
        // 2.4: no reviews yet, so keep it to one compact row with the form folded away.
        return (
            <div className="relative">
                <div className="sm:pr-44">
                    <h2 id="reviews-title" className="text-lg font-semibold text-ink">Customer reviews</h2>
                    <p className="mt-0.5 text-sm text-body">No reviews yet{productName ? ` for ${productName}` : ''}. Bought it? Be the first to review.</p>
                </div>
            <details className="group">
                {/* Headings may not sit inside a summary's inner span (W3C), so the summary only holds the toggle. */}
                <summary className="mt-3 flex cursor-pointer list-none sm:absolute sm:right-0 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2 group-open:sm:top-0 group-open:sm:translate-y-0 [&::-webkit-details-marker]:hidden">
                    <span className="btn btn-outline min-h-11 group-open:hidden">Write a review</span>
                    <span className="btn btn-outline min-h-11 hidden group-open:inline-flex">Close</span>
                </summary>
                <div className="mt-4 rounded-card bg-mint p-5">
                    <ReviewForm productId={productId} />
                </div>
            </details>
            </div>
        )
    }
    return (
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
                <h2 id="reviews-title" className="text-2xl font-bold text-ink">Customer reviews</h2>
                {total > 0 ? (
                    <div className="mt-4 flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="shrink-0">
                            <p className="text-4xl font-bold text-ink">{avg.toFixed(1)}<span className="text-base font-medium text-muted"> / 5</span></p>
                            <Stars rating={avg} count={total} />
                            <p className="text-xs text-muted">{total} {total === 1 ? 'review' : 'reviews'}</p>
                        </div>
                        {shown > 0 && (
                            <ul className="w-full max-w-sm space-y-1 text-xs text-muted" aria-label="Rating distribution">
                                {buckets.map((bucket) => (
                                    <li key={bucket.star} className="grid grid-cols-[3rem_1fr_2rem] items-center gap-2">
                                        <span>{bucket.star} star</span>
                                        <span className="h-2 overflow-hidden rounded-full bg-mint">
                                            <span className="block h-full rounded-full bg-brand" style={{ width: `${(bucket.total / shown) * 100}%` }} />
                                        </span>
                                        <span>{bucket.total}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : (
                    <p className="mt-3 text-sm text-body">No reviews yet{productName ? ` for ${productName}` : ''}. Bought it? Be the first to tell other customers how it works.</p>
                )}
                {shown > 0 && (
                    <ul className="mt-6 divide-y divide-line">
                        {reviews.map((review) => (
                            <li key={review.id} className="py-4">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <p className="text-sm font-semibold text-ink">{review.user?.name || 'Customer'}</p>
                                    <Stars rating={review.rating} count={1} hideCount />
                                    {when(review.createdAt) && <p className="text-xs text-muted">{when(review.createdAt)}</p>}
                                </div>
                                {review.review && <p className="mt-1 text-sm leading-6 text-body">{review.review}</p>}
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <div className="rounded-card bg-mint p-5">
                <ReviewForm productId={productId} />
            </div>
        </div>
    )
}
