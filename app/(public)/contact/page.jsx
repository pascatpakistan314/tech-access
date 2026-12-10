import { getSite } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";

export const revalidate = 300;
export async function generateMetadata() {
    const site = getSite();
    return pageMetadata({ title: "Contact", description: `Call, email, or WhatsApp ${site.name} in Multan.`, path: "/contact" });
}

export default function ContactPage() {
    const site = getSite();
    const whatsapp = whatsappLink(`Hello ${site.name}, I have a question.`);
    const mailto = `mailto:${site.email}?subject=${encodeURIComponent('Question for Tech Accessories')}`;
    return (
        <article className="page">
            <h1 className="page-title">Contact</h1>
            <div className="card mt-6 p-6 text-sm leading-7 text-body">
            <p>{site.hours}.</p>
            <ul className="mt-3 space-y-2 text-ink">
                <li><a className="text-brandtext underline" href={site.whatsappUrl}>WhatsApp {site.phoneDisplay}</a></li>
                <li><a className="underline" href={`tel:${site.phoneDisplay.replace(/\s/g, '')}`}>{site.phoneDisplay}</a></li>
                <li><a className="underline" href={`mailto:${site.email}`}>{site.email}</a></li>
                <li>{site.address.line} · <a className="text-brandtext underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.line)}`} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></li>
            </ul>
            </div>
            <form action={mailto} method="post" encType="text/plain" className="card mt-6 grid gap-3 p-6 text-sm">
                <h2 className="text-xl font-semibold text-ink">Send a message</h2>
                <label htmlFor="contact-name" className="field-label">Name</label>
                <input id="contact-name" name="name" required className="field" />
                <label htmlFor="contact-message" className="field-label">Message</label>
                <textarea id="contact-message" name="message" required rows={4} className="field" />
                <div className="flex flex-wrap gap-3">
                    <button type="submit" className="btn btn-primary">Email us</button>
                    <a href={whatsapp} className="btn btn-outline">WhatsApp us</a>
                </div>
            </form>
        </article>
    );
}
