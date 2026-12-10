export default function ShopControls({ categories, values, action = '/shop' }) {
    return (
        <form action={action} method="get" className="grid gap-3">
            <div>
                <label htmlFor="category" className="text-xs font-medium text-body">Category</label>
                <select id="category" name="category" defaultValue={values.category || ''} className="field mt-1">
                    <option value="">All categories</option>
                    {categories.map((category) => (
                        <option key={category.slug} value={category.slug}>{category.name}</option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="min" className="text-xs font-medium text-body">Min price (Rs)</label>
                <input id="min" name="min" type="number" min="0" defaultValue={values.min || ''} className="field mt-1" />
            </div>
            <div>
                <label htmlFor="max" className="text-xs font-medium text-body">Max price (Rs)</label>
                <input id="max" name="max" type="number" min="0" defaultValue={values.max || ''} className="field mt-1" />
            </div>
            <div>
                <label htmlFor="sort" className="text-xs font-medium text-body">Sort</label>
                <select id="sort" name="sort" defaultValue={values.sort || 'newest'} className="field mt-1">
                    <option value="newest">Newest</option>
                    <option value="popular">Popularity</option>
                    <option value="price-asc">Price: low to high</option>
                    <option value="price-desc">Price: high to low</option>
                </select>
            </div>
            <label className="flex items-center gap-2 text-sm text-body">
                <input type="checkbox" name="instock" value="1" defaultChecked={values.instock === '1'} />
                In stock
            </label>
            {values.q ? <input type="hidden" name="q" value={values.q} /> : null}
            {values.tag ? <input type="hidden" name="tag" value={values.tag} /> : null}
            <button type="submit" className="btn btn-primary">Apply</button>
        </form>
    )
}
