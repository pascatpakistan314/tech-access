import Policy, { policyMetadata } from "@/components/site/Policy";
import { getSite } from "@/config/site";

export const revalidate = 300;
export async function generateMetadata() {
    return policyMetadata("Warranty", "Brand warranty or a 7-day checking warranty.", "/warranty");
}

export default function WarrantyPage() {
    const site = getSite();
    return (
        <Policy title="Warranty">
            <p>{site.warrantyLine}.</p>
            <p>Physical damage, water damage, and misuse are not covered.</p>
            <p>Warranty claims need the order number. Message us on WhatsApp ({site.phoneDisplay}) or email {site.email}.</p>
        </Policy>
    );
}
