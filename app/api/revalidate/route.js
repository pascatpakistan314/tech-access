import { revalidatePath } from 'next/cache'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request) {
    const provided = request.headers.get('x-revalidate-secret') || ''
    const expected = process.env.REVALIDATE_SECRET || ''
    if (!expected || provided !== expected) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 })
    }
    let body = {}
    try {
        body = await request.json()
    } catch {
        body = {}
    }
    const paths = ['/', '/shop', '/sitemap.xml']
    if (body.slug) paths.push(`/product/${body.slug}`)
    if (body.category) paths.push(`/category/${body.category}`)
    if (body.path && String(body.path).startsWith('/') && !String(body.path).startsWith('//')) paths.push(String(body.path))
    for (const path of paths) revalidatePath(path)
    return Response.json({ revalidated: paths })
}
