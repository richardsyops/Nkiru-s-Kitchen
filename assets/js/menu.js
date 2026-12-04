(() => {
  const items=window.NK_MENU||[],grid=document.getElementById("menu-grid"),search=document.getElementById("menu-search"),filters=document.getElementById("menu-filters");
  if(!grid||!search||!filters)return;
  let category="all";
  const money=n=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const read=()=>{try{const v=JSON.parse(localStorage.getItem("nk-demo-cart")||"{}");return v&&typeof v==="object"&&!Array.isArray(v)?v:{};}catch{return {};}};
  const save=cart=>{try{localStorage.setItem("nk-demo-cart",JSON.stringify(cart));}catch{}};
  function render(){
    const term=search.value.trim().toLowerCase();
    const visible=items.filter(item=>(category==="all"||item.category===category)&&`${item.name} ${item.description} ${item.tag}`.toLowerCase().includes(term));
    grid.innerHTML=visible.length?visible.map(item=>`<article class="menu-card">
      <div class="menu-card-image"><img src="${esc(item.image)}" alt="${esc(item.alt)}" loading="lazy"></div>
      <div class="menu-card-body"><span class="menu-tag">${esc(item.tag)}</span><h3>${esc(item.name)}</h3><p>${esc(item.description)}</p>
      <div class="dish-meta"><span class="spice spice-${esc(item.spice.toLowerCase())}">● ${esc(item.spice)} spice</span><strong>${money(item.price)}</strong></div>
      <button class="add-button" type="button" data-add="${esc(item.id)}">Add to Basket <span aria-hidden="true">＋</span></button></div></article>`).join(""):'<p class="empty-state">Nothing matches that search. Try a different dish or category.</p>';
  }
  filters.addEventListener("click",event=>{const button=event.target.closest("[data-filter]");if(!button)return;category=button.dataset.filter;filters.querySelectorAll("[data-filter]").forEach(btn=>{const active=btn===button;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));});render();});
  search.addEventListener("input",render);
  grid.addEventListener("click",event=>{
    const button=event.target.closest("[data-add]");if(!button)return;
    const item=items.find(entry=>entry.id===button.dataset.add);if(!item)return;
    const cart=read();cart[item.id]=Math.min(20,(Number(cart[item.id])||0)+1);save(cart);
    button.classList.add("is-added");button.innerHTML='Added <span aria-hidden="true">✓</span>';button.setAttribute("aria-label",item.name+" added to basket");
    document.dispatchEvent(new CustomEvent("nk:cart-added"));
    window.setTimeout(()=>{if(button.isConnected){button.classList.remove("is-added");button.innerHTML='Add to Basket <span aria-hidden="true">＋</span>';button.setAttribute("aria-label","Add "+item.name+" to basket");}},1300);
  });
  render();
})();
