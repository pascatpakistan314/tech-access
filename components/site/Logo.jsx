// Brand mark: a charging bolt on a deep-green tile with a lime "power on" dot.
// tone="green" for light backgrounds, tone="light" for the navy footer.
// `uid` keeps the SVG gradient ids unique when the logo appears more than once on a page
// (header and footer), which keeps the HTML valid. Works in server and client components.
export function LogoMark({ className = 'h-10 w-10', uid = 'logo' }) {
    const id = String(uid).replace(/[^a-zA-Z0-9_-]/g, '')
    return (
        <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} aria-hidden="true">
            <defs>
                <linearGradient id={`ta-tile-${id}`} x1="6" y1="2" x2="42" y2="46" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#22C55E" />
                    <stop offset="0.55" stopColor="#15803D" />
                    <stop offset="1" stopColor="#0B3D24" />
                </linearGradient>
                <linearGradient id={`ta-bolt-${id}`} x1="18" y1="9" x2="30" y2="40" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#FFFFFF" />
                    <stop offset="1" stopColor="#DCFCE7" />
                </linearGradient>
            </defs>
            <rect x="1" y="1" width="46" height="46" rx="14" fill={`url(#ta-tile-${id})`} />
            <rect x="1.5" y="1.5" width="45" height="45" rx="13.5" fill="none" stroke="#FFFFFF" strokeOpacity="0.18" />
            <path d="M27.6 8.5 14.8 26.2c-.5.7 0 1.6.8 1.6h7.1l-2.3 10.9c-.2 1 1.1 1.6 1.7.8L34.9 21.8c.5-.7 0-1.6-.8-1.6h-7.1l2.4-10.9c.2-1-1.1-1.6-1.8-.8Z" fill={`url(#ta-bolt-${id})`} />
            <circle cx="37.5" cy="10.5" r="3.2" fill="#A3E635" />
        </svg>
    )
}

export default function Logo({ tone = 'green', uid = 'logo' }) {
    const light = tone === 'light'
    return (
        <span className={`inline-flex min-w-0 items-center gap-2 sm:gap-2.5 ${light ? 'text-white' : 'text-ink'}`}>
            <LogoMark className="h-9 w-9 sm:h-10 sm:w-10" uid={uid} />
            <span className="flex flex-col leading-none">
                <span className="whitespace-nowrap font-display text-[16px] font-bold tracking-tight sm:text-[19px] md:text-[21px]">
                    Tech<span className={light ? 'text-lime' : 'text-brandtext'}> Accessories</span>
                </span>
                <span className={`mt-1 hidden whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.18em] ${light ? '' : 'sm:block'} text-muted`}>
                    Smarter tech · Easier life
                </span>
            </span>
        </span>
    )
}
