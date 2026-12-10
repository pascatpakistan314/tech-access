import { assertSameSite, jsonError } from '@/lib/api-error'
import { getCatalog } from '@/lib/catalog'
import { queryProducts } from '@/lib/catalog-query'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function GET(request) {
    try {
        assertSameSite(request)
        const query = new URL(request.url).searchParams.get('q') || ''
        if (query.trim().length < 2) return Response.json({ products: [] })
        const catalog = await getCatalog()
        const { items, total } = queryProducts(catalog.products, { q: query, perPage: 12 })
        return Response.json({
            total,
            products: items.map((product) => ({
                id: product.id,
                slug: product.slug,
                name: product.name,
                price: product.price,
                image: typeof product.images?.[0]?.src === 'string' ? product.images[0].src : '',
            })),
        })
    } catch (error) {
        return jsonError(error)
    }
}
