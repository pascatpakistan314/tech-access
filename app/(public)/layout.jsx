import CartDrawer from "@/components/site/CartDrawer";
import FloatingWhatsApp from "@/components/site/FloatingWhatsApp";
import Footer from "@/components/site/Footer";
import Header from "@/components/site/Header";
import MobileNav from "@/components/site/MobileNav";
import { getSite } from "@/config/site";
import { getCatalog } from "@/lib/catalog";
import { mediaSrc } from "@/lib/media";
import { menuData } from "@/lib/menu";

export default async function PublicLayout({ children }) {
    const site = getSite();
    const catalog = await getCatalog();
    const menu = menuData(catalog, site.dealsUnder);
    return (
        <>
            <div className="wa-safe">
                <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:text-ink focus:ring-2 focus:ring-brand">
                    Skip to content
                </a>
                <Header name={site.name} categories={menu.categories} featured={menu.featured} dealsUnder={site.dealsUnder} />
                <main id="main">{children}</main>
                <Footer site={site} categories={catalog.categories || []} />
            </div>
            <FloatingWhatsApp />
            <MobileNav />
            <CartDrawer products={drawerProducts(catalog.products || [])} />
        </>
    );
}

// Slim product list for the slide-out cart (keeps the page payload small).
function drawerProducts(products) {
    return products.map((product) => ({
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        inStock: product.inStock,
        totalSales: product.totalSales || 0,
        createdAt: product.createdAt || "",
        image: mediaSrc(product.images?.[0]) || "",
    }));
}
