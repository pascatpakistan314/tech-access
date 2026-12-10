# Security audit

Audited `https://github.com/GreatStackDev/gocart` at `main` commit `8366667a730c700a63b020f3e8c493cac449bbe1` (6 commits, 4 Dec 2025 through the favicon README update). The clone was inspected before `npm install`. No install, build, or lifecycle script from that tree was executed.

Method: full file tree, every commit, `git fsck` (no dangling objects), config files, `package.json`, `package-lock.json`, binary strings in images and the favicon, and a scan for `eval`, `Function`, `atob`, `child_process`, `fetch`, base64 blobs, zero-width characters, and lines with code hidden after long runs of spaces.

## Malware

No malicious code was found in this repository, and nothing was phoning home.

| Check | Result |
| --- | --- |
| `next.config.mjs` | 8 lines. `images.unoptimized: true` only. Unchanged since the first commit. No trailing payload. |
| `postcss.config.mjs` | 5 lines. Tailwind plugin only. |
| `tailwind.config.*`, `eslint.config.*`, `middleware.*` | Not in the repo. |
| `package.json` scripts | `dev`, `build`, `start`, `lint` only. No `preinstall`, `postinstall`, `prepare`, or `prepublish`. |
| Dependency sources | Lockfile v3, 148 packages, every `resolved` URL on `registry.npmjs.org`. No git URLs or foreign tarballs. |
| Lifecycle scripts in the lockfile | `hasInstallScript` only on `@tailwindcss/oxide` and `sharp`. Those are the normal native-binary installers, not project code. They were not run during the audit. The replacement lockfile pulls the same class of packages at patched versions. |
| `eval` / `new Function` / `atob` / `child_process` / `spawn` | Not present in first-party source. |
| Runtime network calls | None in first-party source. URLs in the tree are npm registry metadata, sponsor links, SVG/XML namespaces, social links in the footer (`facebook.com`, `instagram.com`, `twitter.com`, `linkedin.com`), and `https://gocart-gs.vercel.app/favicon.ico` in the old README. |
| Env, SSH, wallets | The only env read was `NEXT_PUBLIC_CURRENCY_SYMBOL`. No `.ssh`, seed phrases, or wallet access. |
| Hidden whitespace or zero-width characters | None. Long lines are product-review copy, inline SVG, and integrity hashes. |
| `app/favicon.ico` | Real ICO, 15,406 bytes, three icons, no embedded ASCII. |
| Product JPEGs | Standard IEC color-profile URLs (`http://www.iec.ch`), not callbacks. |
| `.env` in the first commit | Only `NEXT_PUBLIC_CURRENCY_SYMBOL=$`. Commit `02cba22` renamed it to `.env.example`. No secret. |

This matters because trojanized copies of GoCart have been used in the Contagious Interview campaign (Elastic, July 2026): flag SVGs with base64 comments, a `serverValidation.js` that concatenates them, and `eval`. A separate campaign (PolinRider) appends obfuscated JavaScript after `postcss.config.mjs`, `tailwind.config.js`, or `next.config.mjs`. Neither pattern is in this history. There is no `assets/flags` directory and no `serverValidation.js`.

## What was removed or replaced

- `prisma/schema.prisma` was removed. It was unused: `prisma` was not a dependency, and there were no API routes. It referenced `DATABASE_URL` and `DIRECT_URL` for a Postgres database this frontend never connected to. WooCommerce replaces that backend.
- `package-lock.json` from upstream was not reused. It pinned `next@15.3.5` and `sharp@0.34.x`. A new lockfile was generated after the upgrade below.
- Empty admin, seller, and coupon handlers no longer resolve successfully. They throw, so the toast reports that the change lives in WooCommerce. The screens still render the original dummy UI. They are not connected to WooCommerce writes. `/admin` still marks every visitor as an admin in the client; that was already true and it never checked a session. Do not treat those routes as a control panel.

## Bugs fixed

| Location | What was wrong | Fix |
| --- | --- | --- |
| `package.json` `next@15.3.5` | Inside the affected range for the Next.js image-optimizer RCE (GHSA-2464-fhr4-w9xw / CVE-2026-96889, Next `<=15.5.27`) and earlier critical Next.js advisories, including the December 2025 RSC issue fixed in `15.3.6`. The lockfile also kept `sharp@0.34.x`, which is below the `0.35.5` workaround. | Upgraded to `next@16.5.0`, `react@19.3.1`, `react-dom@19.3.1`. Fresh install resolved `sharp@0.35.6`. `npm audit` reports 0 vulnerabilities. |
| `app/(public)/loading/page.jsx` | `nextUrl` was passed to `router.push` with no check. `?nextUrl=https://evil.example` was an open redirect. | `safeInternalPath` allows only same-site paths. |
| `components/AddressModal.jsx` | Save closed the dialog and did not dispatch `addAddress`, so checkout could not collect an address. | The address is stored in the existing Redux list. |
| `components/OrderSummary.jsx` | Place Order only routed to `/orders`. Coupon apply was an empty function that still toasted success. | Checkout calls `/api/checkout`. Coupons call `/api/coupons`. |
| `lib/features/cart/cartSlice.js` | `removeFromCart` decremented the badge even when the line was already gone. | The badge changes only when a line exists. |
| `components/ProductCard.jsx`, `components/ProductDetails.jsx` | Divided by `rating.length` and by `mrp`. Empty reviews or a zero MRP produced `NaN` / `Infinity`. | Averages and the discount percent are guarded. |
| `components/Navbar.jsx` | Search was interpolated into the query string without encoding. | `URLSearchParams`. |
| `app/(public)/shop/[username]/page.jsx` | Every username rendered the Happy Shop dummy store. | The page uses the loaded catalog and shows “Store not found” otherwise. |
| `components/RatingModal.jsx` | Submit closed the dialog without recording a rating, and a rating of 0 was accepted. | Writes the existing `addRating` action and requires 1–5 stars. |
| `components/OrderItem.jsx` | Status CSS compared `delivered` with data that says `DELIVERED`, so the green state never applied. | Comparison is case-insensitive. |

## WooCommerce boundary

Catalog and order calls run in Server Components and Route Handlers only. `WC_CONSUMER_KEY` and `WC_CONSUMER_SECRET` are read from `process.env` inside `lib/woocommerce.js`, which is not imported by client components. Requests use `Authorization: Basic` over HTTPS, not query-string keys.

Checkout refuses a `payment_url` whose origin is not `WC_URL`. Cross-origin POSTs to `/api/checkout`, `/api/coupons`, and `/api/orders/lookup` are rejected. Order lookup returns an order only when the email matches the billing email, so the orders list is not public.

`SITE_NOINDEX` defaults to on unless it is set to `0`. That sets the robots meta tag and `Disallow: /` in `robots.txt`.

Checked against the live site `https://storeadmin.agenticside.io` on 3 Dec 2026, read-only:

- `GET /wp-json/wc/store/v1/products` returned 200 and an empty array. The mapper accepts that shape.
- `GET /wp-json/wc/v3/products` without a key returned 401 `woocommerce_rest_*`.
- No order was created. There are no API keys in this environment, and creating one would be a real write.

`npm test` covers the order payload (`status: pending`, `set_paid: false`, billing, shipping, `line_items`, `coupon_lines`), the payment-URL origin check, HTML stripping, and those two live reads.

## npm audit

After `npm install` of the upgraded tree, on 3 Dec 2026:

```
{ "info": 0, "low": 0, "moderate": 0, "high": 0, "critical": 0, "total": 0 }
```

Notable versions: `next@16.5.0`, `react@19.3.1`, `sharp@0.35.6`, `postcss@8.5.23` (via Next) and `postcss@8.5.34` (via Tailwind).

## Left as-is on purpose

- GoCart's visual design, including the sample admin and seller screens.
- `images.unoptimized: true`, so local and WordPress images render the way the template did. `remotePatterns` still names the WordPress uploads host.
- The original cart lived only in memory, so a refresh emptied it. It is now saved in `localStorage` under `gocart-cart` (product ids and quantities only).
- Login, newsletter, and “create a store” are not accounts. Seller signup now fails with an explicit message instead of pretending to submit.
