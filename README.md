# Nkiru's Kitchen — Nigerian Restaurant Website Concept

A responsive multi-page restaurant website concept inspired by Nigerian food culture, built with plain HTML, CSS and vanilla JavaScript.

> **Portfolio demo only.** Nkiru's Kitchen is fictional in this project. Menu entries, prices and business details are sample content. The current version removes invented contact details and makes the demo status explicit.

## Pages
- `index.html` — landing page and food imagery.
- `menu.html` — searchable, category-filtered menu.
- `story.html` — design concept and brand direction.
- `contact.html` — verified-details placeholder; no fake phone/address.
- `order.html` — editable local basket and copyable summary.

## Features
- Shared responsive navigation and mobile menu.
- Search and category filters.
- Basket quantity controls, totals and localStorage persistence.
- Copyable order summary; no order is sent and no payment is processed.
- Keyboard focus indicators and reduced-motion support.

## Run locally
```bash
python3 -m http.server 8000
```
Open `http://localhost:8000`.

## Limitations
- No backend, database, payments, delivery integration or real order submission.
- Basket data remains in the current browser.
- Prices and menu entries are illustrative.
- Food photos are remote Unsplash assets; verify current license and attribution requirements before commercial use.
- Replace sample content and add locally optimized licensed images before production.

## Structure
```text
styles.css
assets/js/{site,menu-data,menu,cart}.js
index.html
menu.html
story.html
contact.html
order.html
```

## Automated checks
Run the included integrity checks and tests with Node.js 20 or newer:

```bash
npm run verify
```

The checks cover local page references, navigation markup, menu data, image metadata, safe basket quantities and key demo safeguards. They do not replace real-browser testing.

## Remaining validation
- Real-browser tests for filters, basket persistence and quantity limits.
- Accessibility and low-bandwidth Android QA.
- Backend ordering only after verified owner details and requirements exist.

No license has been selected. All rights reserved by the project owner unless a license is added.
