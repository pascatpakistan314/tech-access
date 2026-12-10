import { getSite } from "@/config/site";
import { pageMetadata } from "@/lib/seo";
import { whatsappLink } from "@/lib/whatsapp";
import { IconBadge, IconClock, IconMail, IconMapPin, IconPhone, IconWhatsApp } from "@/components/site/icons";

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
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                <li className="card flex items-center gap-4 p-5">
                    <IconBadge icon={IconWhatsApp} size={48} iconSize={24} />
                    <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">WhatsApp</p><a className="text-base font-semibold text-brandtext underline" href={site.whatsappUrl}>{site.phoneDisplay}</a></div>
                </li>
                <li className="card flex items-center gap-4 p-5">
                    <IconBadge icon={IconPhone} size={48} iconSize={24} />
                    <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Call</p><a className="text-base font-semibold text-ink underline" href={`tel:${site.phoneDisplay.replace(/\s/g, '')}`}>{site.phoneDisplay}</a></div>
                </li>
                <li className="card flex items-center gap-4 p-5">
                    <IconBadge icon={IconMail} size={48} iconSize={24} />
                    <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Email</p><a className="break-all text-base font-semibold text-ink underline" href={`mailto:${site.email}`}>{site.email}</a></div>
                </li>
                <li className="card flex items-center gap-4 p-5">
                    <IconBadge icon={IconClock} size={48} iconSize={24} />
                    <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Hours</p><p className="text-base font-semibold text-ink">{site.hours}</p></div>
                </li>
                <li className="card flex items-center gap-4 p-5 sm:col-span-2">
                    <IconBadge icon={IconMapPin} size={48} iconSize={24} />
                    <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">Store</p><p className="text-base font-semibold text-ink">{site.address.line}</p><a className="text-sm font-medium text-brandtext underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.line)}`} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></div>
                </li>
            </ul>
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
