# Design system: Emerald Line

Chosen 2026-12-09. The other options (Sage Glass, Ink & Leaf, Vivid Leaf) live on the `design-options` branch only.

- **Greens**: `--c-brand` #15803D (buttons, top bar, banners). The footer uses the same `--c-brand` as the header (one solid green on the whole site; hover lightens with a white tint, never a darker green). No hardcoded greens.
- **Mint**: `--c-mint` tiles and tints, `--c-mint2` hairlines on mint.
- **Greys (one scale)**: `text-ink` headings and values, `text-body` paragraphs, `text-muted` captions, `border-line` hairlines, `border-line-strong` form fields, `text-danger` errors only.
- **Radius**: pill for buttons, inputs and chips; `rounded-card` (16px) for cards, panels, tiles; `rounded-thumb` (12px) for image wells and dropdown rows.
- **Button**: `.btn` + `.btn-primary` / `.btn-outline` / `.btn-light`; 44px, 14px/600. Icon buttons: `.btn-icon`.
- **Card**: `.card` (white, 16px, hairline, soft green shadow). Product card and mint tile follow the same radius.
- **Field**: `.field` (44px pill, 16px text, brand focus outline); textareas use the card radius. Labels: `.field-label`.
- **Page**: `.page` container and `.page-title` (30px/600 ink) on every content page.
- **Icons**: Lucide only, 1.5px stroke, sizes 16 / 20 / 24. Brand glyphs (WhatsApp, Facebook, Instagram) are drawn on the same 24px grid with the same 1.5px line. All through `components/site/icons.jsx`.
