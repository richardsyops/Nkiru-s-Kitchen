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
    assert.ok(item.name && item.description && item.alt && item.tag);
    assert.ok(Number.isInteger(item.price) && item.price > 0);
    assert.ok(categories.has(item.category));
    if (item.category === "drinks") { assert.match(item.beverageTag, /Served chilled.*Non-alcoholic/); assert.equal(Object.hasOwn(item, "spice"), false); }
    else assert.ok(["Mild", "Medium", "Hot"].includes(item.spice));
    assert.equal(new URL(item.image).protocol, "https:");
  }
});

test("menu supports URL filters, search reset and soup variant persistence", () => {
  const script=read("assets/js/menu.js");
  assert.match(script,/URLSearchParams/);
  assert.match(script,/category/);
  assert.match(script,/search/);
  assert.match(script,/data-reset-menu/);
  assert.match(script,/variant/);
  assert.match(script,/nk:cart-added/);
  const data=menu.filter(item=>["egusi-swallow","ogbono"].includes(item.id));
  assert.equal(data.length,2);
});

test("shared basket supports variant keys, quick-add favourites and checkout empty state", () => {
  const site=read("assets/js/site.js");
  assert.match(site,/data-quick-add="party-jollof"/);
  assert.match(site,/data-quick-add="zobo"/);
  assert.match(site,/Explore the menu/);
  assert.match(site,/data-qty/);
  assert.match(site,/data-remove/);
  assert.match(site,/nk-demo-kitchen-note/);
  assert.match(site,/::/);
});

test("checkout includes delivery fee, selected variants and interactive demo tracking", () => {
  const script=read("assets/js/cart.js"),html=read("order.html");
  assert.match(script,/FEE=1500/);
  assert.match(script,/deliveryFee/);
  assert.match(script,/variant/);
  assert.match(script,/renderTracker/);
  assert.match(html,/id="checkout-breakdown"/);
  assert.match(html,/id="confirmation-items"/);
  assert.match(html,/data-fulfilment="delivery"/);
  assert.match(html,/data-fulfilment="pickup"/);
});

test("home favourites link to their menu categories and contact includes topic pills", () => {
  const home=read("index.html"),contact=read("contact.html");
  assert.match(home,/menu\.html\?category=party-rice/);
  assert.match(home,/menu\.html\?category=soups-swallow/);
  for(const topic of ["Event Catering","Allergens &amp; Spice","General Hello"])assert.ok(contact.includes(topic));
  assert.match(contact,/Bodija, Ibadan/);
  assert.match(contact,/10:00 am/);
});

test("all primary pages expose Order navigation and remain clearly labelled demos", () => {
  for(const page of ["index.html","menu.html","story.html","contact.html","order.html"]){
    const html=read(page);
    assert.match(html,/href="order\.html"/,page);
    assert.match(html,/Portfolio demo only|demo only/i,page);
  }
  assert.match(read("README.md"),/No order is sent and no payment is processed/i);
});


const { isValidDemoOrder } = require("../assets/js/cart-core.js");

test("demo order restore accepts only totals and variants that match the current menu", () => {
  const order = {
    id: "NK-1234567",
    customer: "Ada",
    fulfilment: "delivery",
    address: "12 Sample Street, Ibadan",
    items: [{ name: "Egusi & Swallow", variant: "Eba", qty: 2, price: 6200 }],
    subtotal: 12400,
    deliveryFee: 1500,
    note: "Easy on the pepper",
    stage: 1
  };
  assert.equal(isValidDemoOrder(order, menu), true);
  assert.equal(isValidDemoOrder({ ...order, subtotal: 1 }, menu), false);
  assert.equal(isValidDemoOrder({ ...order, items: [{ ...order.items[0], variant: "<img src=x>" }] }, menu), false);
  assert.equal(isValidDemoOrder({ ...order, items: [{ ...order.items[0], qty: 999 }] }, menu), false);
  assert.equal(isValidDemoOrder({ ...order, stage: 99 }, menu), false);
});

test("demo order restore rejects malformed objects and unknown menu items", () => {
  assert.equal(isValidDemoOrder(null, menu), false);
  assert.equal(isValidDemoOrder({ id: "NK-1234567", items: [] }, menu), false);
  const order = {
    id: "NK-1234567",
    customer: "Ada",
    fulfilment: "pickup",
    address: "Pickup at the kitchen",
    items: [{ name: "Unknown dish", variant: "", qty: 1, price: 1000 }],
    subtotal: 1000,
    deliveryFee: 0,
    note: "",
    stage: 0
  };
  assert.equal(isValidDemoOrder(order, menu), false);
});
