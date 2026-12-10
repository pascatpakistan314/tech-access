// Shown while the saved cart is read from this browser, so the empty state never flashes.
export default function CartSkeleton({ title = 'Your cart' }) {
    return (
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:py-8" aria-busy="true">
            <h1 className="page-title">{title}</h1>
            <p className="sr-only" role="status">Loading your cart…</p>
            <div className="mt-6 grid items-start gap-8 md:grid-cols-[1fr_340px]">
                <ul className="space-y-3">
                    {[0, 1].map((key) => (
                        <li key={key} className="card flex items-center gap-4 p-4">
                            <span className="skeleton size-16 shrink-0 rounded-thumb" />
                            <span className="flex-1 space-y-2">
                                <span className="skeleton block h-4 w-2/3 rounded" />
                                <span className="skeleton block h-3 w-1/3 rounded" />
                            </span>
                            <span className="skeleton h-4 w-16 rounded" />
                        </li>
                    ))}
                </ul>
                <div className="card space-y-3 p-6">
                    <span className="skeleton block h-5 w-1/2 rounded" />
                    <span className="skeleton block h-4 w-full rounded" />
                    <span className="skeleton block h-4 w-full rounded" />
                    <span className="skeleton block h-11 w-full rounded-full" />
                </div>
            </div>
        </div>
    )
}
