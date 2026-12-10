import { policyMetadata } from "@/components/site/Policy";
import { IconBadge, IconCheck, IconReturns, IconWhatsApp } from "@/components/site/icons";
import { getSite } from "@/config/site";
import { whatsappLink } from "@/lib/whatsapp";
import Link from "next/link";

export const revalidate = 300;
export async function generateMetadata() {
    return policyMetadata("Returns", "7-day returns for defective, damaged, or wrong items.", "/returns");
}

export default function ReturnsPage() {
    const site = getSite();
    const steps = [
        { icon: IconWhatsApp, title: "Message us within 7 days", text: `Send the order number and a photo of the problem on WhatsApp (${site.phoneDisplay}) or by email to ${site.email}.` },
        { icon: IconReturns, title: "Send the item back", text: "Keep it in its original packaging with all accessories. We tell you how to send it." },
        { icon: IconCheck, title: "Refund or replacement", text: `After we inspect it, refunds are sent within ${site.returns.refundDays} by ${site.returns.methods}.` },
    ];
    return (
        <article className="page">
            <h1 className="page-title">Returns</h1>
            <p className="mt-2 text-body">{site.returnsLine}.</p>
            <ol className="mt-6 grid gap-4 md:grid-cols-3">
                {steps.map((step, index) => (
                    <li key={step.title} className="card p-5">
                        <div className="flex items-center gap-3">
                            <IconBadge icon={step.icon} size={44} iconSize={22} />
                            <span className="text-sm font-semibold text-brandtext">Step {index + 1}</span>
                        </div>
                        <h2 className="mt-3 text-lg font-semibold text-ink">{step.title}</h2>
                        <p className="mt-1 text-sm leading-6 text-body">{step.text}</p>
                    </li>
                ))}
            </ol>
            <div className="card mt-6 space-y-3 p-6 text-sm leading-7 text-body">
                <h2 className="text-lg font-semibold text-ink">Good to know</h2>
                <p>Please check the parcel when it is delivered.</p>
                <p>We do not accept change-of-mind returns on opened items.</p>
                <p>For faults after 7 days, see the <Link href="/warranty" className="text-brandtext underline">warranty</Link>.</p>
                <a href={whatsappLink(`Hello ${site.name}, I want to return an item. Order number: `)} className="btn btn-primary mt-2"><IconWhatsApp size={18} aria-hidden="true" /> Start a return on WhatsApp</a>
            </div>
        </article>
    );
}
