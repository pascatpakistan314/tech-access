export default function ListingSkeleton() {
    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6" aria-hidden="true">
            <div className="skeleton h-4 w-32 rounded-thumb" />
            <div className="skeleton mt-4 h-9 w-48 rounded-thumb" />
            <div className="skeleton mt-6 h-40 rounded-card" />
            <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index}>
                        <div className="skeleton h-40 rounded-card sm:h-56" />
                        <div className="skeleton mt-2 h-4 w-3/4 rounded-thumb" />
                        <div className="skeleton mt-2 h-4 w-1/3 rounded-thumb" />
                    </div>
                ))}
            </div>
        </div>
    )
}
