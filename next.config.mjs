import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
    enabled: process.env.ANALYZE === "true",
    openAnalyzer: false,
});

const remotePatterns = [
    {
        protocol: 'https',
        hostname: 'storeadmin.agenticside.io',
        pathname: '/wp-content/uploads/**',
    },
    {
        protocol: 'https',
        hostname: 'secure.gravatar.com',
        pathname: '/avatar/**',
    },
]

const wcUrl = process.env.WC_URL
if (wcUrl) {
    try {
        const parsed = new URL(wcUrl)
        remotePatterns.push({
            protocol: parsed.protocol.replace(':', ''),
            hostname: parsed.hostname,
            pathname: '/wp-content/uploads/**',
        })
    } catch {
        // Ignore a malformed WC_URL at build time. Runtime catalog calls report it.
    }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
    output: "standalone",
    images: {
        formats: ["image/avif", "image/webp"],
        remotePatterns,
    },
    async headers() {
        if (process.env.NODE_ENV !== "production") return [];
        return [
            {
                source: "/api/:path*",
                headers: [{ key: "Cache-Control", value: "no-store" }],
            },
            {
                source: "/_next/static/:path*",
                headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
            },
            {
                source: "/:path*",
                headers: [{ key: "Cache-Control", value: "public, s-maxage=300, stale-while-revalidate=86400" }],
            },
        ];
    },
    async redirects() {
        return [
            { source: "/admin", destination: "/", permanent: false },
            { source: "/admin/:path*", destination: "/", permanent: false },
            { source: "/store", destination: "/", permanent: false },
            { source: "/store/:path*", destination: "/", permanent: false },
            { source: "/create-store", destination: "/", permanent: false },
            { source: "/pricing", destination: "/", permanent: false },
        ];
    },
}

export default withBundleAnalyzer(nextConfig)
