import Confirmation from "@/components/site/Confirmation";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export async function generateMetadata() {
    return pageMetadata({ title: "Order confirmation", description: "Your Tech Accessories order.", path: "/order-confirmation" });
}

export default async function ConfirmationPage({ searchParams }) {
    const params = await searchParams;
    return <Confirmation orderId={String(params?.order || "")} />;
}
