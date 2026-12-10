const ALLOWED = new Set(['p', 'br', 'strong', 'b', 'em', 'i', 'ul', 'ol', 'li', 'h2', 'h3', 'h4', 'a', 'blockquote'])

export function sanitizeHtml(input) {
    let html = String(input || '')
    html = html.replace(/<!--[\s\S]*?-->/g, '')
    html = html.replace(/<(script|style|iframe|object|embed|form|svg)[\s\S]*?<\/\1>/gi, '')
    html = html.replace(/<(script|style|iframe|object|embed|form|svg)[^>]*\/?>/gi, '')
    html = html.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (match, tag, attrs) => {
        const name = tag.toLowerCase()
        if (!ALLOWED.has(name)) return ''
        if (match.startsWith('</')) return `</${name}>`
        if (name === 'br') return '<br />'
        if (name === 'a') {
            const href = /\shref\s*=\s*(["'])(https?:\/\/[^"']+)\1/i.exec(attrs)
            return href ? `<a href="${href[2]}" rel="noopener noreferrer">` : '<a>'
        }
        return `<${name}>`
    })
    return html
}
