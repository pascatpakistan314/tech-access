import CatalogListing from "@/components/site/CatalogListing";
import JsonLd from "@/components/site/JsonLd";
import { getCatalog } from "@/lib/catalog";
import { brandChoices, catalogHasReviews, categorySuggestions, hrefWith, listProducts, priceBounds, scopedProducts, sidebarCategories } from "@/lib/listing";
import { absoluteUrl, pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata({ searchParams }) {
    const params = await searchParams;
    const page = Number(params?.page) > 1 ? ` page ${params.page}` : "";
    return pageMetadata({
        title: `Shop${page}`,
        description: "Browse the Tech Accessories catalog, filter by category and price, and sort the results.",
        path: hrefWith("/shop", params || {}, params?.page || 1),
    });
}

export default async function ShopPage({ searchParams }) {
    const params = await searchParams;
    const catalog = await getCatalog();
    const { values, result } = listProducts(catalog.products, params);
    const scope = scopedProducts(catalog.products);
    const photo = scope.find((product) => product.images?.[0]);
    return (
        <>
            <JsonLd data={{
                "@context": "https://schema.org",
                "@type": "ItemList",
                name: "Shop",
                itemListElement: result.items.map((product, index) => ({
                    "@type": "ListItem",
                    position: (result.page - 1) * result.perPage + index + 1,
                    url: absoluteUrl(`/product/${product.slug}`),
                    name: product.name,
                })),
            }} />
            <CatalogListing
                action="/shop"
                crumbs={[{ name: "Home", href: "/" }, { name: "Shop" }]}
                hero={{
                    eyebrow: `All products · ${catalog.products.length}`,
                    title: "Shop the catalog.",
                    text: "Phone, home, and car accessories, dispatched from Multan.",
                    image: photo?.images?.[0],
                    imageAlt: photo ? `Shop: ${photo.name}` : "Shop",
                    cta: "Shop the collection",
                    href: "#products",
                }}
                values={values}
                result={result}
                sidebarCategories={sidebarCategories(catalog.categories)}
                brands={brandChoices(scope)}
                hasReviews={catalogHasReviews(catalog.products)}
                suggestions={categorySuggestions(catalog.categories, catalog.products)}
                availability={{ inStock: scope.filter((product) => product.inStock).length, out: scope.filter((product) => !product.inStock).length }}
                priceBounds={priceBounds(scope)}
                makeHref={(page) => hrefWith("/shop", values, page)}
            />
        </>
    );
}
