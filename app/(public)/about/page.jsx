import { getSite } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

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
                <li className="card p-5"><p className="text-sm font-semibold text-brandtext">1. We confirm</p><p className="mt-1 text-sm leading-6 text-body">We confirm every order on WhatsApp or by phone before it ships.</p></li>
                <li className="card p-5"><p className="text-sm font-semibold text-brandtext">2. We pack in {site.address.city}</p><p className="mt-1 text-sm leading-6 text-body">{site.shipping.city}: {site.shipping.multanDays}. Other cities: {site.shipping.otherDays}.</p></li>
                <li className="card p-5"><p className="text-sm font-semibold text-brandtext">3. You pay on delivery</p><p className="mt-1 text-sm leading-6 text-body">Cash on delivery nationwide, with {site.returns.windowDays}-day returns for defective, damaged or wrong items.</p></li>
            </ol>
        </article>
    );
}
