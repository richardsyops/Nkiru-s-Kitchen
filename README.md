# Nkiru's Kitchen — Multi-page Restaurant Website Concept

A responsive, multi-page restaurant website concept inspired by Nigerian food culture and an Adire-influenced visual identity. Built with HTML, CSS and vanilla JavaScript.

> **Portfolio concept only:** Nkiru's Kitchen is not an operating restaurant. Menu items, prices and brand story are illustrative. The enquiry form is a front-end demonstration and does not send or store messages.

## Pages

- `index.html` — home page, featured dishes and brand introduction
- `menu.html` — searchable, category-filtered menu loaded from JSON
- `story.html` — concept story and food philosophy
- `gallery.html` — food photography gallery
- `contact.html` — enquiry form demonstration and project disclaimer

## Project structure

```
.
├── index.html
├── menu.html
├── story.html
├── gallery.html
├── contact.html
├── css/
│   └── styles.css
├── js/
│   ├── main.js
│   ├── menu.js
│   └── contact.js
└── data/
    └── menu.json
```

## Features

- Shared responsive navigation across all pages.
- Food photography used in hero, featured dishes, story and gallery sections.
- Searchable menu with category filters.
- Menu content separated into `data/menu.json`.
- Shared styling in one stylesheet and page behavior separated into JavaScript files.
- Mobile navigation, keyboard focus styles and reduced-motion support.
- No framework, package installation or build step.

## Run locally

From the project root:

```bash
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

A local server is recommended because the menu page fetches `data/menu.json`.

## Images and attribution

Food photographs are loaded from Unsplash image URLs. An internet connection is required to display them. Images are illustrative and may not show the exact Nigerian dishes named in the menu.

## Limitations

- The enquiry form does not submit data to a backend.
- There is no checkout, payment integration, delivery tracking or order management.
- Contact details and a real restaurant address have intentionally not been invented.
- Menu descriptions and prices are sample content and must be verified before any real business use.

## License

No license has been specified in this repository. Ask the repository owner before reusing or redistributing the code.
