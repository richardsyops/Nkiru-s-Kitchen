const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const menu = require("../assets/js/menu-data.js");
const read = file => fs.readFileSync(file, "utf8");

test("menu data has unique IDs, usable Naira prices, categories and image metadata", () => {
  assert.equal(menu.length, 10);
  assert.equal(new Set(menu.map(item => item.id)).size, menu.length);
  const categories = new Set(["party-rice", "soups-swallow", "small-chops", "drinks"]);
  for (const item of menu) {
    assert.match(item.id, /^[a-z0-9-]+$/);
    assert.ok(item.name && item.description && item.alt && item.tag && item.spice);
    assert.ok(Number.isInteger(item.price) && item.price > 0);
    assert.ok(categories.has(item.category));
    assert.ok(["Mild", "Medium", "Hot"].includes(item.spice));
    const image = new URL(item.image);
    assert.equal(image.protocol, "https:");
  }
});

test("menu and checkout scripts escape content and clamp quantities", () => {
  const menuScript = read("assets/js/menu.js");
  const cartScript = read("assets/js/cart.js");
  assert.match(menuScript, /const esc/);
  assert.match(menuScript, /Math\.min\(20/);
  assert.match(menuScript, /localStorage\.setItem/);
  assert.match(cartScript, /const esc/);
  assert.match(cartScript, /Math\.min\(20/);
  assert.match(cartScript, /localStorage\.setItem/);
  assert.match(cartScript, /No restaurant received it/i);
});

test("shared basket drawer persists across pages and supports item removal and notes", () => {
  const site = read("assets/js/site.js");
  assert.match(site, /data-cart-open/);
  assert.match(site, /data-qty/);
  assert.match(site, /data-remove/);
  assert.match(site, /nk-demo-kitchen-note/);
  assert.match(site, /event\.key==="Escape"/);
});

test("menu has all requested filters and add-to-basket feedback", () => {
  const html = read("menu.html");
  for (const label of ["All", "Party Rice", "Soups &amp; Swallow", "Small Chops", "Drinks"]) assert.ok(html.includes(label));
  assert.match(read("assets/js/menu.js"), /Added/);
  assert.match(read("assets/js/menu.js"), /spice/);
});

test("checkout and contact forms are simulated and validated", () => {
  const order = read("order.html"), contact = read("contact.html"), script = read("assets/js/cart.js");
  assert.match(order, /data-fulfilment="delivery"/);
  assert.match(order, /data-fulfilment="pickup"/);
  assert.match(order, /required/);
  assert.match(order, /order-tracker/);
  assert.match(script, /reportValidity/);
  assert.match(contact, /id="contact-form"/);
  assert.match(read("assets/js/site.js"), /reportValidity/);
});

test("all five pages clearly label the project as a demo", () => {
  for (const page of ["index.html", "menu.html", "story.html", "contact.html", "order.html"]) {
    assert.match(read(page), /Portfolio demo only|demo only/i, page);
  }
  const readme = read("README.md");
  assert.match(readme, /No order is sent and no payment is processed/i);
});
