# Premium redesign (December 2026)

Prepared by Pascat Graphics & Marketing Company.

## What changed

| Area | Change |
| --- | --- |
| Brand | New logo mark (charging bolt on a deep-green tile, lime "power on" dot) in `components/site/Logo.jsx`; matching `app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`, `public/icon-192.png`, `public/icon-512.png`. |
| Type | Inter for text, Inter Tight for headings and prices. Self-hosted in `app/fonts/` (SIL OFL), so builds no longer call Google Fonts. |
| Icons | Phosphor (MIT) replaces Lucide. Every icon still goes through `components/site/icons.jsx`; weights: regular, duotone (feature tiles), fill (selected), bold (small glyphs). |
| Colour | Emerald Line palette kept. Added six category tile colours, lime accent, sale red, amber, elevation scale, 20px card radius (`app/globals.css`). |
| Header | "Ask on WhatsApp" help link (wide screens). Department row (`components/site/DepartmentMenu.jsx`): hover or focus a department to open a full-width panel with its real products, prices, product count, "Shop all" and a cover tile. "All Categories" is a two-pane mega menu: departments with Phosphor icons and counts on the left, live product preview and a budget pick on the right. Mobile menu: quick chips (Under Rs 1,000, Track order, Account), departments that expand into a swipeable product row with "Shop all", budget pick and WhatsApp help; the page behind stops scrolling while it is open. Menu data comes from `lib/menu.js`. |
| Home | Rebuilt around the original animated hero slider (three slides, 6-second autoplay, fade and slide, products floating over the glowing stage) and the animated "Deals Under Rs 1,000" stage. New:  "Rs 1,000 or less" and free-delivery tiles, trust strip, six multicolour category tiles, popular products spread across departments, desk kit with one-click "Add all" (`components/site/AddBundle.jsx`), under-Rs-1,000 list, WhatsApp help panel. |
| Product card | Studio-lit photo well, category label, product name as a heading, solid cart button. Tags only state catalogue facts: a real sale (rounded down), out of stock, free delivery (price at or over the threshold), under the deals price. |
| Menus with photos | Every department in the menus shows its own product photo (chosen covers in `lib/category-covers.js`, shared with the home tiles); icons remain only as a fallback. |
| Badges | Full badge set in `lib/badges.js` + `components/site/Badge.jsx`: discount (-%, rounded down) or "Save Rs X" over Rs 5,000, Bestseller (top 5 by real orders), New (8 newest), Only X left (stock 10 or fewer), Free delivery, Under Rs 1,000, warranty (from a Warranty attribute), Out of stock, COD available (product page). Cards show one price badge and one status badge. Badges appear only when WooCommerce data supports them. |
| Footer | Brighter newsletter band, lime accents, studio signature line. |
| Product photos | All 78 cut-outs in `public/products/` trimmed to the product's own edges (crop only: no resizing, no re-compression), so small items such as the lavalier microphone and car holder fill their cards. Cards show the product at 86% of the frame. |
| Fixes | Closed slide-out cart no longer casts a shadow on the page edge or keeps focusable links off-screen; cart dialog markup, product-page heading order and the empty-reviews block now validate; the cart page no longer throws a React hydration error on first load. |

## Checks run

- `next build --webpack`: passes.
- `npm run lint`: no problems.
- `npm test`: 20 of 21 pass; the one that fails calls the live store over the internet and needs network access.
- W3C Nu HTML Checker on 22 rendered pages: 0 errors, 0 warnings. It still lists "Info" notes about `/>` on void elements, which React writes.

## Before launch

- All 53 products now carry a 10% sale price in WooCommerce, so the discount badges and "was" prices show across the store.
- Products without a photo show "Photo coming soon" (in the catalogue copy used for testing: Ring Light and LED Desk Lamp). Check them in WooCommerce.

## Round 2: premium upgrades after the live audit (December 2026)

Audited the live store on phone and desktop, then compared it with Pakistani tech stores (Login, Powerhouse Express) for patterns that make a store feel premium.

| Area | Change |
| --- | --- |
| Product page, price | Price, struck-through regular price and "Save Rs X (10%)" now sit together in one price panel under the title, with stock and cash-on-delivery on the line below. Before, the saving was separated from the price by the description and the review link. |
| Product page, badges | The badge row now shows status facts only (for example New, Bestseller, COD available). The sale percentage stays on the photo and in the price panel, so "-10%" no longer appears twice. |
| Product page, photos | On phones the photo comes first and the thumbnails sit under it, with a "1 / 2" counter on the photo. Desktop keeps the thumbnails on the left. |
| Product page, buying | New "Buy now" button beside Add to Cart: it puts the chosen quantity in the cart and opens checkout. Order on WhatsApp stays, full width, under both. The sticky phone bar also shows the regular price struck through. |
| Product cards | On computers with a mouse, hovering a card shows the product's second real photo. Phones keep the first photo. |
| Category and search pages | On phones, Sort and page size sit on one row instead of two full-width boxes. |
| Cart | The sticky phone bar now reads "Subtotal Rs X · You save Rs Y" with a Checkout button, instead of a total that left out delivery. The order summary shows the real saving on sale prices. |
| Checkout | On phones an "Order summary · Rs total" bar opens above the form, so shoppers see what they are paying for before typing. Fixed the delivery line that read "Delivery in Multan (Multan)". The summary shows the saving on sale prices. |
| Photos | The Mobile & Computer category cover and the desk kit now use the Foldable Laptop Stand. The Adjustable Laptop Stand photo in WooCommerce is grainy; replace it when a better photo is available. |

### Checks run

- `next build --webpack`: passes. `eslint`: no problems.
- W3C Nu HTML Checker on the home, product, category, search, shop, cart and checkout pages: 0 errors, 0 warnings.
- Browser tests: 10 of 10 pass, including Buy now going straight to checkout. No page errors.
- `npm test`: 20 of 21; the one that fails needs network access to the live store.

Prepared by Pascat Graphics & Marketing Company

## Round 3: premium grid and buying flow (December 2026)

Built after reviewing 16 Pakistani stores (Login, Ronin, Amaze, Zero Lifestyle and others).

| Area | Change |
| --- | --- |
| Product cards | Neutral studio photo wells, larger corners, one quiet glass status label (New, Bestseller, Under Rs 1,000, Free delivery) on the photo. The discount moved off the photo to a small "-10%" pill beside the price. "Add" button with a label on wide screens. |
| Home page | "Shop by department" pill tabs that switch one product row, with a "View all" button per department. |
| Header | On desktop the header follows the page, lightly frosted. |
| Product page | Four promises (delivery, cash on delivery, 7-day returns, checked before dispatch) sit directly under the buy buttons, with a "Not sure it fits?" WhatsApp line. Page titles end in "Price in Pakistan". |
| Cart drawer | The add-on row is headed "Add Rs X more for free delivery" until the threshold is met. |

Checks: build and lint pass; W3C checker 0 errors and 0 warnings on 7 page types; 10 of 10 browser tests pass.

## Round 4 (December 2026): hero, signature look, product page depth

- Hero: larger product stage, per-slide colour field, "Starting at" price taken from the slide's products, one button.
- Category tiles: the product photo rises out of the top edge of each tile.
- Product cards: old price and discount on one line above a larger price.
- Product page: square studio gallery that stays in view on desktop, "At a glance" store facts beside the description, a fallback description when WooCommerce has none, WhatsApp block above empty reviews.
- Home: "Ordering is simple" three-step section, larger section headings, alternating bands.
- Checks: ESLint clean, production build passes, W3C 0 errors and 0 warnings on home, product, category, shop, cart, checkout and search, 10 of 10 browser tests pass.

Prepared by Pascat Graphics & Marketing Company
