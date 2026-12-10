import CartDrawer from "@/components/site/CartDrawer";
import FloatingWhatsApp from "@/components/site/FloatingWhatsApp";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import MobileNav from "@/components/site/MobileNav";
import ProductCard from "@/components/site/ProductCard";
import SearchForm from "@/components/site/SearchForm";
import { getSite } from "@/config/site";
import { pickAddons } from "@/lib/addons";
import { getCatalog } from "@/lib/catalog";
import { mediaSrc } from "@/lib/media";
import { menuData } from "@/lib/menu";
import Link from "next/link";
import { IconWhatsApp } from "@/components/site/icons";

export const metadata = { title: "Page not found", robots: { index: false, follow: false } };

// 1.4: branded 404 with the header, search, popular categories, products and WhatsApp.
export default async function NotFound() {
    const site = getSite();
    const catalog = await getCatalog();
    const menu = menuData(catalog, site.dealsUnder);
    const popular = pickAddons(catalog.products || [], [], { limit: 4, maxPrice: Infinity });
    const drawer = (catalog.products || []).map((product) => ({ id: product.id, slug: product.slug, name: product.name, price: product.price, inStock: product.inStock, totalSales: product.totalSales || 0, createdAt: product.createdAt || "", image: mediaSrc(product.images?.[0]) || "" }));
    return (
        <>
            <div className="wa-safe">
                <Header name={site.name} categories={menu.categories} featured={menu.featured} dealsUnder={site.dealsUnder} />
                <main id="main" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 md:py-14">
                    <section className="navy-panel px-6 py-10 text-center sm:px-10 md:py-14">
                        <div className="relative mx-auto max-w-2xl">
                            <p className="pill-accent mx-auto">Error 404</p>
                            <h1 className="mt-4 text-3xl font-bold text-white sm:text-5xl">We couldn&rsquo;t find that page</h1>
                            <p className="mt-3 text-white/90">The link may be old or mistyped. Search the shop or pick a category below.</p>
                            <div className="mx-auto mt-6 max-w-xl rounded-full bg-white p-1"><SearchForm label="Find a page or product" /></div>
                            <div className="mt-5 flex flex-wrap justify-center gap-3">
                                <Link href="/" className="btn btn-primary">Go to home</Link>
                                <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-light"><IconWhatsApp size={18} /> Ask on WhatsApp</a>
                            </div>
                        </div>
                    </section>
                    {(catalog.categories || []).length > 0 && (
                        <section className="mt-10">
                            <h2 className="text-xl font-bold text-ink">Shop by category</h2>
                            <ul className="mt-4 flex flex-wrap gap-2">
                                {catalog.categories.slice(0, 10).map((category) => (
                                    <li key={category.slug}><Link href={`/category/${category.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-white px-4 text-sm text-ink hover:border-brand hover:text-brandtext">{category.name}</Link></li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {popular.length > 0 && (
                        <section className="mt-10">
                            <h2 className="text-xl font-bold text-ink">Products to start with</h2>
                            <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                                {popular.map((product) => <ProductCard key={product.id} product={product} />)}
                            </div>
                        </section>
                    )}
                </main>
                <Footer site={site} categories={catalog.categories || []} />
            </div>
            <FloatingWhatsApp />
            <MobileNav />
            <CartDrawer products={drawer} />
        </>
    );
}
