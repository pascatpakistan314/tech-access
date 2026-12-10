import Policy, { policyMetadata } from "@/components/site/Policy";
import { getSite } from "@/config/site";

export const revalidate = 300;
export async function generateMetadata() {
    return policyMetadata("Privacy policy", "How Tech Accessories uses order and contact details.", "/privacy-policy");
}

export default function PrivacyPage() {
    const site = getSite();
    return (
        <Policy title="Privacy policy">
            <p>{site.name} collects the name, phone number, address, and optional email you give us so we can deliver an order and talk to you about it.</p>
            <p>Orders are stored in our WooCommerce shop. Payment card details are handled by the payment page, not typed into this website.</p>
            <p>We do not sell your details. We share them with the courier only as needed to deliver the parcel.</p>
            <p>A wishlist and recently viewed list stay in your browser. Email signups are saved on our server so we can send product news. You can ask us to delete that email.</p>
            <p>Questions: {site.email} or WhatsApp {site.phoneDisplay}. {site.address.line}.</p>
        </Policy>
    );
}
