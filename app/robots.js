import { absoluteUrl, isNoIndex } from "@/lib/seo";

export const revalidate = 300;

export default function robots() {
    if (isNoIndex()) {
        return { rules: [{ userAgent: "*", disallow: "/" }] };
    }
    return {
        rules: [{ userAgent: "*", allow: "/" }],
        sitemap: absoluteUrl("/sitemap.xml"),
        host: absoluteUrl("/"),
    };
}
