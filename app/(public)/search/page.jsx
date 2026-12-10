import CatalogListing from "@/components/site/CatalogListing";
import { getCatalog } from "@/lib/catalog";
import { brandChoices, catalogHasReviews, hrefWith, listProducts, priceBounds, scopedProducts, sidebarCategories } from "@/lib/listing";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import ProductCard from "@/components/site/ProductCard";
import { getSite } from "@/config/site";
import { pickAddons } from "@/lib/addons";
import { whatsappLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "@/components/site/icons";

export const revalidate = 300;

export async function generateMetadata({ searchParams }) {
    const params = await searchParams;
    const q = String(params?.q || "");
    return pageMetadata({
        title: q ? `Search: ${q}` : "Search",
        description: q ? `Search results for ${q} at Tech Accessories.` : "Search the Tech Accessories catalog.",
        path: q ? `/search?q=${encodeURIComponent(q)}` : "/search",
    });
}

export default async function SearchPage({ searchParams }) {
    const params = await searchParams;
    const q = String(params?.q || "");
    const catalog = await getCatalog();
    const { values, result } = listProducts(catalog.products, params);
    const scope = scopedProducts(catalog.products, { q });
    const site = getSite();
    const noMatches = Boolean(q) && scope.length === 0;
    const popular = noMatches ? pickAddons(catalog.products, [], { limit: 4, maxPrice: Infinity }) : [];
    return (
        <CatalogListing
            action="/search"
            crumbs={[{ name: "Home", href: "/" }, { name: q ? `Search: ${q}` : "Search" }]}
            heading={q ? `Search results for "${q}"` : 'Search'}
            headingCount={q ? result.total : null}
            hero={null}
            values={values}
            result={result}
            sidebarCategories={sidebarCategories(catalog.categories)}
            brands={brandChoices(scope)}
            availability={{ inStock: scope.filter((product) => product.inStock).length, out: scope.filter((product) => !product.inStock).length }}
            priceBounds={priceBounds(scope)}
            hasReviews={catalogHasReviews(catalog.products)}
            makeHref={(page) => hrefWith("/search", values, page)}
            hasQuery={Boolean(q)}
            hideFilters={noMatches}
            empty={q ? (
                <div>
                    <div className="card p-6">
                        <p className="font-medium text-ink">No products matched &ldquo;{q}&rdquo;.</p>
                        <p className="mt-1 text-sm text-body">Try a shorter word, browse a category, or ask us. We can often source it.</p>
                        <a href={whatsappLink(`Hello ${site.name}, I am looking for: ${q}`)} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4"><IconWhatsApp size={18} /> Ask us on WhatsApp</a>
                    </div>
                    <h2 className="mt-8 text-lg font-semibold text-ink">Shop by category</h2>
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {catalog.categories.slice(0, 10).map((category) => (
                            <li key={category.slug}><Link className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-sm text-ink hover:border-brand hover:text-brandtext" href={`/category/${category.slug}`}>{category.name}</Link></li>
                        ))}
                    </ul>
                    {popular.length > 0 && (
                        <>
                            <h2 className="mt-8 text-lg font-semibold text-ink">Products to start with</h2>
                            <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                                {popular.map((product) => <ProductCard key={product.id} product={product} />)}
                            </div>
                        </>
                    )}
                </div>
            ) : <p className="text-muted">Enter a product or category name.</p>}
        />
    );
}
