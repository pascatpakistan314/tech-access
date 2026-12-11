import Breadcrumbs from "@/components/site/Breadcrumbs";
import Gallery from "@/components/site/Gallery";
import JsonLd from "@/components/site/JsonLd";
import ProductCard from "@/components/site/ProductCard";
import ProductPurchase from "@/components/site/ProductPurchase";
import ProductTabs from "@/components/site/ProductTabs";
import RecentlyViewed from "@/components/site/RecentlyViewed";
import ReviewList from "@/components/site/ReviewList";
import Stars from "@/components/site/Stars";
import { getSite } from "@/config/site";
import { getCatalog, getProduct, getReviewsForProduct } from "@/lib/catalog";
import { productInCategory } from "@/lib/catalog-query";
import { pickAddons } from "@/lib/addons";
import { categoryCopy } from "@/lib/category-copy";
import { sanitizeHtml } from "@/lib/html";
import { formatMoney } from "@/lib/money";
import { imageAlt, mediaSrc } from "@/lib/media";
import { featureBullets, specsFromProduct, splitDescription, subtitleFromShort, videoFromHtml } from "@/lib/product-facts";
import { absoluteImage, absoluteUrl, pageMetadata } from "@/lib/seo";
import { IconArrowRight, IconCheck, IconCheckCircle, IconChecked, IconMoney, IconReturns, IconShield, IconTag, IconTruck, IconWhatsApp, IconBadge } from "@/components/site/icons";
import Reveal from "@/components/site/Reveal";
import TrustStrip from "@/components/site/TrustStrip";
import Badge from "@/components/site/Badge";
import { saleFacts, statusBadges } from "@/lib/badges";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export const revalidate = 300;

export async function generateMetadata({ params }) {
    const { slug } = await params;
    const product = await getProduct(slug);
    if (!product || /^\d+$/.test(slug)) {
        return pageMetadata({ title: "Product", description: "Product", path: "/shop" });
    }
    const customTitle = product.metaTitle && product.metaTitle !== product.name
    return pageMetadata({
        title: customTitle ? { absolute: product.metaTitle } : `${product.name} Price in Pakistan`,
        description: product.metaDescription || product.description || fallbackDescription(product),
        path: `/product/${product.slug}`,
        image: product.images?.[0],
        alt: product.images?.[0]?.alt || product.name,
    });
}

// Used only when WooCommerce has no description, so the page never ships without a meta description.
const escapeText = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function fallbackDescription(product) {
    const where = product.categoryName ? ` from our ${product.categoryName} range` : "";
    const price = product.price > 0 ? ` for ${formatMoney(product.price)}` : "";
    return `Buy the ${product.name}${where}${price}. Cash on delivery across Pakistan, dispatched from Multan, with 7-day returns on defective items.`;
}

export default async function ProductPage({ params }) {
    const { slug } = await params;
    let product = await getProduct(slug);
    if (!product) notFound();
    if (/^\d+$/.test(slug) && product.slug && product.slug !== slug) redirect(`/product/${product.slug}`);
    const [catalog, reviews] = await Promise.all([getCatalog(), getReviewsForProduct(product.id)]);
    if (reviews.length) {
        product = { ...product, rating: reviews, reviewCount: Math.max(product.reviewCount || 0, reviews.length) };
    }
    const site = getSite();
    const { onSale, saved, percent: savedPercent } = saleFacts(product);
    // The sale percentage sits on the photo and beside the price, so the badge row carries status facts only.
    const pageBadges = [...statusBadges(product, site).slice(0, 2), product.inStock ? { key: "cod", label: "COD available", tone: "cod" } : null].filter(Boolean);
    const subtitle = subtitleFromShort(product.shortHtml);
    const bullets = featureBullets(product.shortHtml, product.descriptionHtml);
    const specs = specsFromProduct(product.attributes);
    const description = splitDescription(product.shortHtml, product.descriptionHtml);
    const video = videoFromHtml(`${product.shortHtml || ""} ${product.descriptionHtml || ""}`);
    const related = catalog.products.filter((item) => item.id !== product.id && productInCategory(item, product.categorySlug)).slice(0, 5);
    // 2.8: picks from other categories, in stock, ranked by real orders. Labelled honestly (not "bought together").
    const sameCategory = catalog.products.filter((item) => productInCategory(item, product.categorySlug)).map((item) => item.id);
    const extras = pickAddons(catalog.products, [product.id, ...sameCategory], { limit: 4, maxPrice: Math.max(1000, product.price) });
    const banners = catalog.categories.filter((category) => category.slug !== product.categorySlug).slice(0, 3);
    const crumbs = [
        { name: "Home", href: "/" },
        ...(product.categorySlug ? [{ name: product.categoryName, href: `/category/${product.categorySlug}` }] : []),
        { name: product.name },
    ];
    const image = absoluteImage(product.images?.[0]);
    const productLd = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.metaDescription || product.description || fallbackDescription(product),
        sku: product.id,
        image: image ? [image] : undefined,
        category: product.categoryName,
        offers: {
            "@type": "Offer",
            priceCurrency: "PKR",
            price: String(Math.round(product.price)),
            availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            url: absoluteUrl(`/product/${product.slug}`),
        },
    };
    if (product.reviewCount > 0 && product.averageRating > 0) {
        productLd.aggregateRating = {
            "@type": "AggregateRating",
            ratingValue: product.averageRating,
            reviewCount: product.reviewCount,
        };
    }
    // Store facts shown beside the description when WooCommerce has no specifications for the product.
    const glance = [
        product.categoryName ? { name: "Category", value: product.categoryName, Icon: IconTag } : null,
        { name: "Availability", value: product.inStock ? "In stock, ready to ship" : "Out of stock", Icon: IconChecked },
        { name: "Delivery", value: `Multan ${site.shipping.multanDays}, other cities ${site.shipping.otherDays}`, Icon: IconTruck },
        { name: "Payment", value: "Cash on delivery all over Pakistan", Icon: IconMoney },
        { name: "Returns", value: `${site.returns.windowDays} days for defective, damaged or wrong items`, Icon: IconReturns },
        { name: "Warranty", value: site.warrantyLine, Icon: IconShield },
    ].filter(Boolean);
    const tabs = [
        {
            id: "description",
            label: "Product Description",
            content: (
                <div className="grid gap-8 lg:grid-cols-[1.25fr_1fr]">
                    <div>
                        {description.lead && <p className="text-lg leading-7 text-ink">{description.lead}</p>}
                        {(description.body || !description.lead) && (
                            <div className="product-copy text-ink" dangerouslySetInnerHTML={{ __html: sanitizeHtml(description.body || product.descriptionHtml || `<p>${escapeText(product.description || fallbackDescription(product))}</p>`) }} />
                        )}
                    </div>
                    {specs.length === 0 && (
                        <aside className="h-fit rounded-card bg-surface p-5">
                            <h2 className="font-sans text-base font-semibold tracking-normal text-ink">At a glance</h2>
                            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                                {glance.map((fact) => (
                                    <li key={fact.name} className="flex items-start gap-3">
                                        <IconBadge icon={fact.Icon} size={40} iconSize={20} />
                                        <p className="min-w-0">
                                            <span className="block text-xs font-semibold uppercase tracking-wider text-muted">{fact.name}</span>
                                            <span className="mt-0.5 block text-sm font-medium leading-5 text-ink">{fact.value}</span>
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </aside>
                    )}
                    {specs.length > 0 && (
                        <aside className="h-fit rounded-card bg-mint p-4">
                            <h2 className="font-sans text-base font-semibold tracking-normal text-ink">Key specifications</h2>
                            <ul className="mt-3 space-y-2 text-sm">
                                {specs.map((spec) => (
                                    <li key={spec.name} className="flex gap-2">
                                        <IconCheck className="mt-0.5 shrink-0 text-brandtext" size={16} aria-hidden="true" />
                                        <span><span className="font-medium text-ink">{spec.name}:</span> {spec.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </aside>
                    )}
                </div>
            ),
        },
    ];
    if (specs.length) {
        tabs.push({
            id: "specs",
            label: "Specifications",
            content: (
                <table className="w-full text-sm">
                    <tbody>
                        {specs.map((spec) => (
                            <tr key={spec.name} className="border-t border-line">
                                <th scope="row" className="py-2 pr-4 text-left font-medium text-ink">{spec.name}</th>
                                <td className="py-2 text-body">{spec.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ),
        });
    }
    tabs.push({
        id: "shipping",
        label: "Shipping & Return",
        content: (
            <div className="space-y-3 text-sm leading-6 text-ink">
                <p>{site.shippingLine}</p>
                <p>{site.returnsLine}. {site.warrantyLine}</p>
                <p><Link href="/shipping" className="inline-flex min-h-11 items-center text-brandtext underline">Shipping</Link> · <Link href="/returns" className="inline-flex min-h-11 items-center text-brandtext underline">Returns</Link> · <Link href="/warranty" className="inline-flex min-h-11 items-center text-brandtext underline">Warranty</Link></p>
            </div>
        ),
    });
    // Product questions answered from store facts only; nothing here is invented per product.
    const productFaqs = [
        [`How much is delivery for the ${product.name}?`, `${formatMoney(site.shipping.multan)} in ${site.shipping.city} and ${formatMoney(site.shipping.pakistan)} for other cities. Orders over ${formatMoney(site.shipping.freeOver)} are delivered free.`],
        ["How long does delivery take?", `${site.shipping.city}: ${site.shipping.multanDays}. Other cities: ${site.shipping.otherDays}. Deliveries run Monday to Saturday.`],
        ["Can I pay cash on delivery?", "Yes. Cash on delivery is available nationwide, and we confirm every order on WhatsApp or by phone before dispatch."],
        ["What if it arrives damaged, defective or wrong?", `${site.returnsLine}. Keep the original packaging and all accessories.`],
        ["Is there a warranty?", `${site.warrantyLine}.`],
        ["How do I know it will work with my phone, car or home?", "Send us a photo or the model name on WhatsApp and we will check before you order."],
    ];
    tabs.push({
        id: "faqs",
        label: "FAQs",
        content: (
            <div className="space-y-3">
                {productFaqs.map(([question, answer]) => (
                    <details key={question} className="faq">
                        <summary>{question}<span className="faq-mark" aria-hidden="true" /></summary>
                        <p>{answer}</p>
                    </details>
                ))}
            </div>
        ),
    });

    return (
        <>
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8">
            <JsonLd data={[
                productLd,
                {
                    "@context": "https://schema.org",
                    "@type": "BreadcrumbList",
                    itemListElement: crumbs.map((crumb, index) => ({
                        "@type": "ListItem",
                        position: index + 1,
                        name: crumb.name,
                        item: absoluteUrl(crumb.href || `/product/${product.slug}`),
                    })),
                },
            ]} />
            <Breadcrumbs items={crumbs} />
            <div className="grid items-start gap-8 lg:grid-cols-2">
                <div className="lg:sticky lg:top-44"><Gallery images={product.images} name={product.name} saleLabel={onSale && savedPercent > 0 ? `-${savedPercent}%` : ""} video={video} /></div>
                <div>
                    {pageBadges.length > 0 && (
                        <div className="mb-3 flex flex-wrap gap-1.5">
                            {pageBadges.map((badge) => <Badge key={badge.key} badge={badge} size="md" />)}
                        </div>
                    )}
                    <h1 className="text-2xl font-semibold leading-tight text-ink sm:text-4xl">{product.name}</h1>
                    {product.reviewCount > 0 ? (
                        <a href="#reviews" className="mt-1 inline-flex min-h-11 items-center"><Stars rating={product.averageRating} count={product.reviewCount} /></a>
                    ) : (
                        <a href="#reviews" className="mt-1 inline-flex min-h-11 items-center text-sm text-brandtext underline">Be the first to review</a>
                    )}
                    <div className="price-panel mt-2">
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                            <p data-product-price="true" className="tabular text-3xl font-bold tracking-tight text-ink sm:text-4xl">{formatMoney(product.price)}</p>
                            {onSale && savedPercent > 0 && (
                                <p className="flex items-center gap-2 text-sm">
                                    <span className="text-muted line-through"><span className="sr-only">Was </span>{formatMoney(product.mrp)}</span>
                                    <span className="off-tag !px-2.5 !py-1 !text-[11px]">Save {formatMoney(saved)} ({savedPercent}%)</span>
                                </p>
                            )}
                        </div>
                        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                            <span className={`inline-flex items-center gap-1 font-semibold ${product.inStock ? "text-brandtext" : "text-muted"}`}>{product.inStock && <IconCheck size={14} aria-hidden="true" />}{product.inStock ? "In stock, ready to ship" : "Out of stock"}</span>
                            <span>Cash on delivery all over Pakistan</span>
                        </p>
                    </div>
                    {subtitle && <p className="mt-3 line-clamp-2 text-sm text-body md:line-clamp-none">{subtitle}</p>}
                    <ProductPurchase product={{ id: product.id, name: product.name, inStock: product.inStock, price: product.price, mrp: product.mrp }} url={absoluteUrl(`/product/${product.slug}`)} bullets={bullets} />
                </div>
            </div>
            <ProductTabs tabs={tabs} />
            {bullets.length > 0 && (
                <section aria-labelledby="box-title" className="mt-12">
                    <h2 id="box-title" className="text-2xl font-semibold text-ink sm:text-3xl">What you get</h2>
                    <Reveal className="stagger mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {bullets.map((point) => (
                            <div key={point} className="flex items-start gap-3 rounded-card border border-line bg-white p-4 text-sm leading-6 text-ink">
                                <span className="icon-badge inline-flex h-9 w-9 shrink-0 items-center justify-center" data-hue="green"><IconCheckCircle size={19} weight="fill" aria-hidden="true" /></span>
                                <span>{point}</span>
                            </div>
                        ))}
                    </Reveal>
                </section>
            )}
            <section id="reviews" aria-labelledby="reviews-title" className={`card mt-10 scroll-mt-32 ${product.reviewCount > 0 || reviews.length > 0 ? "p-5 sm:p-8" : "p-4 sm:p-5"}`}>
                {!(product.reviewCount > 0) && reviews.length === 0 && (
                    <div className="navy-panel mb-5 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
                        <div className="relative z-10">
                            <p className="text-lg font-bold text-white">Questions before you buy?</p>
                            <p className="mt-1 text-sm text-white/85">Ask us on WhatsApp about fit, compatibility or delivery. {site.hours}.</p>
                        </div>
                        <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lime relative z-10 shrink-0"><IconWhatsApp size={18} weight="bold" aria-hidden="true" /> Ask on WhatsApp</a>
                    </div>
                )}
                <ReviewList productId={product.id} productName={product.name} average={product.averageRating} count={product.reviewCount} reviews={reviews} />
            </section>
            {extras.length > 0 && (
                <section className="mt-14" aria-labelledby="extras-title">
                    <h2 id="extras-title" className="mb-5 text-2xl font-semibold text-ink">You may also need</h2>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        {extras.map((item) => <ProductCard key={item.id} product={item} />)}
                    </div>
                </section>
            )}
            {related.length > 0 && (
                <section className="mt-14">
                    <div className="mb-5 flex items-end justify-between">
                        <h2 className="text-2xl font-semibold text-ink">Related products</h2>
                        {product.categorySlug && <Link href={`/category/${product.categorySlug}`} className="inline-flex min-h-11 items-center text-sm font-medium text-brandtext">View all</Link>}
                    </div>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-5 max-lg:[&>*:nth-child(5)]:hidden">
                        {related.map((item) => <ProductCard key={item.id} product={item} />)}
                    </div>
                </section>
            )}
            {banners.length > 0 && (
                <nav aria-label="More departments" className="mt-10 grid gap-4 md:grid-cols-3">
                    {banners.map((category) => {
                        const copy = categoryCopy(category.slug, category.name);
                        const photo = category.image?.src ? category.image : catalog.products.find((item) => productInCategory(item, category.slug) && item.images?.[0])?.images?.[0];
                        return (
                            <Link key={category.slug} href={`/category/${category.slug}`} className="lift navy-panel flex min-h-40 items-center p-5">
                                <span className="relative z-10 max-w-[60%]">
                                    <span className="block text-lg font-semibold">{category.name}</span>
                                    <span className="mt-1 block text-sm text-white/95">{copy.text}</span>
                                    <span className="mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold">Shop now <IconArrowRight size={16} aria-hidden="true" /></span>
                                </span>
                                {mediaSrc(photo) && <Image src={mediaSrc(photo)} alt={imageAlt(photo, category.name)} width={220} height={220} sizes="160px" className="absolute right-3 top-1/2 max-h-32 w-auto -translate-y-1/2 object-contain" />}
                            </Link>
                        );
                    })}
                </nav>
            )}
            </div>
            <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6"><TrustStrip variant="card" /></div>
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
                <RecentlyViewed currentId={product.id} products={catalog.products.map((item) => ({ id: item.id, slug: item.slug, name: item.name, price: item.price, image: item.images?.[0] }))} />
            </div>
        </>
    );
}
