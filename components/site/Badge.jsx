import { IconFire, IconShield, IconSparkle, IconStar, IconTag, IconTruck } from './icons'

const ICONS = { fire: IconFire, shield: IconShield, sparkle: IconSparkle, star: IconStar, tag: IconTag, truck: IconTruck }

// One pill shape, 11px bold capitals, an optional duotone icon. Tones match the agreed badge set.
export default function Badge({ badge, size = 'sm', className = '' }) {
    if (!badge) return null
    const Icon = badge.icon ? ICONS[badge.icon] : null
    return (
        <span className={`badge badge-${badge.tone} ${size === 'md' ? 'badge-md' : ''} ${className}`}>
            {Icon ? <Icon size={size === 'md' ? 14 : 12} weight={badge.tone === 'sale' || badge.tone === 'dark' || badge.tone === 'new' ? 'fill' : 'duotone'} aria-hidden="true" /> : null}
            {badge.label}
        </span>
    )
}
