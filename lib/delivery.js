// Delivery estimate from the store's real shipping rules: working days are Monday to Saturday,
// Multan 1-2 working days, other cities 2-5 working days, counted from the next working day.
const RANGES = { local: [1, 2], other: [2, 5] }

function addWorkingDays(start, days) {
    const date = new Date(start)
    let left = days
    while (left > 0) {
        date.setDate(date.getDate() + 1)
        if (date.getDay() !== 0) left -= 1
    }
    return date
}

export function deliveryWindow(city, now = new Date(), localCity = 'Multan') {
    const local = String(city || '').trim().toLowerCase() === localCity.toLowerCase()
    const [min, max] = local ? RANGES.local : RANGES.other
    return { from: addWorkingDays(now, min), to: addWorkingDays(now, max), local, min, max }
}

export function formatDay(date) {
    return date.toLocaleDateString('en-PK', { weekday: 'short', day: 'numeric', month: 'short' })
}
