(() => {
  const items=window.NK_MENU||[],root=document.getElementById("checkout-items"),totalEl=document.getElementById("checkout-total");
  if(!root||!totalEl)return;
  const money=n=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const read=()=>{try{const v=JSON.parse(localStorage.getItem("nk-demo-cart")||"{}");if(!v||typeof v!=="object"||Array.isArray(v))return {};const clean={};items.forEach(item=>{const q=Number(v[item.id]);if(Number.isInteger(q)&&q>0)clean[item.id]=Math.min(20,q);});return clean;}catch{return {};}};
  const write=cart=>{try{localStorage.setItem("nk-demo-cart",JSON.stringify(cart));}catch{}};
  const note=()=>{try{return localStorage.getItem("nk-demo-kitchen-note")||"";}catch{return "";}};
  let cart=read();
  const chosen=()=>items.filter(item=>cart[item.id]>0),subtotal=()=>chosen().reduce((sum,item)=>sum+item.price*cart[item.id],0);
  function render(){
    const rows=chosen();totalEl.textContent=money(subtotal());
    root.innerHTML=rows.length?rows.map(item=>'<article class="checkout-row"><div class="checkout-product"><span class="menu-tag">'+esc(item.tag)+'</span><h3>'+esc(item.name)+'</h3><p>'+money(item.price)+' each</p></div><div class="quantity-control"><button type="button" data-change="'+esc(item.id)+'" data-delta="-1" aria-label="Decrease '+esc(item.name)+'">−</button><strong>'+cart[item.id]+'</strong><button type="button" data-change="'+esc(item.id)+'" data-delta="1" aria-label="Increase '+esc(item.name)+'">+</button></div><strong class="line-total">'+money(item.price*cart[item.id])+'</strong><button type="button" class="remove-item" data-remove="'+esc(item.id)+'">Remove</button></article>').join(""):'<div class="empty-basket"><h2>Your basket is empty.</h2><p>Head back to the menu and add something you like.</p><a class="button button-primary" href="menu.html">Browse menu</a></div>';
    document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=String(Object.values(cart).reduce((sum,q)=>sum+q,0)));
    const noteField=document.getElementById("checkout-note");if(noteField&&document.activeElement!==noteField)noteField.value=note();
    const summaryNote=document.getElementById("checkout-kitchen-note");if(summaryNote)summaryNote.textContent=note()?"Kitchen note: "+note():"";
    const checkout=document.getElementById("checkout-form");if(checkout)checkout.hidden=!rows.length;
  }
  root.addEventListener("click",event=>{
    const button=event.target.closest("[data-change],[data-remove]");if(!button)return;
    if(button.dataset.change){const id=button.dataset.change;if(!items.some(item=>item.id===id))return;cart[id]=Math.max(0,Math.min(20,(cart[id]||0)+Number(button.dataset.delta)));if(!cart[id])delete cart[id];}
    if(button.dataset.remove)delete cart[button.dataset.remove];
    write(cart);render();document.dispatchEvent(new CustomEvent("nk:cart-updated"));
  });
  const noteField=document.getElementById("checkout-note");
  if(noteField)noteField.addEventListener("input",()=>{try{localStorage.setItem("nk-demo-kitchen-note",noteField.value.slice(0,240));}catch{}});
  const modeButtons=document.querySelectorAll("[data-fulfilment]");
  const addressGroup=document.getElementById("address-group"),address=document.getElementById("delivery-address");
  let fulfilment="delivery";
  modeButtons.forEach(button=>button.addEventListener("click",()=>{fulfilment=button.dataset.fulfilment;modeButtons.forEach(btn=>{const active=btn===button;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));});const delivery=fulfilment==="delivery";addressGroup.hidden=!delivery;address.required=delivery;}));
  const form=document.getElementById("checkout-form");
  if(form)form.addEventListener("submit",event=>{
    event.preventDefault();cart=read();
    if(!chosen().length){formStatus("Your basket is empty. Add a dish before checkout.");return;}
    if(!form.reportValidity())return;
    const customer=form.elements.customer.value.trim(),phone=form.elements.phone.value.trim(),email=form.elements.email.value.trim();
    const order={id:"NK-"+Date.now().toString().slice(-7),customer,phone,email,fulfilment,address:fulfilment==="delivery"?address.value.trim():"Pickup at the kitchen",items:chosen().map(item=>({name:item.name,qty:cart[item.id],price:item.price})),subtotal:subtotal(),note:note(),createdAt:new Date().toISOString(),stage:0};
    try{localStorage.setItem("nk-demo-last-order",JSON.stringify(order));}catch{}
    try{localStorage.removeItem("nk-demo-cart");localStorage.removeItem("nk-demo-kitchen-note");}catch{}
    cart={};render();showConfirmation(order);
  });
  function formStatus(message){const status=document.getElementById("checkout-status");if(status)status.textContent=message;}
  const steps=["Order received","Kitchen is preparing","Packed and ready","Completed"];
  function showConfirmation(order){
    const section=document.getElementById("confirmation");if(!section)return;
    document.getElementById("checkout-area").hidden=true;section.hidden=false;
    document.getElementById("order-number").textContent=order.id;
    document.getElementById("confirmation-copy").textContent="Thanks, "+order.customer+". This is a simulated "+order.fulfilment+" order. No restaurant received it.";
    document.getElementById("confirmation-total").textContent=money(order.subtotal);
    renderTracker(Number(order.stage)||0);
    section.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function renderTracker(stage){
    const tracker=document.getElementById("order-tracker");
    tracker.innerHTML=steps.map((step,index)=>'<li class="'+(index<stage?"complete":index===stage?"current":"")+'"><span>'+(index<stage?"✓":index+1)+'</span><div><strong>'+step+'</strong><small>'+(index===stage?"Current demo status":index<stage?"Completed":"Waiting")+'</small></div></li>').join("");
    const advance=document.getElementById("advance-status");advance.disabled=stage>=steps.length-1;advance.textContent=stage>=steps.length-1?"Demo complete":"Advance demo status →";
    advance.onclick=()=>{stage=Math.min(steps.length-1,stage+1);try{const saved=JSON.parse(localStorage.getItem("nk-demo-last-order")||"{}");saved.stage=stage;localStorage.setItem("nk-demo-last-order",JSON.stringify(saved));}catch{}renderTracker(stage);};
  }
  function restoreConfirmation(){try{if(Object.values(read()).some(q=>q>0))return;const order=JSON.parse(localStorage.getItem("nk-demo-last-order")||"null");if(order&&order.id)showConfirmation(order);}catch{}}
  render();restoreConfirmation();
})();
