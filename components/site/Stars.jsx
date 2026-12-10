import { IconStar } from './icons'
export default function Stars({ rating = 0, count = 0, hideCount = false }) {
    if (!count || count < 1) return null
    const value = Math.max(0, Math.min(5, Number(rating) || 0))
    const full = Math.round(value)
    return (
        <p className="mt-1 flex items-center gap-1 text-xs text-muted">
            <span className="inline-flex items-center gap-0.5 text-amber-500" aria-hidden="true">
                {Array.from({ length: 5 }, (_, index) => (
                    <IconStar key={index} size={16} weight={index < full ? 'fill' : 'regular'} className={index < full ? '' : 'text-muted'} />
                ))}
            </span>
            {!hideCount && <span>({count})</span>}
            <span className="sr-only">{value.toFixed(1)} out of 5 from {count} {count === 1 ? 'review' : 'reviews'}</span>
        </p>
    )
}
