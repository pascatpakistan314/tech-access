export default function ProductSkeleton() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-hidden="true">
            <div className="skeleton h-4 w-48 rounded-thumb" />
            <div className="mt-8 grid gap-10 lg:grid-cols-2">
                <div className="skeleton h-64 rounded-card sm:h-[28rem]" />
                <div>
                    <div className="skeleton h-10 w-3/4 rounded-thumb" />
                    <div className="skeleton mt-4 h-8 w-32 rounded-thumb" />
                    <div className="skeleton mt-6 h-12 w-40 rounded-full" />
                </div>
            </div>
        </div>
    )
}
