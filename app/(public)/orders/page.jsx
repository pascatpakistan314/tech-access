import OrderLookup from "@/components/site/OrderLookup";
import { getCatalog } from "@/lib/catalog";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata() {
    return pageMetadata({ title: "Orders", description: "Look up an order with the order number and email used at checkout.", path: "/orders" });
}

export default async function OrdersPage({ searchParams }) {
    const params = await searchParams;
    const catalog = await getCatalog();
    return (
        <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
            <h1 className="page-title">Orders</h1>
            {params?.placed === "1" && catalog.source === "mock" && (
                <p role="status" className="mt-4 text-sm text-body">No payment was taken. When the store is connected, Place Order opens the payment page.</p>
            )}
            {catalog.source === "mock" ? (
                <p className="mt-4 leading-7 text-body">Order history is kept in WooCommerce. This preview does not store orders.</p>
            ) : (
                <OrderLookup />
            )}
        </div>
    );
}
