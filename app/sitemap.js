import { getCatalog } from "@/lib/catalog";
import { absoluteUrl, isNoIndex } from "@/lib/seo";

export const revalidate = 300;

export default async function sitemap() {
    if (isNoIndex()) return [];
    const catalog = await getCatalog();
    const now = new Date();
    const staticRoutes = ["/", "/shop", "/search", "/about", "/contact", "/faqs", "/cart", "/wishlist", "/shipping", "/returns", "/warranty", "/privacy-policy", "/terms", "/track-order", "/checkout", "/account"].map((path) => ({
        url: absoluteUrl(path),
        lastModified: now,
    }));
    const categories = catalog.categories.map((category) => ({
        url: absoluteUrl(`/category/${category.slug}`),
        lastModified: now,
    }));
    const products = catalog.products.map((product) => ({
        url: absoluteUrl(`/product/${product.slug}`),
        lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
    }));
    return [...staticRoutes, ...categories, ...products];
}
