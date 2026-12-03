const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const menu = require("../assets/js/menu-data.js");

const read = file => fs.readFileSync(file, "utf8");

test("menu data has unique IDs, usable prices and approved image-host metadata", () => {
  assert.equal(menu.length, 8);
  assert.equal(new Set(menu.map(item => item.id)).size, menu.length);
  for (const item of menu) {
    assert.match(item.id, /^[a-z0-9-]+$/);
    assert.ok(item.name && item.description && item.alt && item.tag);
    assert.ok(Number.isInteger(item.price) && item.price > 0);
    assert.ok(["mains", "soups", "small-chops", "drinks"].includes(item.category));
    const image = new URL(item.image);
    assert.equal(image.protocol, "https:");
    assert.equal(image.hostname, "images.unsplash.com");
  }
});

test("menu and basket scripts escape content and clamp quantities", () => {
  const menuScript = read("assets/js/menu.js");
  const cartScript = read("assets/js/cart.js");
  assert.match(menuScript, /const escapeHTML/);
  assert.match(menuScript, /Math\.min\(20/);
  assert.match(menuScript, /try\{localStorage\.setItem/);
  assert.match(cartScript, /const escapeHTML/);
  assert.match(cartScript, /Math\.min\(20/);
  assert.match(cartScript, /try\{localStorage\.setItem/);
  assert.match(cartScript, /this is not a live order/i);
});

test("mobile navigation closes with Escape", () => {
  const site = read("assets/js/site.js");
  assert.match(site, /event\.key==="Escape"/);
});

test("all menu pages clearly label the project as a demo", () => {
  for (const page of ["index.html", "menu.html", "story.html", "contact.html", "order.html"]) {
    const html = read(page);
    assert.match(html, /Portfolio demo only|demo only/i, page);
  }
  const readme = read("README.md");
  assert.match(readme, /No order is sent and no payment is processed/i);
});
