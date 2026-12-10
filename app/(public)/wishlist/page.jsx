import WishlistScreen from "@/components/site/WishlistScreen";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata() {
    return pageMetadata({ title: "Wishlist", description: "Products you saved at Tech Accessories.", path: "/wishlist" });
}

export default async function WishlistPage() {
    const catalog = await getCatalog();
    return <WishlistScreen products={catalog.products} />;
}
