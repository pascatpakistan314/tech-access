export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request) {
    const text = await request.text()
    try {
        const metric = JSON.parse(text)
        console.log('[vitals]', metric.name, Math.round(metric.value), metric.rating || '', metric.id || '')
    } catch {
        console.log('[vitals]', 'unparsed')
    }
    return new Response(null, { status: 204 })
}
