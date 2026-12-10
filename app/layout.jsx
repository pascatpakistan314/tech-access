import localFont from "next/font/local";
import dynamic from "next/dynamic";
import StoreProvider from "@/app/StoreProvider";
import WebVitals from "@/components/site/WebVitals";
import { getSite } from "@/config/site";
import { isNoIndex } from "@/lib/seo";
import "./globals.css";

const Toaster = dynamic(() => import("@/components/site/ToasterClient"));

// Self-hosted variable fonts (SIL OFL, see app/fonts/LICENSE.txt): no build-time call to Google.
// Inter for text, Inter Tight for headings and prices.
const inter = localFont({
    src: "./fonts/Inter-Variable.woff2",
    weight: "100 900",
    display: "swap",
    variable: "--font-inter",
});
const interTight = localFont({
    src: "./fonts/InterTight-Variable.woff2",
    weight: "100 900",
    display: "swap",
    variable: "--font-tight",
});

export const revalidate = 300;

export async function generateMetadata() {
    const site = getSite();
    return {
        metadataBase: new URL(site.url),
        title: { default: site.name, template: `%s | ${site.name}` },
        description: site.description,
        robots: isNoIndex() ? { index: false, follow: false } : { index: true, follow: true },
        manifest: '/manifest.webmanifest',
    };
}

export default function RootLayout({ children }) {
    return (
        <html lang="en-PK" className={`${inter.variable} ${interTight.variable}`}>
            <body className={`${inter.className} bg-canvas text-base text-ink antialiased`}>
                <StoreProvider>
                    <WebVitals />
                    <Toaster />
                    {children}
                </StoreProvider>
            </body>
        </html>
    );
}
