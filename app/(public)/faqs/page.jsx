import JsonLd from "@/components/site/JsonLd";
import { getSite } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const revalidate = 300;

export async function generateMetadata() {
    return pageMetadata({ title: "FAQs", description: "Delivery, cash on delivery, returns, and warranty for Tech Accessories.", path: "/faqs" });
}

export default function FaqsPage() {
    const site = getSite();
    const groups = [
        {
            title: "Delivery",
            items: [
                [`Where do you ship from?`, `Orders are packed in ${site.address.city} and sent across Pakistan.`],
                [`How much is delivery?`, `Rs ${site.shipping.multan} in ${site.shipping.city}, Rs ${site.shipping.pakistan} for other cities, and free on orders over Rs ${site.shipping.freeOver.toLocaleString("en-PK")}.`],
                [`How long does delivery take?`, `${site.shipping.city}: ${site.shipping.multanDays}. Other cities: ${site.shipping.otherDays}. Deliveries run Monday to Saturday.`],
            ],
        },
        {
            title: "Payment",
            items: [
                [`Can I pay cash on delivery?`, `Yes. Cash on delivery is available nationwide.`],
                [`Can I pay by card?`, `Yes. Visa, Mastercard, and Safepay are taken on the secure payment page.`],
            ],
        },
        {
            title: "Returns and warranty",
            items: [
                [`What is your return policy?`, `${site.returnsLine}. The item should be in its original packaging with all accessories. Change-of-mind returns are not accepted on opened items.`],
                [`When is a refund sent?`, `After inspection, refunds are sent within ${site.returns.refundDays} by ${site.returns.methods}.`],
                [`What warranty do products have?`, `${site.warrantyLine}. Physical damage, water damage, and misuse are not covered.`],
                [`How do I make a claim?`, `Message us on WhatsApp (${site.phoneDisplay}) or email ${site.email} with the order number.`],
            ],
        },
        {
            title: "The store",
            items: [[`When are you open?`, `${site.hours}.`]],
        },
    ];
    const all = groups.flatMap((group) => group.items);
    return (
        <article className="page">
            <JsonLd data={{
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: all.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })),
            }} />
            <h1 className="page-title">FAQs</h1>
            <nav aria-label="FAQ topics" className="mt-4 flex flex-wrap gap-2">
                {groups.map((group) => <a key={group.title} href={`#${group.title.toLowerCase().replace(/\s+/g, "-")}`} className="inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm text-ink hover:bg-mint">{group.title}</a>)}
            </nav>
            {groups.map((group) => (
                <section key={group.title} id={group.title.toLowerCase().replace(/\s+/g, "-")} className="mt-8 scroll-mt-32">
                    <h2 className="text-xl font-semibold text-ink">{group.title}</h2>
                    <div className="mt-3 space-y-3">
                        {group.items.map(([question, answer]) => (
                            <details key={question} className="card p-4">
                                <summary className="flex min-h-11 cursor-pointer items-center font-medium text-ink">{question}</summary>
                                <p className="mt-2 text-sm leading-6 text-body">{answer}</p>
                            </details>
                        ))}
                    </div>
                </section>
            ))}
        </article>
    );
}
