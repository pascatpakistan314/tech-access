function decode(text) {
    return String(text || '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&#8217;|&#39;|&rsquo;/g, "'")
        .replace(/&amp;/g, '&')
        .replace(/&quot;/g, '"')
        .replace(/\s+/g, ' ')
        .trim()
}

export function subtitleFromShort(html) {
    const paragraph = /<p[^>]*>([\s\S]*?)<\/p>/i.exec(String(html || ''))
    const text = decode(paragraph ? paragraph[1] : html)
    if (text.length < 3) return ''
    return text
}

export function featureBullets(shortHtml, descriptionHtml) {
    const found = []
    for (const html of [shortHtml, descriptionHtml]) {
        for (const match of String(html || '').matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)) {
            const text = decode(match[1])
            if (text.length < 3 || text.length > 180) continue
            if (found.includes(text)) continue
            found.push(text)
            if (found.length === 5) return found
        }
    }
    return found
}

export function specsFromProduct(attributes) {
    return (Array.isArray(attributes) ? attributes : [])
        .filter((attribute) => attribute?.name && attribute.options?.length)
        .map((attribute) => ({ name: attribute.name, value: attribute.options.join(', ') }))
}

export function splitDescription(shortHtml, descriptionHtml) {
    const shortLead = subtitleFromShort(shortHtml)
    const descLead = subtitleFromShort(descriptionHtml)
    const lead = shortLead || descLead
    let body = String(descriptionHtml || '')
    if (lead && descLead && lead.replace(/\s+/g, ' ') === descLead.replace(/\s+/g, ' ')) {
        body = body.replace(/<p[^>]*>[\s\S]*?<\/p>/i, '').trim()
    }
    return { lead, body }
}

export function videoFromHtml(html) {
    const match = String(html || '').match(/https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=[\w-]+|youtu\.be\/[\w-]+|vimeo\.com\/\d+|[^"'\\\s>]+\.mp4)/i)
    return match ? match[0] : ''
}
