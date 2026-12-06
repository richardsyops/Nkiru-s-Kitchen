# Nkiru's Kitchen — Nigerian Restaurant Website Concept

A responsive, multi-page restaurant website concept inspired by Nigerian food culture. Built with plain HTML, CSS and vanilla JavaScript.

> **Portfolio demo only.** Nkiru's Kitchen is fictional. Menu entries, prices and business details are sample content. The basket, checkout, contact response and order tracker are browser-only simulations. No order is sent and no payment is processed.

## Pages
- `index.html` — editorial landing page with Nigerian food photography.
- `menu.html` — URL-aware instant search and category filters, soup swallow variants, beverage serving tags, spice indicators and add-to-basket feedback.
- `story.html` — Nigerian culinary heritage and hospitality concept.
- `contact.html` — client-side validated form with an instant demo confirmation.
- `order.html` — editable basket, delivery/pickup choice, validated demo checkout and interactive status tracker.

## Features
- Shared slide-over basket drawer available from every page.
- Variant-aware basket quantities, item removal and totals persisted in browser `localStorage`.
- Kitchen notes / spice preference shared between the drawer and checkout.
- Naira (₦) formatting used consistently throughout, with a sample delivery fee calculated at checkout.
- Responsive mobile navigation, visible focus states and reduced-motion support.
- An empty basket offers one-click house favourites; checkout creates a local demo order number and simulated preparation stages only.

## Run locally
Requires Python 3:
```bash
python3 -m http.server 8000
```
Open http://localhost:8000.

## Automated checks
Requires Node.js 20 or newer:
```bash
npm run verify
```
The checks cover page references, navigation, menu data, category and beverage metadata, URL filters, variant persistence, basket safeguards, delivery-fee calculations, demo checkout/contact flows and malformed restored-order rejection. They do not replace real-browser and mobile testing.

## Important limitations
- No backend, database, authentication, live restaurant inbox, payments, delivery integration or real order submission.
- Basket and demo order state remain in the current browser.
- Prices and menu entries are illustrative and must not be presented as actual restaurant prices.
- Food photographs are remotely hosted. See [IMAGE-CREDITS.md](IMAGE-CREDITS.md); verify provider licensing and attribution requirements before commercial use.
- Do not enter sensitive personal information into the demo checkout.

## Structure
```text
assets/js/{site,menu-data,menu,cart}.js
index.html
menu.html
story.html
contact.html
order.html
styles.css
```

No license has been selected. All rights reserved by the project owner unless a license is added.
