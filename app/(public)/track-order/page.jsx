import TrackForm from "@/components/site/TrackForm";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;
export async function generateMetadata() {
    return pageMetadata({ title: "Track order", description: "Look up a Tech Accessories order with the order number and phone or email.", path: "/track-order" });
}

export default function TrackPage() {
    return (
        <article className="page">
            <h1 className="page-title">Track an order</h1>
            <p className="mt-3 text-sm text-body">Enter the order number and the phone or email used at checkout.</p>
            <TrackForm />
        </article>
    );
}
