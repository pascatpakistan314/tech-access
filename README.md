# Tech Accessories

Storefront for Tech Accessories in Multan. Products, coupons, and orders come from WooCommerce at `storeadmin.agenticside.io`. The shop name, phone, address, shipping rates, and policy copy live in `config/site.js`. This app never collects a card number.

## Requirements

- Node.js 22
- npm

## Run locally

```bash
cp .env.example .env.local
npm ci
npm test
npm run build
npm start
```

Edit `.env.local` before `npm start`. For a demo without WooCommerce, leave `MOCK_DATA=1`. That uses the bundled sample products and a preview checkout. `npm start` runs the standalone server and listens on `PORT` (default 3000).

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `MOCK_DATA` | no | `1` serves the sample catalog and a demo checkout. Unset or `0` reads WooCommerce. |
| `SITE_NOINDEX` | no | Defaults to noindex. Set to `0` when the shop should be indexed. Sends `robots` meta and `robots.txt`. |
| `NEXT_PUBLIC_CURRENCY_SYMBOL` | no | Price prefix. Use `Rs`. Amounts are shown as whole rupees with en-PK grouping, for example `Rs 9,750`. |
| `SITE_URL` | no | Canonical origin. Defaults to `https://store.agenticside.io`. |
| `WC_URL` | live mode | WordPress origin, for example `https://storeadmin.agenticside.io`. No path. |
| `WC_CONSUMER_KEY` | checkout | WooCommerce REST key. Server only. |
| `WC_CONSUMER_SECRET` | checkout and SEO meta | WooCommerce REST secret. Server only. Product SEO fields `_as_meta_title` and `_as_meta_description` are read from `wc/v3` when keys are set. The public Store API does not include them. |
| `SAFEPAY_GATEWAY_ID` | no | Card gateway id sent on the order. Defaults to `safepay_gateway`. No Safepay secret is read by this app. |
| `REVALIDATE_SECRET` | no | Shared secret for `POST /api/revalidate`. |
| `ANALYZE` | no | Set to `true` to open the bundle analyzer during `npm run build`. |
| `PORT` | no | Listen port. Hostinger sets this. |
| `HOSTNAME` | no | Bind address for the standalone server. Use `0.0.0.0`. |

Do not prefix the WooCommerce secrets with `NEXT_PUBLIC_`. Do not commit `.env` or `.env.local`.

Create the REST key in WordPress under **WooCommerce → Settings → Advanced → REST API**, with Read/Write permission. Keys are sent as HTTP Basic auth to `wc/v3` and are not placed in query strings.

Without keys, product browsing falls back to the public Store API (`wc/store/v1`). Checkout still requires the keys, because creating an order is a write.

## Checkout

Checkout is one page on this site. The server reloads each product from WooCommerce, checks stock, and creates the order with an explicit shipping line.

Cash on delivery uses gateway `cod`, status `on-hold`, and our `/order-confirmation` page. Card uses gateway `safepay_gateway` (or `SAFEPAY_GATEWAY_ID`) and redirects to WooCommerce order-pay, which Safepay handles. Choosing Multan sends postcode `60000` so the Multan shipping zone matches. Other listed cities send their own postcode. Orders of Rs 5,000 or more use `free_shipping`.

In `MOCK_DATA=1`, checkout does not create a WooCommerce order. It opens `/order-confirmation?order=PREVIEW`.

The cart is stored in the browser under `localStorage` key `gocart-cart` (product ids and quantities). A refresh keeps it. Newsletter signups append to `data/newsletter.txt`, which is gitignored.

## Deploy on Hostinger

`npm run build` runs `next build --webpack` and writes a standalone server to `.next/standalone`. Hostinger's build sandbox blocks loopback TCP, and Turbopack's PostCSS workers connect over that socket (`ECONNREFUSED 127.0.0.1`). Webpack runs those loaders in-process.

Use these settings for the GitHub auto-deploy:

| Setting | Value |
| --- | --- |
| Framework | Next.js |
| Node.js version | 22 |
| Root directory | `/` |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Start command | `npm start` |
| Entry file | `server.js` |
| Output directory | `.next/standalone` |

`npm start` is `node .next/standalone/server.js`. The build copies `public` and `.next/static` into that folder. Set `HOSTNAME=0.0.0.0`. Hostinger sets `PORT`. For the live shop set `MOCK_DATA=0`. Leave `SITE_NOINDEX=1` until you want the site indexed. Product photos are loaded from `WC_URL` under `/wp-content/uploads/`.

## Scripts

- `npm run dev` — development server
- `npm run build` — `next build --webpack`, then copy assets into the standalone output
- `npm start` — `node .next/standalone/server.js`
- `npm test` — WooCommerce mappers, payment-URL checks, and a read-only check of the live store

## Security audit

See [SECURITY_AUDIT.md](./SECURITY_AUDIT.md). Upstream GoCart had no hidden malware in this snapshot. Next.js was upgraded off 15.3.5 because of published critical advisories.

## License

The imported GoCart UI and sample assets remain under the MIT license in [LICENSE.md](./LICENSE.md). Copyright (c) 2025 GreatStackDev.
