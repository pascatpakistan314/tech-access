import AddBundle from "@/components/site/AddBundle";
import HeroSlider, { Stage } from "@/components/site/HeroSlider";
import JsonLd from "@/components/site/JsonLd";
import ProductCard from "@/components/site/ProductCard";
import Reveal from "@/components/site/Reveal";
import Stars from "@/components/site/Stars";
import TrustStrip from "@/components/site/TrustStrip";
import { getSite } from "@/config/site";
import { getCatalog, getRecentReviews } from "@/lib/catalog";
import { coverProduct } from "@/lib/category-covers";
import { imageAlt, mediaSrc } from "@/lib/media";
import { formatMoney } from "@/lib/money";
import { IconArrowRight, IconBag, IconChecked, IconClock, IconMapPin, IconMoney, IconPhone, IconTag, IconTruck, IconWhatsApp, IconZap, IconBadge, renderCategoryIcon } from "@/components/site/icons";
import OpenStatus from "@/components/site/OpenStatus";
import Image from "next/image";
import Link from "next/link";
import TabRail from "@/components/site/TabRail";
import { productInCategory } from "@/lib/catalog-query";

export const revalidate = 300;

export async function generateMetadata() {
    const site = getSite();
    const { pageMetadata } = await import("@/lib/seo");
    return pageMetadata({
        title: { absolute: `${site.name} | Gadgets and home essentials` },
        description: site.description,
        path: "/",
    });
}

const withPhoto = (product) => Boolean(product && mediaSrc(product.images?.[0]));

function findNamed(products, patterns) {
    for (const pattern of patterns) {
        const hit = products.find((product) => pattern.test(product.name) && withPhoto(product));
        if (hit) return hit;
    }
    return null;
}

// Hero spotlight: the first of these that exists in the catalogue, with a photo and in stock.
const SPOTLIGHTS = [
    { pattern: /bluetooth speaker/i, kicker: "Audio", title: "Sound for your", accent: "desk.", text: "Compact Bluetooth speaker for music, calls and online classes. Cash on delivery across Pakistan." },
    { pattern: /power bank/i, kicker: "Power & Charging", title: "Charged through", accent: "load-shedding.", text: "Power banks and chargers that keep your phone going. Cash on delivery across Pakistan." },
    { pattern: /dash cam/i, kicker: "Car Accessories", title: "Smart gear for every", accent: "drive.", text: "Dash cams, holders and chargers for the car. Cash on delivery across Pakistan." },
];

const DESK_KIT = [/foldable laptop stand/i, /mouse pad/i, /cable organiser/i];

function SectionHead({ eyebrow, title, href, linkLabel = "View all", note }) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <div>
                {eyebrow && <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-brandtext"><span aria-hidden="true" className="h-0.5 w-6 rounded-full bg-accent" />{eyebrow}</p>}
                <h2 className="mt-2 text-[30px] font-extrabold leading-[1.05] tracking-tight text-ink sm:text-5xl">{title}</h2>
                {note && <p className="mt-1.5 text-sm text-muted">{note}</p>}
            </div>
            {href && (
                <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-sm font-semibold text-brandtext hover:underline">
                    {linkLabel} <IconArrowRight size={16} />
                </Link>
            )}
        </div>
    );
}

function Band({ children }) {
    return (
        <div className="mt-16 bg-surface py-14 sm:py-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">{children}</div>
        </div>
    );
}

export default async function Home() {
    const site = getSite();
    const [catalog, quotes] = await Promise.all([getCatalog(), getRecentReviews()]);
    const products = catalog.products || [];
    const inStock = products.filter((product) => product.inStock);

    const spotlight = SPOTLIGHTS.map((entry) => ({ ...entry, product: findNamed(inStock, [entry.pattern]) })).find((entry) => entry.product)
        || (inStock.find(withPhoto) ? { kicker: "New in", title: "Smart gear for", accent: "everyday life.", text: site.description, product: inStock.find(withPhoto) } : null);
    const hero = spotlight?.product || null;
    const heroSrc = hero ? mediaSrc(hero.images?.[0]) : "";
    const heroOnSale = hero && hero.mrp > hero.price && hero.price > 0;

    // Animated hero slider, as on the original home page: three slides, autoplay every 6s,
    // fade + slide transition, products floating over the glowing stage.
    const cut = (product) => { const src = mediaSrc(product?.images?.[0]); return src ? { src, name: product.name } : null; };
    const pick = (patterns) => patterns.map((pattern) => products.find((product) => pattern.test(product.name) && mediaSrc(product.images?.[0]))).filter(Boolean);
    const slides = [
        {
            id: "everyday",
            pill: "Smart Tech Accessories",
            bg: "linear-gradient(135deg, #0B1B2B 0%, #0A2A22 100%)",
            word: "TECH",
            title: "Smart accessories for",
            accent: "everyday life.",
            text: "For your phone, car and home, with cash on delivery across Pakistan.",
            primary: { href: "/shop", label: "Shop Now" },
            secondary: { href: `/shop?max=${site.dealsUnder}`, label: `Under ${formatMoney(site.dealsUnder)}` },
            products: pick([/table fan/i, /bluetooth speaker/i, /mobile car holder/i, /tws earbuds/i]),
        },
        {
            id: "power",
            pill: "Power & Charging",
            bg: "linear-gradient(135deg, #0F4C3A 0%, #0B1B2B 80%)",
            word: "POWER",
            title: "Stay charged at home and on the",
            accent: "go.",
            text: "Power banks, fast chargers and wireless charging, with cash on delivery.",
            primary: { href: "/category/power-and-charging", label: "Shop Power" },
            products: pick([/^power bank/i, /wireless phone charger/i, /type-c fast charger/i, /fridge voltage/i]),
        },
        {
            id: "car",
            pill: "Car Accessories",
            bg: "linear-gradient(135deg, #1E1B4B 0%, #0B1B2B 80%)",
            word: "DRIVE",
            title: "Smart gadgets for every",
            accent: "drive.",
            text: "Dash cams, tyre inflators, holders and FM transmitters.",
            primary: { href: "/category/car-accessories", label: "Shop Car" },
            products: pick([/dash cam/i, /portable tyre inflator/i, /fm car transmitter/i, /car vacuum/i]),
        },
    ].map((slide) => ({
        ...slide,
        from: slide.products.length ? Math.min(...slide.products.map((product) => Number(product.price) || 0).filter(Boolean)) : 0,
        items: slide.products.map(cut),
        lead: slide.products[0] ? { name: slide.products[0].name, price: Number(slide.products[0].price) || 0, href: `/product/${slide.products[0].slug}` } : null,
    })).filter((slide) => slide.items.length > 0);

    const deals = inStock.filter((product) => product.price > 0 && product.price <= site.dealsUnder).sort((a, b) => a.price - b.price || a.name.localeCompare(b.name));
    const budgetCover = findNamed(deals, [/type-c fast charger/i, /charger/i]) || deals.find(withPhoto);
    const freeDeliveryCover = findNamed(inStock.filter((product) => product.price >= site.shipping.freeOver), [/jump starter/i, /dash cam/i]);

    const categories = [...(catalog.categories || [])]
        .map((category) => {
            const own = products.filter((product) => (product.categorySlugs || [product.categorySlug]).includes(category.slug));
            const cover = coverProduct(category.slug, own, withPhoto);
            return { ...category, total: own.length, cover };
        })
        .filter((category) => category.total > 0)
        .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
    const shownCategories = categories.slice(0, 6);

    const sold = products.filter((product) => (product.totalSales || 0) > 0).sort((a, b) => b.totalSales - a.totalSales || a.name.localeCompare(b.name));
    const soldIds = new Set(sold.map((product) => product.id));
    const fallback = inStock.filter((product) => !soldIds.has(product.id) && withPhoto(product) && product.id !== hero?.id)
        .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0) || new Date(b.createdAt) - new Date(a.createdAt) || Number(b.id) - Number(a.id));
    // Without sales data, spread the picks across departments instead of showing ten of the newest (cheapest) items.
    const spread = [];
    const byCategory = new Map();
    for (const product of fallback) {
        const key = product.categorySlug || "other";
        if (!byCategory.has(key)) byCategory.set(key, []);
        byCategory.get(key).push(product);
    }
    while (spread.length < fallback.length && [...byCategory.values()].some((list) => list.length)) {
        for (const list of byCategory.values()) if (list.length) spread.push(list.shift());
    }
    const popular = [...sold, ...spread].slice(0, 10);
    const allSold = sold.length >= 10;

    // Department rail: the five largest departments, each with its best sellers first, then in-stock items with photos.
    const railTabs = categories.slice(0, 5).map((category) => {
        const own = products.filter((product) => productInCategory(product, category.slug) && withPhoto(product));
        const items = [...own].sort((a, b) => Number(b.inStock) - Number(a.inStock) || (b.totalSales || 0) - (a.totalSales || 0) || Number(b.id) - Number(a.id)).slice(0, 5);
        return { slug: category.slug, name: category.name, total: category.total, items };
    }).filter((tab) => tab.items.length >= 3);

    const kit = DESK_KIT.map((pattern) => findNamed(inStock, [pattern])).filter(Boolean);
    const kitTotal = kit.reduce((sum, product) => sum + (Number(product.price) || 0), 0);

    const shownQuotes = quotes.map((review) => ({
        ...review,
        productName: products.find((product) => String(product.id) === String(review.productId))?.name || "",
    })).filter((review) => review.review);

    return (
        <div className="bg-canvas pb-4">
            <JsonLd data={[
                {
                    "@context": "https://schema.org",
                    "@type": "LocalBusiness",
                    name: site.name,
                    url: site.url,
                    email: site.email,
                    telephone: "+923140739800",
                    address: {
                        "@type": "PostalAddress",
                        streetAddress: site.address.street,
                        addressLocality: site.address.city,
                        addressRegion: site.address.region,
                        addressCountry: "PK",
                    },
                },
                {
                    "@context": "https://schema.org",
                    "@type": "WebSite",
                    name: site.name,
                    url: site.url,
                    potentialAction: {
                        "@type": "SearchAction",
                        target: `${site.url}/search?q={search_term_string}`,
                        "query-input": "required name=search_term_string",
                    },
                },
            ]} />
            {catalog.error && <p role="alert" className="mx-auto mt-4 max-w-7xl px-4 text-sm text-danger">{catalog.error}</p>}

            {/* Hero: one real product, real price, plus two store-fact tiles */}
            <div className="mx-auto mt-5 grid max-w-7xl gap-4 px-4 sm:px-6 lg:grid-cols-[1.9fr_1fr]">
                {slides.length > 0 ? (
                    <HeroSlider slides={slides} />
                ) : hero ? (
                    <div className="hero-panel hero-in grid min-h-[420px] items-center gap-6 px-6 py-10 sm:px-12 md:grid-cols-[1.1fr_0.9fr]">
                        <div className="relative z-10">
                            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-lime">{spotlight.kicker}</span>
                            <h1 className="mt-5 text-[40px] font-extrabold leading-[1.04] sm:text-[56px]">
                                {spotlight.title} {spotlight.accent}{" "}
                                <span data-product-price className="block text-accent">{formatMoney(hero.price)}.</span>
                            </h1>
                            <p className="mt-4 max-w-md text-base leading-7 text-white/80">{spotlight.text}</p>
                            {heroOnSale && <p className="mt-2 text-sm text-white/70"><span className="sr-only">Was </span><span className="line-through">{formatMoney(hero.mrp)}</span></p>}
                            <div className="mt-7 flex flex-wrap gap-3">
                                <Link href={`/product/${hero.slug}`} className="btn btn-lime">Shop the {hero.name.split(" ").slice(-1)[0].toLowerCase()} <IconArrowRight size={18} /></Link>
                                <Link href="/shop" className="btn btn-ghost-light">See all products</Link>
                            </div>
                        </div>
                        <div className="relative mx-auto flex aspect-square w-full max-w-[340px] items-center justify-center">
                            <span className="hero-ring inset-[6%]" aria-hidden="true" />
                            <span className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(34,197,94,0.35),transparent_70%)]" aria-hidden="true" />
                            <Image src={heroSrc} alt={imageAlt(hero.images?.[0], hero.name)} width={520} height={520} priority sizes="(max-width: 768px) 70vw, 340px" className="float-cutout relative h-[84%] w-[84%] object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.5)]" />
                        </div>
                    </div>
                ) : (
                    <div className="hero-panel flex min-h-[320px] items-center px-8 py-10">
                        <div>
                            <h1 className="text-4xl font-extrabold sm:text-5xl">{site.name}</h1>
                            <p className="mt-3 max-w-md text-white/80">{site.description}</p>
                            <Link href="/shop" className="btn btn-lime mt-6">Shop all products <IconArrowRight size={18} /></Link>
                        </div>
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    <Link href={`/shop?max=${site.dealsUnder}`} className="lift relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-card bg-[#FDE68A] p-6">
                        <span className="relative z-10">
                            <span className="block font-display text-[34px] font-extrabold leading-[1.02] text-ink sm:text-[40px]">{formatMoney(site.dealsUnder)}<br />or less</span>
                            <span className="mt-2 block text-sm font-medium text-ink/80">{deals.length} products at everyday prices</span>
                        </span>
                        <span className="relative z-10 inline-flex items-center gap-1.5 text-sm font-semibold text-ink">Shop by budget <IconArrowRight size={16} /></span>
                        {budgetCover && <Image src={mediaSrc(budgetCover.images?.[0])} alt="" width={260} height={260} sizes="160px" className="absolute -right-2 bottom-2 h-[62%] w-auto object-contain drop-shadow-[0_16px_18px_rgba(11,27,43,0.25)]" />}
                    </Link>
                    <Link href="/shipping" className="lift relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-card bg-mint p-6">
                        <span className="relative z-10">
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-brandtext"><IconTruck size={16} weight="duotone" /> Free delivery</span>
                            <span className="mt-2 block font-display text-[26px] font-bold leading-tight text-ink">On orders over<br />{formatMoney(site.shipping.freeOver)}</span>
                        </span>
                        <span className="relative z-10 text-sm font-medium text-body">{formatMoney(site.shipping.multan)} in Multan · {formatMoney(site.shipping.pakistan)} elsewhere</span>
                        {freeDeliveryCover && <Image src={mediaSrc(freeDeliveryCover.images?.[0])} alt="" width={260} height={260} sizes="170px" className="absolute bottom-10 right-3 h-[40%] w-auto max-w-[46%] object-contain drop-shadow-[0_16px_18px_rgba(11,27,43,0.25)]" />}
                    </Link>
                </div>
            </div>

            <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6">
                <TrustStrip variant="card" />
            </div>

            {/* Quick category row: round photo bubbles, phones and tablets only */}
            {categories.length > 0 && (
                <nav aria-label="Quick categories" className="bubble-row mx-auto mt-6 max-w-7xl lg:hidden">
                    <ul className="flex gap-3 overflow-x-auto px-4 pb-2 sm:px-6">
                        {categories.map((category, index) => {
                            const src = category.cover ? mediaSrc(category.cover.images?.[0]) : "";
                            return (
                                <li key={category.slug} className="shrink-0">
                                    <Link href={`/category/${category.slug}`} className="bubble" data-tone={String((index % 6) + 1)}>
                                        <span className="bubble-disc">
                                            {src ? <Image src={src} alt="" width={120} height={120} sizes="72px" className="h-full w-full object-contain" /> : renderCategoryIcon(category.slug, { size: 28, weight: "duotone" })}
                                        </span>
                                        <span className="bubble-label">{category.name.split(" & ")[0].replace(/ Accessories$/, "") || category.name}</span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            )}

            {/* Multicolour category tiles */}
            {shownCategories.length > 0 && (
                <section id="categories" className="mx-auto mt-16 max-w-7xl scroll-mt-32 px-4 sm:px-6">
                    <SectionHead eyebrow="Departments" title="Shop by category" href="/shop" linkLabel={`All ${categories.length} categories`} />
                    <Reveal className="stagger grid grid-cols-2 gap-x-3 gap-y-10 pt-10 sm:gap-x-4 lg:grid-cols-3">
                        {shownCategories.map((category, index) => {
                            const src = category.cover ? mediaSrc(category.cover.images?.[0]) : "";
                            return (
                                <Link key={category.slug} href={`/category/${category.slug}`} className="cat-tile max-sm:min-h-[12rem] max-sm:p-4" data-tone={String((index % 6) + 1)}>
                                    <span className="relative z-10 max-w-[56%] sm:max-w-[52%]">
                                        <span className="flex items-center gap-1.5 font-display text-lg font-bold leading-tight sm:text-[26px]">{category.name}</span>
                                        <span className="mt-1.5 block text-xs font-medium opacity-80 sm:text-sm">{category.total} {category.total === 1 ? "product" : "products"}</span>
                                    </span>
                                    <span className="relative z-10 mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold">Shop now <IconArrowRight size={16} /></span>
                                    {src && <Image src={src} alt="" width={320} height={320} sizes="(max-width: 1024px) 30vw, 220px" className="cat-tile-photo" />}
                                </Link>
                            );
                        })}
                    </Reveal>
                </section>
            )}

            {/* Popular products */}
            {popular.length > 0 && (
                <Band>
                <section>
                    <SectionHead
                        eyebrow={allSold ? "Best sellers" : "Popular"}
                        title={allSold ? "What Pakistan is buying" : "Popular right now"}
                        href="/shop?sort=best"
                        note={allSold ? "Ranked by orders received." : "Products with the most orders first, then our newest picks."}
                    />
                    <Reveal className="stagger grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5">
                        {popular.map((product) => <ProductCard key={product.id} product={product} />)}
                    </Reveal>
                </section>
                </Band>
            )}

            {/* Department tabs: one row of products per department, switched by pills */}
            {railTabs.length > 1 && (
                <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
                    <SectionHead eyebrow="Browse faster" title="Shop by department" href="/shop" linkLabel="All products" />
                    <TabRail tabs={railTabs.map(({ slug, name }) => ({ id: slug, label: name }))}>
                        {railTabs.map((tab) => (
                            <div key={tab.slug}>
                                <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-5 max-lg:[&>*:nth-child(5)]:hidden md:max-lg:[&>*:nth-child(4)]:hidden">
                                    {tab.items.map((product) => <ProductCard key={product.id} product={product} />)}
                                </div>
                                <p className="mt-5 text-center">
                                    <Link href={`/category/${tab.slug}`} className="btn btn-dark">View all {tab.total} in {tab.name} <IconArrowRight size={16} /></Link>
                                </p>
                            </div>
                        ))}
                    </TabRail>
                </section>
            )}

            {/* Curated set: real products, real total, no invented saving */}
            {kit.length === DESK_KIT.length && (
                <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
                    <Reveal className="grid items-center gap-8 overflow-hidden rounded-card bg-[#EDE9FE] px-6 py-10 sm:px-12 lg:grid-cols-[1fr_1.35fr]">
                        <div>
                            <span className="tag tag-dark">Desk kit</span>
                            <h2 className="mt-4 text-[32px] font-bold leading-tight text-ink sm:text-[40px]">The tidy desk kit</h2>
                            <p className="mt-3 max-w-md text-base leading-7 text-body">{kit.map((product) => product.name).join(", ").replace(/, ([^,]*)$/, " and $1")}. Everything for a neater desk in one order.</p>
                            <p data-product-price className="tabular mt-6 text-[40px] font-extrabold leading-none text-ink">{formatMoney(kitTotal)}</p>
                            <p className="mt-1.5 text-sm text-muted">Total for all {kit.length} items</p>
                            <AddBundle products={kit.map(({ id, name, inStock: stock }) => ({ id, name, inStock: stock }))} label={`Add all ${kit.length} to cart`} className="mt-6" />
                        </div>
                        <ul className="grid grid-cols-3 gap-3 sm:gap-4">
                            {kit.map((product) => (
                                <li key={product.id}>
                                    <Link href={`/product/${product.slug}`} className="lift flex h-full flex-col items-center rounded-card bg-white p-3 text-center sm:p-5">
                                        <Image src={mediaSrc(product.images?.[0])} alt={imageAlt(product.images?.[0], product.name)} width={240} height={240} sizes="(max-width: 640px) 28vw, 180px" className="aspect-square w-full object-contain" />
                                        <span className="mt-3 line-clamp-2 text-xs font-semibold text-ink sm:text-sm">{product.name}</span>
                                        <span data-product-price className="tabular mt-1 text-sm font-bold text-brandtext">{formatMoney(product.price)}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </Reveal>
                </section>
            )}

            {deals.length > 0 && (
                <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
                    <Reveal className="navy-panel grid items-center gap-4 px-6 py-8 sm:px-10 md:min-h-[300px] md:grid-cols-[1fr_1fr]">
                        <div className="relative z-10">
                            <span className="pill-accent"><IconZap size={16} className="text-accent" /> {deals.length} picks at or under {formatMoney(site.dealsUnder)}</span>
                            <h2 className="mt-4 text-3xl font-bold leading-tight text-white sm:text-5xl">Deals Under <span className="whitespace-nowrap text-accent">{formatMoney(site.dealsUnder)}</span></h2>
                            <p className="mt-2 text-base text-white/95">Smart picks at everyday prices.</p>
                            <Link href={`/shop?max=${site.dealsUnder}`} className="btn btn-light mt-5">Shop Deals <IconArrowRight size={16} /></Link>
                        </div>
                        <div className="relative flex flex-col items-center md:block">
                            <Stage items={pick([/fast charger/i, /mouse pad/i, /cable organiser/i, /bike phone holder/i]).filter((product) => product.price <= site.dealsUnder).map(cut)} animate className="mx-auto aspect-[1.6] w-full max-w-[460px]" />
                            <span className="badge badge-new badge-md order-first mb-1 w-fit md:absolute md:right-4 md:top-0 md:mb-0"><IconTruck size={14} weight="fill" /> Free delivery over {formatMoney(site.shipping.freeOver)}</span>
                        </div>
                    </Reveal>
                </section>
            )}

            {/* Budget list */}
            {deals.length > 0 && (
                <Band>
                <section>
                    <SectionHead eyebrow="Everyday prices" title="Budget picks" href={`/shop?max=${site.dealsUnder}`} linkLabel={`All ${deals.length} picks`} />
                    <ul className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-4">
                        {deals.slice(0, 8).map((product) => (
                            <li key={product.id}>
                                <Link href={`/product/${product.slug}`} className="group flex items-center gap-3 border-b border-line py-3">
                                    <span className="photo-well flex h-16 w-16 shrink-0 items-center justify-center">
                                        {withPhoto(product) && <Image src={mediaSrc(product.images?.[0])} alt="" width={120} height={120} sizes="64px" className="h-[80%] w-[80%] object-contain" />}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="line-clamp-2 text-sm font-semibold leading-5 text-ink group-hover:text-brandtext">{product.name}</span>
                                        <span className="mt-0.5 block truncate text-xs text-muted">{product.categoryName}</span>
                                    </span>
                                    <span data-product-price className="tabular shrink-0 text-sm font-bold text-ink">{formatMoney(product.price)}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
                </Band>
            )}

            {/* Reviews only when real reviews exist */}
            {shownQuotes.length > 0 && (
                <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
                    <SectionHead eyebrow="Reviews" title="What our customers say" />
                    <ul className="grid gap-4 md:grid-cols-3">
                        {shownQuotes.slice(0, 3).map((review) => (
                            <li key={review.id} className="card p-6">
                                <Stars rating={review.rating} count={1} hideCount />
                                <p className="mt-3 text-[15px] leading-7 text-body">{review.review}</p>
                                <p className="mt-4 text-xs font-medium text-muted">{review.user?.name}{review.productName ? ` · ${review.productName}` : ""}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* How ordering works: three steps, store facts only */}
            <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
                <SectionHead eyebrow="Cash on delivery" title="Ordering is simple" />
                <Reveal className="stagger grid gap-3 sm:gap-4 md:grid-cols-3">
                    {[
                        { Icon: IconBag, title: "Order in a minute", text: "Add to cart and check out without an account, or send your order on WhatsApp." },
                        { Icon: IconChecked, title: "We confirm and pack", text: "We confirm your order, check the item and pack it in Multan." },
                        { Icon: IconMoney, title: "Pay when it arrives", text: `Cash on delivery in every city. ${site.shipping.multanDays} in Multan, ${site.shipping.otherDays} elsewhere.` },
                    ].map((step, index) => (
                        <div key={step.title} className="step-card">
                            <span className="step-num" aria-hidden="true">{index + 1}</span>
                            <IconBadge icon={step.Icon} size={48} iconSize={24} />
                            <h3 className="mt-4 text-lg font-bold text-ink">{step.title}</h3>
                            <p className="mt-1.5 text-sm leading-6 text-body">{step.text}</p>
                        </div>
                    ))}
                </Reveal>
            </section>

            {/* Good to know: top questions answered from store facts, plus the store card with live hours */}
            <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
                <SectionHead eyebrow="Good to know" title="Questions, answered" href="/faqs" linkLabel="All FAQs" />
                <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
                    <div className="space-y-3">
                        {[
                            ["How much is delivery?", `${formatMoney(site.shipping.multan)} in ${site.shipping.city}, ${formatMoney(site.shipping.pakistan)} for other cities, and free on orders over ${formatMoney(site.shipping.freeOver)}.`],
                            ["How long does delivery take?", `${site.shipping.city}: ${site.shipping.multanDays}. Other cities: ${site.shipping.otherDays}. Deliveries run Monday to Saturday.`],
                            ["Can I pay cash on delivery?", "Yes. Cash on delivery is available nationwide."],
                            ["What is your return policy?", `${site.returnsLine}. The item should be in its original packaging with all accessories.`],
                            ["What warranty do products have?", `${site.warrantyLine}.`],
                        ].map(([question, answer]) => (
                            <details key={question} className="faq">
                                <summary>{question}<span className="faq-mark" aria-hidden="true" /></summary>
                                <p>{answer}</p>
                            </details>
                        ))}
                    </div>
                    <aside className="store-card" aria-label="Our store">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Our store · {site.address.city}</p>
                            <OpenStatus spec={site.hoursSpec} />
                        </div>
                        <h3 className="mt-3 text-2xl font-bold text-white">{site.name}</h3>
                        <ul className="mt-4 space-y-3 text-sm text-white/90">
                            <li className="flex items-start gap-3"><IconBadge icon={IconMapPin} size={36} iconSize={18} tone="navy" /><span className="pt-1.5">{site.address.line}</span></li>
                            <li className="flex items-start gap-3"><IconBadge icon={IconClock} size={36} iconSize={18} tone="navy" /><span className="pt-1.5">{site.hours}</span></li>
                            <li className="flex items-start gap-3"><IconBadge icon={IconTruck} size={36} iconSize={18} tone="navy" /><span className="pt-1.5">Orders are checked and packed here, then sent across Pakistan.</span></li>
                        </ul>
                        <div className="mt-6 flex flex-wrap gap-2.5">
                            <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lime"><IconWhatsApp size={18} weight="bold" /> WhatsApp us</a>
                            <a href={`tel:${site.phoneDisplay.replace(/\s/g, "")}`} className="btn btn-ghost-light"><IconPhone size={18} /> {site.phoneDisplay}</a>
                            <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.line)}`} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light"><IconMapPin size={18} /> Directions</a>
                        </div>
                    </aside>
                </div>
            </section>

            {/* Order help */}
            <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
                <div className="hero-panel flex flex-col gap-6 px-6 py-9 sm:px-12 md:flex-row md:items-center md:justify-between">
                    <div className="relative z-10 flex items-start gap-5">
                        <span className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-card bg-white/10 text-accent sm:inline-flex"><IconWhatsApp size={30} weight="duotone" /></span>
                        <div>
                            <h2 className="text-2xl font-bold sm:text-3xl">Not sure it fits your phone or car?</h2>
                            <p className="mt-2 max-w-xl text-white/80">Send a photo or a product name on WhatsApp and we will tell you what works before you order.</p>
                            <p className="mt-3 inline-flex items-center gap-2 text-sm text-white/70"><IconClock size={16} weight="duotone" /> {site.hours}</p>
                        </div>
                    </div>
                    <div className="relative z-10 flex flex-wrap gap-3">
                        <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-lime"><IconWhatsApp size={18} weight="bold" /> Chat on WhatsApp</a>
                        <Link href={`/shop?max=${site.dealsUnder}`} className="btn btn-ghost-light"><IconTag size={18} /> Budget picks</Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
