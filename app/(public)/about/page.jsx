import { getSite } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { IconBadge, IconChecked, IconMoney, IconTruck } from "@/components/site/icons";

export const revalidate = 300;
export async function generateMetadata() {
    const site = getSite();
    return pageMetadata({ title: "About", description: `${site.name} packs tech accessories in Multan and delivers across Pakistan.`, path: "/about" });
}

export default function AboutPage() {
    const site = getSite();
    return (
        <article className="page">
            <h1 className="page-title">About {site.name}</h1>
            <p className="mt-2 font-medium text-brandtext">{site.tagline}</p>
            <div className="card mt-6 p-6 text-sm leading-7 text-body">
            <p>{site.name} sells phone, home, and car accessories. Orders are packed in {site.address.city} and sent across Pakistan, with cash on delivery.</p>
            <p className="mt-4">The shop is at {site.address.line}. We answer calls and WhatsApp {site.hours}.</p>
            </div>
            <h2 className="mt-8 text-xl font-semibold text-ink">How an order works</h2>
            <ol className="mt-3 grid gap-4 md:grid-cols-3">
                {[
                    { Icon: IconChecked, title: "We confirm", text: "We confirm every order on WhatsApp or by phone before it ships." },
                    { Icon: IconTruck, title: `We pack in ${site.address.city}`, text: `${site.shipping.city}: ${site.shipping.multanDays}. Other cities: ${site.shipping.otherDays}.` },
                    { Icon: IconMoney, title: "You pay on delivery", text: `Cash on delivery nationwide, with ${site.returns.windowDays}-day returns for defective, damaged or wrong items.` },
                ].map((step, index) => (
                    <li key={step.title} className="step-card">
                        <span className="step-num" aria-hidden="true">{index + 1}</span>
                        <IconBadge icon={step.Icon} size={48} iconSize={24} />
                        <h3 className="mt-4 text-lg font-bold text-ink">{step.title}</h3>
                        <p className="mt-1.5 text-sm leading-6 text-body">{step.text}</p>
                    </li>
                ))}
            </ol>
        </article>
    );
}
