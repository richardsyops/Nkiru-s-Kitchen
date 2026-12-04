(() => {
  "use strict";
  const fallback = [
    {id:"party-jollof",name:"Smoky Party Jollof",price:6500},
    {id:"jollof-goat",name:"Jollof & Peppered Goat",price:7800},
    {id:"fried-rice",name:"Naija Fried Rice",price:6000},
    {id:"egusi-swallow",name:"Egusi & Swallow",price:6200},
    {id:"efo-riro",name:"Efo Riro & Pounded Yam",price:6500},
    {id:"ogbono",name:"Ogbono Soup",price:5800},
    {id:"small-chops",name:"Small Chops Platter",price:4500},
    {id:"suya-skewers",name:"Suya Skewers",price:5200},
    {id:"zobo",name:"Chilled Zobo",price:1500},
    {id:"chapman",name:"Classic Chapman",price:2200}
  ];
  const items = window.NK_MENU || fallback;
  const KEY = "nk-demo-cart";
  const money = n => new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
  const esc = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const read = () => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
      const clean = {};
      items.forEach(item => { const q=Number(raw[item.id]); if(Number.isInteger(q)&&q>0) clean[item.id]=Math.min(20,q); });
      return clean;
    } catch { return {}; }
  };
  const write = cart => { try { localStorage.setItem(KEY,JSON.stringify(cart)); } catch {} };
  const noteKey = "nk-demo-kitchen-note";
  const getNote = () => { try { return localStorage.getItem(noteKey) || ""; } catch { return ""; } };
  const setNote = value => { try { localStorage.setItem(noteKey,value); } catch {} };
  let cart = read();
  const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".site-nav");
  if(toggle&&nav){
    toggle.addEventListener("click",()=>{const open=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(open));nav.classList.toggle("is-open",open);});
    const close=()=>{toggle.setAttribute("aria-expanded","false");nav.classList.remove("is-open");};
    nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",close));
    document.addEventListener("keydown",event=>{if(event.key==="Escape")close();});
  }
  document.querySelectorAll("[data-year]").forEach(el=>el.textContent=String(new Date().getFullYear()));

  const drawer=document.createElement("div");
  drawer.className="cart-overlay";
  drawer.innerHTML=`
    <button class="cart-backdrop" type="button" data-cart-close aria-label="Close basket"></button>
    <aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-hidden="true">
      <div class="drawer-head"><div><p class="eyebrow">YOUR PICKS</p><h2 id="drawer-title">Your basket <span data-drawer-count>0</span></h2></div><button class="drawer-close" type="button" data-cart-close aria-label="Close basket">×</button></div>
      <div class="drawer-items" data-drawer-items></div>
      <label class="drawer-note">Kitchen notes / spice preference<textarea data-kitchen-note rows="3" maxlength="240" placeholder="e.g. Easy on the pepper, please."></textarea></label>
      <div class="drawer-total"><span>Subtotal</span><strong data-drawer-total>₦0</strong></div>
      <a class="button button-primary button-wide" href="order.html">Continue to checkout ↗</a>
      <p class="drawer-disclaimer">Demo only. Nothing is sent to a restaurant.</p>
    </aside>`;
  document.body.appendChild(drawer);
  const drawerPanel=drawer.querySelector(".cart-drawer"),drawerItems=drawer.querySelector("[data-drawer-items]"),drawerCount=drawer.querySelector("[data-drawer-count]"),drawerTotal=drawer.querySelector("[data-drawer-total]"),note=drawer.querySelector("[data-kitchen-note]");
  note.value=getNote();
  let returnFocus=null;
  function render(){
    cart=read(); const chosen=items.filter(item=>cart[item.id]>0),count=chosen.reduce((sum,item)=>sum+cart[item.id],0),total=chosen.reduce((sum,item)=>sum+cart[item.id]*item.price,0);
    drawerCount.textContent=count;drawerTotal.textContent=money(total);
    drawerItems.innerHTML=chosen.length?chosen.map(item=>`<article class="drawer-line"><div><strong>${esc(item.name)}</strong><small>${money(item.price)} each</small><button class="remove-item" type="button" data-remove="${esc(item.id)}">Remove</button></div><div class="quantity-control"><button type="button" data-qty="${esc(item.id)}" data-delta="-1" aria-label="Decrease ${esc(item.name)}">−</button><strong>${cart[item.id]}</strong><button type="button" data-qty="${esc(item.id)}" data-delta="1" aria-label="Increase ${esc(item.name)}">+</button></div></article>`).join(""):'<p class="empty-state">Your basket is empty. Find a favourite on the menu.</p>';
    document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=count);
  }
  function openDrawer(){returnFocus=document.activeElement;drawer.classList.add("is-open");drawerPanel.setAttribute("aria-hidden","false");document.body.classList.add("drawer-open");drawer.querySelector(".drawer-close").focus();}
  function closeDrawer(){drawer.classList.remove("is-open");drawerPanel.setAttribute("aria-hidden","true");document.body.classList.remove("drawer-open");if(returnFocus&&typeof returnFocus.focus==="function")returnFocus.focus();}
  document.addEventListener("click",event=>{
    if(event.target.closest("[data-cart-open]")){event.preventDefault();openDrawer();}
    if(event.target.closest("[data-cart-close]"))closeDrawer();
    const qty=event.target.closest("[data-qty]"),remove=event.target.closest("[data-remove]");
    if(qty){const id=qty.dataset.qty;if(!items.some(item=>item.id===id))return;cart=read();cart[id]=Math.max(0,Math.min(20,(cart[id]||0)+Number(qty.dataset.delta)));if(!cart[id])delete cart[id];write(cart);render();document.dispatchEvent(new CustomEvent("nk:cart-updated"));}
    if(remove){cart=read();delete cart[remove.dataset.remove];write(cart);render();document.dispatchEvent(new CustomEvent("nk:cart-updated"));}
  });
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&drawer.classList.contains("is-open"))closeDrawer();});
  note.addEventListener("input",()=>setNote(note.value));
  window.addEventListener("storage",event=>{if(event.key===KEY)render();});
  document.addEventListener("nk:cart-updated",render);
  document.addEventListener("nk:cart-added",render);
  render();

  const contact=document.getElementById("contact-form");
  if(contact){
    contact.addEventListener("submit",event=>{
      event.preventDefault();
      if(!contact.reportValidity())return;
      const name=contact.elements.name.value.trim();
      contact.reset();
      const status=document.getElementById("contact-status");
      if(status)status.textContent=`Thanks, ${name}! Your demo message is ready. No message was sent because this concept has no connected inbox.`;
    });
  }
})();
