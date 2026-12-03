(() => {
const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".site-nav");
if(toggle&&nav){toggle.addEventListener("click",()=>{const open=toggle.getAttribute("aria-expanded")!=="true";toggle.setAttribute("aria-expanded",String(open));nav.classList.toggle("is-open",open);});const close=()=>{toggle.setAttribute("aria-expanded","false");nav.classList.remove("is-open");};nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",close));document.addEventListener("keydown",event=>{if(event.key==="Escape")close();});}
document.querySelectorAll("[data-year]").forEach(el=>el.textContent=String(new Date().getFullYear()));
function cart(){try{const value=JSON.parse(localStorage.getItem("nk-demo-cart")||"{}");return value&&typeof value==="object"&&!Array.isArray(value)?value:{};}catch{return {};}}
const count=Object.values(cart()).reduce((sum,qty)=>sum+(Number(qty)||0),0);
document.querySelectorAll("[data-cart-count]").forEach(el=>el.textContent=String(count));
})();