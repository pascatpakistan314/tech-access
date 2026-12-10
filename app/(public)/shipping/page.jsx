import Policy, { policyMetadata } from "@/components/site/Policy";
import { getSite } from "@/config/site";
import { formatMoney } from "@/lib/money";

export const revalidate = 300;
export async function generateMetadata() {
    return policyMetadata("Shipping", "Delivery rates and times from Multan across Pakistan.", "/shipping");
}

export default function ShippingPage() {
    const site = getSite();
    return (
        <Policy title="Shipping">
            <p>{site.shippingLine}</p>
            <p>Orders are packed in {site.address.city} and sent across Pakistan.</p>
            <ul className="list-disc pl-5">
                <li id="times">{formatMoney(site.shipping.multan)} in {site.address.city} ({site.shipping.multanDays}).</li>
                <li>{formatMoney(site.shipping.pakistan)} for other cities ({site.shipping.otherDays}).</li>
                <li>Free over {formatMoney(site.shipping.freeOver)}.</li>
                <li id="cod">COD nationwide.</li>
            </ul>
        </Policy>
    );
}
