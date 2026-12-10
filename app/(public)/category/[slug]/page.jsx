import CatalogListing from "@/components/site/CatalogListing";
import JsonLd from "@/components/site/JsonLd";
import { getCatalog } from "@/lib/catalog";
import { categoryCopy } from "@/lib/category-copy";
import { brandChoices, catalogHasReviews, categorySuggestions, hrefWith, listProducts, priceBounds, scopedProducts, sidebarCategories } from "@/lib/listing";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { notFound, redirect } from "next/navigation";

export const revalidate = 300;

export async function generateMetadata({ params, searchParams }) {
    const { slug } = await params;
    const query = await searchParams;
    const catalog = await getCatalog();
    const category = catalog.categories.find((item) => item.slug === slug);
    if (!category) return pageMetadata({ title: "Category", description: "Category", path: "/shop" });
    const copy = categoryCopy(category.slug, category.name);
    return pageMetadata({
        title: category.name,
        description: category.description || copy.text,
        path: hrefWith(`/category/${slug}`, query || {}, query?.page || 1),
        image: category.image,
        alt: category.image?.alt || category.name,
    });
}

export default async function CategoryPage({ params, searchParams }) {
    const { slug } = await params;
    const query = await searchParams;
    const catalog = await getCatalog();
    if (query?.category && query.category !== slug) redirect(`/category/${query.category}`);
    const category = catalog.categories.find((item) => item.slug === slug);
    if (!category) notFound();
    const { values, result } = listProducts(catalog.products, { ...query, category: slug });
    const scope = scopedProducts(catalog.products, { category: slug });
    const photo = scope.find((product) => product.images?.[0]);
    const copy = categoryCopy(category.slug, category.name);
    const crumbs = [
        { name: "Home", href: "/" },
        { name: category.name },
    ];
    return (
        <>
            <JsonLd data={[
                {
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    itemListElement: crumbs.map((crumb, index) => ({
                        "@type": "ListItem",
                        position: index + 1,
                        name: crumb.name,
                        item: absoluteUrl(crumb.href || `/category/${slug}`),
                    })),
                },
                {
                    "@context": "https://schema.org",
                    "@type": "ItemList",
                    name: category.name,
                    itemListElement: result.items.map((product, index) => ({
                        "@type": "ListItem",
                        position: index + 1,
                        url: absoluteUrl(`/product/${product.slug}`),
                        name: product.name,
                    })),
                },
            ]} />
            <CatalogListing
                action={`/category/${slug}`}
                crumbs={crumbs}
                hero={{
                    eyebrow: `${category.name} · ${scope.length} ${scope.length === 1 ? "product" : "products"}`,
                    title: copy.title,
                    text: copy.text,
                    image: photo?.images?.[0],
                    imageAlt: photo ? `${category.name}: ${photo.name}` : category.name,
                    cta: "Shop the collection",
                    href: "#products",
                }}
                values={values}
                result={result}
                sidebarCategories={sidebarCategories(catalog.categories, category)}
                currentSlug={slug}
                brands={brandChoices(scope)}
                hasReviews={catalogHasReviews(catalog.products)}
                suggestions={categorySuggestions(catalog.categories, catalog.products, slug)}
                availability={{ inStock: scope.filter((product) => product.inStock).length, out: scope.filter((product) => !product.inStock).length }}
                priceBounds={priceBounds(scope)}
                makeHref={(page) => hrefWith(`/category/${slug}`, values, page)}
            />
            {copy.intro && (
                <section aria-labelledby="category-about" className="mx-auto max-w-7xl px-4 pb-10 sm:px-6">
                    <div className="card max-w-3xl p-6">
                        <h2 id="category-about" className="text-xl font-semibold text-ink">About {category.name}</h2>
                        <p className="mt-2 text-sm leading-7 text-body">{copy.intro}</p>
                    </div>
                </section>
            )}
        </>
    );
}
