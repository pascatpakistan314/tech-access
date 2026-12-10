import Logo from "@/components/site/Logo";
import PaymentBadges from "@/components/site/PaymentBadges";
import { getSite } from "@/config/site";
import Link from "next/link";
import { IconShield, IconWhatsApp } from "@/components/site/icons";

// 2.12: distraction-free checkout. Logo, a secure-checkout note, WhatsApp help and policy links only.
export default function CheckoutLayout({ children }) {
    const site = getSite();
    return (
        <div className="flex min-h-screen flex-col bg-[#F7F9FB]">
            <header className="border-b border-line bg-white">
                <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
                    <Link href="/" aria-label={`${site.name} home`} className="flex h-11 min-w-0 items-center"><Logo /></Link>
                    <div className="flex shrink-0 items-center gap-1 sm:gap-4">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink sm:text-sm"><IconShield size={18} className="text-brandtext" aria-hidden="true" /> <span className="max-[479px]:sr-only">Secure checkout</span></span>
                        <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-brandtext hover:bg-mint">
                            <IconWhatsApp size={18} /> <span>Help</span>
                        </a>
                    </div>
                </div>
            </header>
            <main id="main" className="flex-1">{children}</main>
            <footer className="border-t border-line bg-white">
                <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:px-6">
                    <p>© {new Date().getFullYear()} {site.name}, {site.address.city}. {site.hours}.</p>
                    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
                        <span className="w-full text-center text-xs font-medium sm:w-auto">We accept</span>
                        <PaymentBadges layout="row" />
                    </div>
                    <nav aria-label="Policies" className="flex flex-wrap gap-x-4">
                        <Link href="/shipping" className="inline-flex min-h-11 items-center hover:text-ink">Shipping</Link>
                        <Link href="/returns" className="inline-flex min-h-11 items-center hover:text-ink">Returns</Link>
                        <Link href="/warranty" className="inline-flex min-h-11 items-center hover:text-ink">Warranty</Link>
                        <Link href="/privacy-policy" className="inline-flex min-h-11 items-center hover:text-ink">Privacy</Link>
                        <Link href="/terms" className="inline-flex min-h-11 items-center hover:text-ink">Terms</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}
