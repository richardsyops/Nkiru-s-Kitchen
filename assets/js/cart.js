(() => {
const items=window.NK_MENU||[],root=document.getElementById("checkout-items"),totalEl=document.getElementById("checkout-total");
if(!root||!totalEl)return;
const KEY="nk-demo-cart",NOTE="nk-demo-kitchen-note",FEE=1500;
const money=n=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const read=()=>{try{const raw=JSON.parse(localStorage.getItem(KEY)||"{}");return raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{};}catch{return {};}};
const write=cart=>{try{localStorage.setItem(KEY,JSON.stringify(cart));}catch{}};
const normalize=()=>{const raw=read(),out={};items.forEach(item=>Object.entries(raw).forEach(([key,value])=>{if(key===item.id||key.startsWith(item.id+"::")){const qty=Number(value?.qty??value);if(Number.isInteger(qty)&&qty>0)out[key]={qty:Math.min(20,qty),variant:value?.variant||(key.includes("::")?key.split("::").slice(1).join("::"):"")};}}));return out;};
const note=()=>{try{return localStorage.getItem(NOTE)||"";}catch{return "";}};
let cart=normalize(),fulfilment="delivery";
const rows=()=>items.flatMap(item=>Object.entries(cart).filter(([key])=>key===item.id||key.startsWith(item.id+"::")).map(([key,value])=>({item,key,qty:value.qty,variant:value.variant})));
const subtotal=()=>rows().reduce((sum,r)=>sum+r.qty*r.item.price,0);
function render(){
 cart=normalize();write(cart);const chosen=rows(),sub=subtotal(),fee=fulfilment==="delivery"&&chosen.length?FEE:0;
 totalEl.textContent=money(sub+fee);
 root.innerHTML=chosen.length?chosen.map(r=>'<article class="checkout-row"><div class="checkout-product"><span class="menu-tag">'+esc(r.item.tag)+'</span><h3>'+esc(r.item.name)+'</h3>'+(r.variant?'<p>Choice: '+esc(r.variant)+'</p>':'')+'<p>'+money(r.item.price)+' each</p></div><div class="quantity-control"><button type="button" data-change="'+esc(r.key)+'" data-delta="-1" aria-label="Decrease '+esc(r.item.name)+'">−</button><strong>'+r.qty+'</strong><button type="button" data-change="'+esc(r.key)+'" data-delta="1" aria-label="Increase '+esc(r.item.name)+'">+</button></div><strong class="line-total">'+money(r.item.price*r.qty)+'</strong><button type="button" class="remove-item" data-remove="'+esc(r.key)+'">Remove</button></article>').join(""):'<div class="empty-basket"><h2>Your basket is empty.</h2><p>Head back to the menu and add something you like.</p><a class="button button-primary" href="menu.html">Browse menu</a></div>';
 document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=String(chosen.reduce((s,r)=>s+r.qty,0)));
 const noteField=document.getElementById("checkout-note");if(noteField&&document.activeElement!==noteField)noteField.value=note();
 const summaryNote=document.getElementById("checkout-kitchen-note");if(summaryNote)summaryNote.textContent=note()?"Kitchen note: "+note():"";
 const checkout=document.getElementById("checkout-form");if(checkout)checkout.hidden=!chosen.length;
 const summary=document.getElementById("checkout-breakdown");if(summary)summary.innerHTML='<span>Subtotal</span><strong>'+money(sub)+'</strong><span>Delivery fee '+(fulfilment==="pickup"?"(pickup)":"")+'</span><strong>'+money(fee)+'</strong>';
 const area=document.getElementById("checkout-area");if(area)area.classList.toggle("has-items",!!chosen.length);
}
root.addEventListener("click",e=>{const b=e.target.closest("[data-change],[data-remove]");if(!b)return;cart=normalize();if(b.dataset.change){const key=b.dataset.change;if(!cart[key])return;cart[key].qty=Math.max(0,Math.min(20,cart[key].qty+Number(b.dataset.delta)));if(!cart[key].qty)delete cart[key];}if(b.dataset.remove)delete cart[b.dataset.remove];write(cart);render();document.dispatchEvent(new CustomEvent("nk:cart-updated"));});
const noteField=document.getElementById("checkout-note");if(noteField){noteField.value=note();noteField.addEventListener("input",()=>{try{localStorage.setItem(NOTE,noteField.value.slice(0,240));}catch{};const target=document.getElementById("checkout-kitchen-note");if(target)target.textContent=noteField.value?"Kitchen note: "+noteField.value:"";});}
const modeButtons=document.querySelectorAll("[data-fulfilment]"),addressGroup=document.getElementById("address-group"),address=document.getElementById("delivery-address");
modeButtons.forEach(btn=>btn.addEventListener("click",()=>{fulfilment=btn.dataset.fulfilment;modeButtons.forEach(b=>{const active=b===btn;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active));});const delivery=fulfilment==="delivery";addressGroup.hidden=!delivery;address.required=delivery;render();}));
const form=document.getElementById("checkout-form");
if(form)form.addEventListener("submit",e=>{e.preventDefault();cart=normalize();if(!rows().length){setStatus("Your basket is empty. Add a dish before checkout.");return;}if(!form.reportValidity())return;
const customer=form.elements.customer.value.trim(),order={id:"NK-"+Date.now().toString().slice(-7),customer,fulfilment,address:fulfilment==="delivery"?address.value.trim():"Pickup at the kitchen",items:rows().map(r=>({name:r.item.name,variant:r.variant,qty:r.qty,price:r.item.price})),subtotal:subtotal(),deliveryFee:fulfilment==="delivery"?FEE:0,note:note(),stage:0};
try{localStorage.setItem("nk-demo-last-order",JSON.stringify(order));localStorage.removeItem(KEY);localStorage.removeItem(NOTE);}catch{}cart={};render();showConfirmation(order);});
function setStatus(message){const el=document.getElementById("checkout-status");if(el)el.textContent=message;}
const steps=["Order received","Kitchen is preparing","Packed and ready","Completed"];
function showConfirmation(order){const section=document.getElementById("confirmation");if(!section)return;document.getElementById("checkout-area").hidden=true;section.hidden=false;document.getElementById("order-number").textContent=order.id;document.getElementById("confirmation-copy").textContent="Thanks, "+order.customer+". This is a simulated "+order.fulfilment+" order. No restaurant received it.";document.getElementById("confirmation-total").textContent=money(order.subtotal+order.deliveryFee);const details=document.getElementById("confirmation-items");if(details)details.innerHTML=order.items.map(i=>"<p>"+esc(i.qty)+" × "+esc(i.name)+(i.variant?" · "+esc(i.variant):"")+"</p>").join("")+(order.note?"<p>Kitchen note: "+esc(order.note)+"</p>":"");renderTracker(Number(order.stage)||0);section.scrollIntoView({behavior:"smooth",block:"start"});}
function renderTracker(stage){const tracker=document.getElementById("order-tracker");tracker.innerHTML=steps.map((step,i)=>'<li class="'+(i<stage?"complete":i===stage?"current":"")+'"><span>'+(i<stage?"✓":i+1)+'</span><div><strong>'+step+'</strong><small>'+(i===stage?"Current demo status":i<stage?"Completed":"Waiting")+'</small></div></li>').join("");const advance=document.getElementById("advance-status");advance.disabled=stage>=steps.length-1;advance.textContent=stage>=steps.length-1?"Demo complete":"Advance demo status →";advance.onclick=()=>{stage=Math.min(steps.length-1,stage+1);try{const saved=JSON.parse(localStorage.getItem("nk-demo-last-order")||"{}");saved.stage=stage;localStorage.setItem("nk-demo-last-order",JSON.stringify(saved));}catch{}renderTracker(stage);};}
function restore(){try{if(Object.keys(normalize()).length)return;const order=JSON.parse(localStorage.getItem("nk-demo-last-order")||"null");if(order?.id)showConfirmation(order);}catch{}}
render();restore();
})();