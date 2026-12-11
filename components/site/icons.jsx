// One icon set for the whole storefront: Phosphor (MIT). Every icon goes through this
// module so size, weight and colour stay uniform. `/ssr` builds render the same in
// server and client components.
//
// Weights used on the site:
//   regular  – navigation, buttons, inline text (default)
//   duotone  – feature icons in tiles (trust strip, footer, empty states)
//   fill     – selected states (saved to wishlist, rated stars)
//   bold     – tiny glyphs inside steppers and checklists
import {
    ArrowCounterClockwise,
    ArrowRight,
    BatteryCharging,
    Car,
    CaretDown,
    CookingPot,
    DeviceMobile,
    Headphones,
    Heartbeat,
    Lightbulb,
    Wrench,
    CaretLeft,
    CaretRight,
    Pause,
    Play,
    Check,
    CheckCircle,
    Clock,
    CreditCard,
    Envelope,
    FacebookLogo,
    Fan,
    Fire,
    Handbag,
    Headset,
    Heart,
    House,
    InstagramLogo,
    Lightning,
    List,
    MagnifyingGlass,
    MapPin,
    Minus,
    Money,
    Phone,
    Plus,
    SealCheck,
    Sparkle,
    ShieldCheck,
    ShoppingCartSimple,
    SquaresFour,
    Star,
    Tag,
    Timer,
    Trash,
    Truck,
    User,
    WhatsappLogo,
    X,
    YoutubeLogo,
} from '@phosphor-icons/react/dist/ssr'
import { createElement } from 'react'

const WEIGHTS = new Set(['thin', 'light', 'regular', 'bold', 'fill', 'duotone'])

function make(Glyph, name) {
    function Icon({ weight = 'regular', size = 24, strokeWidth, ...props }) {
        // strokeWidth is accepted for backwards compatibility with the old Lucide wrapper and ignored:
        // Phosphor controls line weight through `weight`.
        void strokeWidth
        return <Glyph size={size} weight={WEIGHTS.has(weight) ? weight : 'regular'} aria-hidden="true" {...props} />
    }
    Icon.displayName = `Icon${name}`
    return Icon
}

export const IconTruck = make(Truck, 'Truck')
export const IconMoney = make(Money, 'Money')
export const IconReturns = make(ArrowCounterClockwise, 'Returns')
export const IconChecked = make(SealCheck, 'Checked')
export const IconShield = make(ShieldCheck, 'Shield')
export const IconSearch = make(MagnifyingGlass, 'Search')
export const IconUser = make(User, 'User')
export const IconHeart = make(Heart, 'Heart')
export const IconCart = make(ShoppingCartSimple, 'Cart')
export const IconBag = make(Handbag, 'Bag')
export const IconMenu = make(List, 'Menu')
export const IconCaretDown = make(CaretDown, 'CaretDown')
export const IconCaretLeft = make(CaretLeft, 'CaretLeft')
export const IconCaretRight = make(CaretRight, 'CaretRight')
export const IconPause = make(Pause, 'Pause')
export const IconPlay = make(Play, 'Play')
export const IconArrowRight = make(ArrowRight, 'ArrowRight')
export const IconCheck = make(Check, 'Check')
export const IconCheckCircle = make(CheckCircle, 'CheckCircle')
export const IconClose = make(X, 'Close')
export const IconTrash = make(Trash, 'Trash')
export const IconMinus = make(Minus, 'Minus')
export const IconPlus = make(Plus, 'Plus')
export const IconMapPin = make(MapPin, 'MapPin')
export const IconMail = make(Envelope, 'Mail')
export const IconPhone = make(Phone, 'Phone')
export const IconClock = make(Clock, 'Clock')
export const IconCard = make(CreditCard, 'Card')
export const IconHome = make(House, 'Home')
export const IconGrid = make(SquaresFour, 'Grid')
export const IconStar = make(Star, 'Star')
export const IconZap = make(Lightning, 'Zap')
export const IconSparkle = make(Sparkle, 'Sparkle')
export const IconHeadset = make(Headset, 'Headset')
export const IconTag = make(Tag, 'Tag')
export const IconFire = make(Fire, 'Fire')
export const IconTimer = make(Timer, 'Timer')
export const IconCar = make(Car, 'Car')
export const IconFan = make(Fan, 'Fan')
export const IconBattery = make(BatteryCharging, 'Battery')
export const IconHeadphones = make(Headphones, 'Headphones')
export const IconHeartbeat = make(Heartbeat, 'Heartbeat')
export const IconCookingPot = make(CookingPot, 'CookingPot')
export const IconLightbulb = make(Lightbulb, 'Lightbulb')
export const IconDeviceMobile = make(DeviceMobile, 'DeviceMobile')
export const IconWrench = make(Wrench, 'Wrench')
export const IconWhatsApp = make(WhatsappLogo, 'WhatsApp')
export const IconFacebook = make(FacebookLogo, 'Facebook')
export const IconInstagram = make(InstagramLogo, 'Instagram')
export const IconYoutube = make(YoutubeLogo, 'Youtube')

// Feature icon: solid white glyph on a glossy gradient tile. The tile colour follows the
// meaning of the icon (delivery green, money amber, returns blue, ...), so the same idea
// always wears the same colour across the site. `hue` overrides the automatic choice.
const HUES = {
    Truck: 'green', WhatsApp: 'green', Bag: 'green', Cart: 'green', CheckCircle: 'green', Headset: 'green',
    Money: 'amber', Clock: 'amber', Zap: 'amber', Tag: 'amber', Timer: 'amber', Lightbulb: 'amber', Star: 'amber',
    Returns: 'blue', Phone: 'blue', Card: 'blue', DeviceMobile: 'blue', Car: 'blue', Search: 'blue',
    Shield: 'violet', Checked: 'violet', Headphones: 'violet', Sparkle: 'violet', User: 'violet',
    Mail: 'rose', MapPin: 'rose', Heart: 'rose', Heartbeat: 'rose', Fire: 'rose',
    Fan: 'teal', Battery: 'teal', Wrench: 'teal', CookingPot: 'teal', Home: 'teal', Grid: 'teal',
}

export function iconHue(Icon) {
    const name = String(Icon?.displayName || '').replace(/^Icon/, '')
    return HUES[name] || 'green'
}

// `tone` is kept for older call sites: "plain" renders the bare glyph, every other tone is a tile.
export function IconBadge({ icon: Icon, size = 44, iconSize, tone = 'mint', hue, className = '' }) {
    if (tone === 'plain') return <Icon size={iconSize || Math.round(size * 0.56)} weight="duotone" className={`text-icon ${className}`} />
    const glyph = iconSize ? Math.round(iconSize * 1.05) : Math.round(size * 0.52)
    return (
        <span
            className={`icon-badge inline-flex shrink-0 items-center justify-center ${className}`}
            data-hue={hue || iconHue(Icon)}
            style={{ width: size, height: size }}
        >
            <Icon size={glyph} weight="fill" />
        </span>
    )
}

// One icon per department. Unknown categories fall back to the grid icon.
const CATEGORY_ICONS = [
    [/health|personal-care|medical/, IconHeartbeat],
    [/audio|sound|speaker/, IconHeadphones],
    [/(^|-)car(-|$)|vehicle|auto/, IconCar],
    [/fan|cool/, IconFan],
    [/kitchen|appliance/, IconCookingPot],
    [/safety|security/, IconShield],
    [/light/, IconLightbulb],
    [/mobile|computer|phone/, IconDeviceMobile],
    [/power|charg/, IconBattery],
    [/tool|measure/, IconWrench],
]

export function categoryIcon(slug = '') {
    const key = String(slug).toLowerCase()
    const hit = CATEGORY_ICONS.find(([pattern]) => pattern.test(key))
    return hit ? hit[1] : IconGrid
}

// Renders the department icon as an element (no component created during render).
export function renderCategoryIcon(slug, props = {}) {
    return createElement(categoryIcon(slug), props)
}
