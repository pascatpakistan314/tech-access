export function currencySymbol() {
    return process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'Rs'
}

export function formatMoney(amount) {
    const rounded = Math.round(Number(amount) || 0)
    const formatted = new Intl.NumberFormat('en-PK', {
        maximumFractionDigits: 0,
    }).format(rounded)
    return `${currencySymbol()} ${formatted}`
}
