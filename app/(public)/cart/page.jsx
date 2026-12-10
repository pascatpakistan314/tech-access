import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";
import dynamic from "next/dynamic";
import CartSkeleton from "@/components/site/CartSkeleton";

const CartScreen = dynamic(() => import("@/components/site/CartScreen"), { loading: () => <CartSkeleton /> });

export const revalidate = 300;

export async function generateMetadata() {
    return pageMetadata({ title: "Cart", description: "Review the products in your cart before checkout.", path: "/cart" });
}

export default async function CartPage() {
    const catalog = await getCatalog();
    return <CartScreen products={catalog.products} />;
}
