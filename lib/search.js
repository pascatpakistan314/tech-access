const SYNONYMS = [
    [/powerbanks?/g, 'power bank'],
    [/airpods?/g, 'earbuds'],
    [/chargr/g, 'charger'],
    [/chager/g, 'charger'],
    [/earpods?/g, 'earbuds'],
    [/handsfree/g, 'earphones'],
]

export function expandQuery(value) {
    let text = String(value || '').trim().toLowerCase()
    for (const [pattern, replacement] of SYNONYMS) text = text.replace(pattern, replacement)
    return text.replace(/\s+/g, ' ').trim()
}

function levenshtein(left, right) {
    if (left === right) return 0
    if (!left.length) return right.length
    if (!right.length) return left.length
    const row = Array.from({ length: right.length + 1 }, (_, index) => index)
    for (let i = 1; i <= left.length; i += 1) {
        let previous = i - 1
        row[0] = i
        for (let j = 1; j <= right.length; j += 1) {
            const saved = row[j]
            const cost = left[i - 1] === right[j - 1] ? 0 : 1
            row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + cost)
            previous = saved
        }
    }
    return row[right.length]
}

export function matchesQuery(product, raw) {
    const query = expandQuery(raw)
    if (!query) return true
    const haystack = `${product.name} ${product.categoryName || ''} ${(product.tags || []).map((tag) => tag.name).join(' ')}`.toLowerCase()
    if (haystack.includes(query)) return true
    return query.split(' ').every((word) => {
        if (word.length < 2) return true
        if (haystack.includes(word)) return true
        const limit = word.length >= 6 ? 2 : 1
        return haystack.split(/[^a-z0-9]+/).some((token) => token && levenshtein(token, word) <= limit)
    })
}
