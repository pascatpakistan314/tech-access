import { getSite } from '@/config/site'
import { formatMoney } from '@/lib/money'

export function whatsappLink(message) {
    const site = getSite()
    return `${site.whatsappUrl}?text=${encodeURIComponent(message)}`
}

export function productWhatsapp({ name, variation, quantity, price, url }) {
    const lines = [
        'Hello Tech Accessories, I want to order:',
        name,
        `Option: ${variation || 'Standard'}`,
        `Quantity: ${quantity || 1}`,
        `Price: ${formatMoney(price)}`,
        url,
    ]
    return whatsappLink(lines.join('\n'))
}

// totals: { subtotal, fee, city, total } from the same numbers the order summary shows.
// A plain number is still accepted (treated as subtotal with no delivery line).
export function cartWhatsapp(lines, totals) {
    const t = typeof totals === 'number' ? { subtotal: totals, total: totals } : (totals || {})
    const body = [
        'Hello Tech Accessories, I want to order:',
        ...lines.map((line) => `${line.name} × ${line.quantity} — ${formatMoney(line.price * line.quantity)}`),
        `Subtotal: ${formatMoney(t.subtotal ?? 0)}`,
        ...(t.city ? [`Delivery to ${t.city}: ${t.fee === 0 ? 'Free' : formatMoney(t.fee ?? 0)}`] : []),
        `Total: ${formatMoney(t.total ?? t.subtotal ?? 0)}`,
    ]
    return whatsappLink(body.join('\n'))
}
