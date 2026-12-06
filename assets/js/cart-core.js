(function (root) {
  "use strict";

  const ALLOWED_SWALLOW_CHOICES = new Set(["Pounded Yam", "Eba", "Fufu", "Semo"]);
  const VARIANT_MENU_IDS = new Set(["egusi-swallow", "ogbono"]);

  function isValidDemoOrder(order, menuItems, deliveryFee = 1500) {
    if (!order || typeof order !== "object" || Array.isArray(order)) return false;
    if (!/^NK-\d{7}$/.test(String(order.id || ""))) return false;
    if (typeof order.customer !== "string" || order.customer.trim().length < 2 || order.customer.length > 80) return false;
    if (!["delivery", "pickup"].includes(order.fulfilment)) return false;
    if (!Array.isArray(order.items) || order.items.length < 1 || order.items.length > 20) return false;
    if (typeof order.note !== "string" || order.note.length > 240) return false;
    if (!Number.isInteger(order.stage) || order.stage < 0 || order.stage > 3) return false;

    const items = Array.isArray(menuItems) ? menuItems : [];
    let calculatedSubtotal = 0;

    for (const entry of order.items) {
      if (!entry || typeof entry !== "object") return false;
      const menuItem = items.find(item => item.name === entry.name);
      if (!menuItem || entry.price !== menuItem.price) return false;
      if (!Number.isInteger(entry.qty) || entry.qty < 1 || entry.qty > 20) return false;
      if (typeof entry.variant !== "string") return false;
      if (entry.variant && (!VARIANT_MENU_IDS.has(menuItem.id) || !ALLOWED_SWALLOW_CHOICES.has(entry.variant))) return false;
      calculatedSubtotal += entry.qty * menuItem.price;
    }

    if (!Number.isSafeInteger(order.subtotal) || order.subtotal !== calculatedSubtotal) return false;
    const expectedFee = order.fulfilment === "delivery" ? deliveryFee : 0;
    if (order.deliveryFee !== expectedFee) return false;

    if (order.fulfilment === "delivery") {
      if (typeof order.address !== "string" || order.address.trim().length < 8 || order.address.length > 240) return false;
    } else if (order.address !== "Pickup at the kitchen") {
      return false;
    }

    return true;
  }

  const api = { isValidDemoOrder };
  root.NKCartCore = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
