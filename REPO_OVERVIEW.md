# What this project is

This is the shop website for Tech Accessories in Multan. Shoppers browse products, add them to a cart, and check out on this site. Cash on delivery stays on our confirmation page. Card payments go to WooCommerce order-pay at `storeadmin.agenticside.io`, where Safepay (`safepay_gateway`) takes the card. Contact details and shipping rates live in `config/site.js`. The seller dashboard, admin screens, create-store form, pricing page, and fake login are no longer public.

The code started from the public project [GreatStackDev/gocart](https://github.com/GreatStackDev/gocart) (MIT license). That project is a storefront demo. It was never a finished shop with a real database.

A fresh check of the original project and of our copy found no malware. Details are in the chat report and in `SECURITY_AUDIT.md`.

## Tech stack

- **Next.js 16** with React. The site is a Node.js app: `npm run build`, then `npm start`. It is not a pile of static HTML files.
- **Webpack for the production build.** Hostinger’s build machine blocks local network connections that Turbopack needs. Webpack does not need them.
- **Tailwind CSS** for the look.
- **Redux** for the shopping cart in the browser.
- **WooCommerce** (WordPress) as the real catalog and order system. The browser never sees the WooCommerce passwords. Those stay in server environment variables.

## Folder map

| Folder | What it holds |
| --- | --- |
| `app/` | Pages and the small server endpoints (checkout, coupons, order lookup). |
| `components/` | The visible pieces: header, product card, cart summary, footer. |
| `assets/` | GoCart’s sample product photos and the fake catalog used in demo mode. |
| `lib/` | WooCommerce client, cart state, and safety checks (for example, blocking open redirects). |
| `public/brand/` | One store logo image used when live products have no picture. |

There is no database inside this app. There is no login system.

## Pages a shopper sees

These sit under the public header and footer.

| Address | What it does |
| --- | --- |
| `/` | Home: promo banner, hero, latest products, best sellers, a short “why shop here” row, newsletter box. |
| `/shop` | All products. `?search=` filters by name in the browser. |
| `/shop/happyshop` | In demo mode, the sample “Happy Shop” store. Any other name says the store was not found. |
| `/product/prod_1` (and other ids) | Product photos, price, stars, description, reviews, add to cart. |
| `/cart` | Line items, quantities, address, coupon, Place Order. |
| `/orders` | In demo mode, two sample orders. With WooCommerce connected, a form to look up one order by number and email. |
| `/create-store` | The old “become a seller” form. Submitting it now says seller applications are closed. |
| `/pricing` | An empty page. The template never filled it in. |
| `/loading` | A pause screen. It only continues to another page on this same site. |

The top bar’s Login button does nothing. About and Contact both go back to the home page. The newsletter box does not send email. The promo banner copies the code `NEW20` to the clipboard. That code is a sample coupon and only works in demo mode unless the same code exists in WooCommerce.

## Seller and admin screens

`/admin`, `/store`, `/create-store`, and `/pricing` redirect to the home page. They are not a control panel. Product, price, stock, and order changes belong in WordPress admin at `storeadmin.agenticside.io`.

## What was fake in the original GoCart

The original repo is a front end with pretend data baked into `assets/assets.js`:

- 12 sample products (lamp, speakers, watches, and so on), all priced at $29.
- One pretend shop, “Happy Shop.”
- Pretend reviews, coupons, and two pretend orders.
- A Prisma database file that nothing in the project used. No database driver was even installed. That file was removed.
- Place Order only sent you to the orders page. It did not charge anyone and did not create an order.
- Saving an address closed the window and forgot the address.
- Applying a coupon showed a success message and did not check the code.
- Admin and seller buttons looked like they worked and then did nothing.

## What we changed

- Products, coupons, and orders can come from WooCommerce. Checkout creates a pending order and sends the shopper to WooCommerce’s own payment page. This site never asks for a card number.
- **Demo mode** (`MOCK_DATA=1`) still shows GoCart’s sample products so the site can be reviewed before the live catalog is used. Demo checkout does not take payment.
- Search engines are asked not to index the site until `SITE_NOINDEX` is set to `0`.
- Next.js was upgraded off a version with published critical security flaws. `npm audit` is clean.
- The cart is remembered in the browser if the page is refreshed.
- A few real bugs were fixed: an open redirect, ratings and discounts that broke when data was missing, and a cart count that could go negative.

## What still does not work

- **About and Contact** are simple pages. The wording lives in `config/site.js` and is still placeholder copy.
- **Seller, admin, create-store, and pricing** redirect home.
- **Star ratings typed on the orders page** stay in that browser. They are not sent to WooCommerce.
- **Variable products** (ones with size or color choices) are not sold here. Only simple WooCommerce products are.
- **Live mode without API keys** can list products from the public Store API, but it cannot create an order. Keys are required for checkout and are meant to be set on the server at deploy time, not stored in git.
- With `MOCK_DATA=1`, the site shows the 12 sample products, not the 3 products on the WooCommerce site. Turn mock mode off to see those.

## How a real purchase is supposed to go

1. The server reads products from WooCommerce.
2. The shopper adds items. The cart stays in the browser.
3. Place Order sends the cart to this app’s server.
4. The server checks stock and prices with WooCommerce, then creates an unpaid order.
5. The browser is sent to WooCommerce’s payment page for that order.
