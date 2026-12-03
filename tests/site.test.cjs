const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const pages = ["index.html", "menu.html", "story.html", "order.html"];
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("all public pages load the shared stylesheet and script", () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /href="styles\.css"/, page + " must load styles.css");
    assert.match(html, /src="script\.js"/, page + " must load script.js");
  }
});

test("navigation destinations exist as separate pages", () => {
  for (const page of pages) {
    const html = read(page);
    assert.match(html, /href="menu\.html"/);
    assert.match(html, /href="story\.html/);
    assert.match(html, /href="order\.html/);
  }
});

test("food images include alternative text and lazy loading", () => {
  const html = pages.map(read).join("\n");
  const images = html.match(/<img\b[^>]*>/g) || [];
  assert.ok(images.length >= 4, "expected food photography across the site");
  for (const image of images) {
    assert.match(image, /\balt="/, "every image needs alt text");
    assert.match(image, /\bloading="lazy"/, "content images should load lazily");
  }
});

test("order page clearly identifies the form as a non-sending demo", () => {
  assert.match(read("order.html"), /id="orderForm"/);
  assert.match(read("script.js"), /your request has not been sent to a restaurant/i);
});

test("the old inline stylesheet and script have been extracted", () => {
  for (const page of pages) {
    const html = read(page);
    assert.doesNotMatch(html, /<style[\s>]/i);
    assert.doesNotMatch(html, /<script>\s*[\s\S]*?<\/script>/i);
  }
});
