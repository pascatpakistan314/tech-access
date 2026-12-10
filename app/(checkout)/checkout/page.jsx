import CheckoutForm from "@/components/site/CheckoutForm";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import { mediaSrc } from "@/lib/media";

export const revalidate = 300;

export async function generateMetadata() {
    return pageMetadata({ title: "Checkout", description: "Cash on delivery or card payment for Tech Accessories.", path: "/checkout" });
}

export default async function CheckoutPage() {
    const catalog = await getCatalog();
    return <CheckoutForm products={catalog.products.map((product) => ({ id: product.id, name: product.name, price: product.price, mrp: product.mrp, slug: product.slug, image: mediaSrc(product.images?.[0]) || "" }))} />;
}
