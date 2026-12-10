import Policy, { policyMetadata } from "@/components/site/Policy";
import { getSite } from "@/config/site";

export const revalidate = 300;
export async function generateMetadata() {
    return policyMetadata("Terms", "Terms for shopping with Tech Accessories.", "/terms");
}

export default function TermsPage() {
    const site = getSite();
    return (
        <Policy title="Terms">
            <p>By placing an order with {site.name} you agree to these terms. Prices are in Pakistani rupees and include the price shown on the product page. Delivery is charged as described on the shipping page, unless the order qualifies for free delivery.</p>
            <p>An order is an offer to buy. We accept it when we confirm it on WhatsApp, by phone, or by processing the payment. If an item is out of stock after you order, we will contact you to replace it or cancel that line.</p>
            <p>Cash on delivery orders are payable in cash to the courier. Card payments are taken on the secure payment page.</p>
            <p>Returns and warranty follow the returns and warranty pages. Pakistani law applies. Our shop is at {site.address.line}.</p>
        </Policy>
    );
}
