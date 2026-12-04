(() => {
  const items=window.NK_MENU||[],grid=document.getElementById("menu-grid"),search=document.getElementById("menu-search"),filters=document.getElementById("menu-filters");
  if(!grid||!search||!filters)return;
  const allowed=["all","party-rice","soups-swallow","small-chops","drinks"];
  const params=new URLSearchParams(location.search);
  let category=allowed.includes(params.get("category"))?params.get("category"):"all";
  search.value=params.get("search")||"";
  const money=n=>new Intl.NumberFormat("en-NG",{style:"currency",currency:"NGN",maximumFractionDigits:0}).format(n);
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const read=()=>{try{return JSON.parse(localStorage.getItem("nk-demo-cart")||"{}")||{};}catch{return {};}};
  const save=cart=>{try{localStorage.setItem("nk-demo-cart",JSON.stringify(cart));}catch{}};
  function syncUrl(){const next=new URLSearchParams();if(category!=="all")next.set("category",category);if(search.value.trim())next.set("search",search.value.trim());history.replaceState(null,"",location.pathname+(next.size?"?"+next.toString():""));}
  function render(){
    const term=search.value.trim().toLowerCase();
    const visible=items.filter(item=>(category==="all"||item.category===category)&&[item.name,item.description,item.tag,item.beverageTag||""].join(" ").toLowerCase().includes(term));
    filters.querySelectorAll("[data-filter]").forEach(btn=>{const active=btn.dataset.filter===category;btn.classList.toggle("active",active);btn.setAttribute("aria-pressed",String(active));});
    grid.innerHTML=visible.length?visible.map(item=>{
      const isSoup=item.category==="soups-swallow"&&(item.id==="egusi-swallow"||item.id==="ogbono");
      const selector=isSoup?'<label class="variant-select">Choose swallow<select data-variant="'+esc(item.id)+'"><option value="Pounded Yam">Pounded Yam</option><option value="Eba">Eba</option><option value="Fufu">Fufu</option><option value="Semo">Semo</option></select></label>':"";
      const meta=item.category==="drinks"?'<span class="beverage-tag">'+esc(item.beverageTag||"Served chilled · Non-alcoholic")+'</span>':'<span class="spice spice-'+esc(item.spice.toLowerCase())+'">● '+esc(item.spice)+' spice</span>';
      return '<article class="menu-card"><div class="menu-card-image"><img src="'+esc(item.image)+'" alt="'+esc(item.alt)+'" loading="lazy"></div><div class="menu-card-body"><span class="menu-tag">'+esc(item.tag)+'</span><h3>'+esc(item.name)+'</h3><p>'+esc(item.description)+'</p><div class="dish-meta">'+meta+'<strong>'+money(item.price)+'</strong></div>'+selector+'<button class="add-button" type="button" data-add="'+esc(item.id)+'">Add to Basket <span aria-hidden="true">＋</span></button></div></article>';
    }).join(""):'<div class="empty-state menu-empty"><h3>No dishes found just yet.</h3><p>Try another search or reset the menu to see every dish.</p><button class="button button-primary" type="button" data-reset-menu>Reset filters ↺</button></div>';
    syncUrl();
  }
  filters.addEventListener("click",e=>{const btn=e.target.closest("[data-filter]");if(!btn)return;category=btn.dataset.filter;render();});
  search.addEventListener("input",render);
  grid.addEventListener("click",e=>{
    const reset=e.target.closest("[data-reset-menu]");if(reset){category="all";search.value="";render();return;}
    const btn=e.target.closest("[data-add]");if(!btn)return;
    const item=items.find(x=>x.id===btn.dataset.add);if(!item)return;
    const selector=grid.querySelector('[data-variant="'+item.id+'"]');
    const variant=selector?selector.value:"";
    const key=item.id+(variant?"::"+variant:"");
    const cart=read();const old=Number(cart[key]?.qty??cart[key]??0);
    cart[key]={qty:Math.min(20,old+1),variant};save(cart);
    btn.classList.add("is-added");btn.innerHTML='Added <span aria-hidden="true">✓</span>';btn.setAttribute("aria-label",item.name+" added to basket");
    document.dispatchEvent(new CustomEvent("nk:cart-added"));
    window.setTimeout(()=>{if(btn.isConnected){btn.classList.remove("is-added");btn.innerHTML='Add to Basket <span aria-hidden="true">＋</span>';btn.setAttribute("aria-label","Add "+item.name+" to basket");}},1300);
  });
  render();
})();