(() => {
"use strict";
const fallback=[{id:"party-jollof",name:"Smoky Party Jollof",price:6500},{id:"jollof-goat",name:"Jollof & Peppered Goat",price:7800},{id:"fried-rice",name:"Naija Fried Rice",price:6000},{id:"egusi-swallow",name:"Egusi & Swallow",price:6200},{id:"efo-riro",name:"Efo Riro & Pounded Yam",price:6500},{id:"ogbono",name:"Ogbono Soup",price:5800},{id:"small-chops",name:"Small Chops Platter",price:4500},{id:"suya-skewers",name:"Suya Skewers",price:5200},{id:"zobo",name:"Chilled Zobo",price:1500},{id:"chapman",name:"Classic Chapman",price:2200}];
const items=window.NK_MENU||fallback,KEY="nk-demo-cart",NOTE="nk-demo-kitchen-note";
const money=n=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const read=()=>{try{const raw=JSON.parse(localStorage.getItem(KEY)||"{}");return raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{};}catch{return {};}};
const write=cart=>{try{localStorage.setItem(KEY,JSON.stringify(cart));}catch{}};
const normalize=()=>{const raw=read(),out={};items.forEach(item=>{Object.entries(raw).forEach(([key,value])=>{if(key===item.id||key.startsWith(item.id+"::")){const qty=Number(value?.qty??value);if(Number.isInteger(qty)&&qty>0){const variant=value?.variant||(key.includes("::")?key.split("::").slice(1).join("::"):"");out[key]={qty:Math.min(20,qty),variant};}}});});return out;};
const getNote=()=>{try{return localStorage.getItem(NOTE)||"";}catch{return "";}};
const setNote=v=>{try{localStorage.setItem(NOTE,v.slice(0,240));}catch{}};
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".site-nav");
if(toggle&&nav){toggle.addEventListener("click",()=>{const open=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(open));nav.classList.toggle("is-open",open);});const close=()=>{toggle.setAttribute("aria-expanded","false");nav.classList.remove("is-open");};nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));}
document.querySelectorAll("[data-year]").forEach(el=>el.textContent=String(new Date().getFullYear()));
const drawer=document.createElement("div");drawer.className="cart-overlay";
drawer.innerHTML='<button class="cart-backdrop" type="button" data-cart-close aria-label="Close basket"></button><aside class="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title" aria-hidden="true"><div class="drawer-head"><div><p class="eyebrow">YOUR PICKS</p><h2 id="drawer-title">Your basket <span data-drawer-count>0</span></h2></div><button class="drawer-close" type="button" data-cart-close aria-label="Close basket">×</button></div><div class="drawer-items" data-drawer-items></div><label class="drawer-note">Kitchen notes / spice preference<textarea data-kitchen-note rows="3" maxlength="240" placeholder="e.g. Easy on the pepper, please."></textarea></label><div class="drawer-total"><span>Subtotal</span><strong data-drawer-total>₦0</strong></div><a class="button button-primary button-wide" data-checkout-link href="order.html">Continue to checkout ↗</a><p class="drawer-disclaimer">Demo only. Nothing is sent to a restaurant.</p></aside>';
document.body.appendChild(drawer);
const panel=drawer.querySelector(".cart-drawer"),lines=drawer.querySelector("[data-drawer-items]"),countEl=drawer.querySelector("[data-drawer-count]"),totalEl=drawer.querySelector("[data-drawer-total]"),note=drawer.querySelector("[data-kitchen-note]"),checkoutLink=drawer.querySelector("[data-checkout-link]");
note.value=getNote();let focusReturn=null;
function render(){
 const cart=normalize();write(cart);const rows=[];
 items.forEach(item=>Object.entries(cart).forEach(([key,entry])=>{if(key===item.id||key.startsWith(item.id+"::"))rows.push({item,key,qty:entry.qty,variant:entry.variant});}));
 const count=rows.reduce((s,r)=>s+r.qty,0),subtotal=rows.reduce((s,r)=>s+r.qty*r.item.price,0);
 countEl.textContent=count;totalEl.textContent=money(subtotal);
 document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=count);
 if(!rows.length){
  lines.innerHTML='<div class="drawer-empty"><p class="empty-state">Your basket is empty. Start with a house favourite.</p><div class="quick-add-grid"><button type="button" class="quick-add" data-quick-add="party-jollof"><span>SMOKY PARTY JOLLOF</span><strong>₦6,500</strong><b>Add ＋</b></button><button type="button" class="quick-add" data-quick-add="zobo"><span>CHILLED ZOBO</span><strong>₦1,500</strong><b>Add ＋</b></button></div></div>';
  checkoutLink.textContent="Explore the menu ↗";checkoutLink.href="menu.html";checkoutLink.setAttribute("aria-label","Explore the menu because your basket is empty");
 }else{
  lines.innerHTML=rows.map(r=>'<article class="drawer-line"><div><strong>'+esc(r.item.name)+'</strong>'+(r.variant?'<small>Choice: '+esc(r.variant)+'</small>':'')+'<small>'+money(r.item.price)+' each</small><button class="remove-item" type="button" data-remove="'+esc(r.key)+'">Remove</button></div><div class="quantity-control"><button type="button" data-qty="'+esc(r.key)+'" data-delta="-1" aria-label="Decrease '+esc(r.item.name)+'">−</button><strong>'+r.qty+'</strong><button type="button" data-qty="'+esc(r.key)+'" data-delta="1" aria-label="Increase '+esc(r.item.name)+'">+</button></div></article>').join("");
  checkoutLink.textContent="Continue to checkout ↗";checkoutLink.href="order.html";checkoutLink.removeAttribute("aria-label");
 }
}
function open(){focusReturn=document.activeElement;drawer.classList.add("is-open");panel.setAttribute("aria-hidden","false");document.body.classList.add("drawer-open");drawer.querySelector(".drawer-close").focus();}
function close(){drawer.classList.remove("is-open");panel.setAttribute("aria-hidden","true");document.body.classList.remove("drawer-open");if(focusReturn?.focus)focusReturn.focus();}
document.addEventListener("click",e=>{
 if(e.target.closest("[data-cart-open]")){e.preventDefault();render();open();}
 if(e.target.closest("[data-cart-close]"))close();
 const quick=e.target.closest("[data-quick-add]");if(quick){const item=items.find(x=>x.id===quick.dataset.quickAdd);if(!item)return;const cart=normalize(),key=item.id;cart[key]={qty:Math.min(20,(cart[key]?.qty||0)+1),variant:""};write(cart);render();document.dispatchEvent(new CustomEvent("nk:cart-updated"));}
 const qty=e.target.closest("[data-qty]"),remove=e.target.closest("[data-remove]");
 if(qty){const cart=normalize(),key=qty.dataset.qty;if(!cart[key])return;cart[key].qty=Math.max(0,Math.min(20,cart[key].qty+Number(qty.dataset.delta)));if(!cart[key].qty)delete cart[key];write(cart);render();document.dispatchEvent(new CustomEvent("nk:cart-updated"));}
 if(remove){const cart=normalize();delete cart[remove.dataset.remove];write(cart);render();document.dispatchEvent(new CustomEvent("nk:cart-updated"));}
});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&drawer.classList.contains("is-open"))close();});
note.addEventListener("input",()=>setNote(note.value));
window.addEventListener("storage",e=>{if(e.key===KEY)render();});
document.addEventListener("nk:cart-updated",render);document.addEventListener("nk:cart-added",render);render();
const contact=document.getElementById("contact-form");
if(contact){contact.addEventListener("submit",e=>{e.preventDefault();if(!contact.reportValidity())return;const name=contact.elements.name.value.trim(),topic=contact.elements.topic.value;contact.reset();document.querySelectorAll("[data-topic]").forEach(b=>{const active=b.dataset.topic==="General Hello";b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});const status=document.getElementById("contact-status");if(status)status.textContent="Thanks, "+name+"! Your "+topic+" demo message is ready. No message was sent because this concept has no connected inbox.";});}
document.querySelectorAll("[data-topic]").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll("[data-topic]").forEach(b=>{const active=b===btn;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});const field=document.getElementById("contact-topic");if(field)field.value=btn.dataset.topic;}));
})();