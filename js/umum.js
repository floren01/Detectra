/* Dipakai semua halaman: fungsi bantu, harga terendah, notifikasi, mode gelap, animasi muncul */
const $=s=>document.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const rp=n=>"Rp "+n.toLocaleString("id-ID");
const esc=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SVC_KEYS=Object.keys(SERVICES);
const minPrice=k=>Math.min(...Object.values(SERVICES[k].harga).map(a=>a[0]));
const badge=(t,c)=>t?`<span class="badge text-bg-${c}">${esc(t)}</span>`:"";
let lvl=new URLSearchParams(location.search).get("jenjang");if(!LEVELS.includes(lvl))lvl="SMP";

// Harga terendah di teks
$$("[data-min]").forEach(e=>{const k=e.dataset.min;e.textContent=rp(k==="all"?Math.min(...SVC_KEYS.map(minPrice)):minPrice(k))});


function toast(m,t="success"){const el=$("#toast");el.className=`toast align-items-center border-0 text-white text-bg-${t}`;$("#toastMsg").textContent=m;bootstrap.Toast.getOrCreateInstance(el,{delay:3500}).show()}


// Dark mode
function setTheme(t){document.documentElement.dataset.bsTheme=t;$("#themeBtn").innerHTML=`<i class="bi bi-${t=="dark"?"sun":"moon-stars"}"></i>`;try{localStorage.setItem("dtx_theme",t)}catch(e){}}
let savedTheme="light";try{savedTheme=localStorage.getItem("dtx_theme")||"light"}catch(e){}
setTheme(savedTheme);
$("#themeBtn").onclick=()=>setTheme(document.documentElement.dataset.bsTheme=="dark"?"light":"dark");


// Fade-in on scroll
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
addEventListener("DOMContentLoaded",()=>$$(".reveal").forEach(el=>io.observe(el)));
document.documentElement.style.scrollBehavior="smooth";
