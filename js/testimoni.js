/* Testimoni: slider kartu dan slider foto (halaman Testimoni dan cuplikan di Beranda) */
// Testimoni: 1 transaksi = 1 slider (carousel) di dalam kartunya
function testiCards(items,pre){
 return items.map(({t,i,fotos})=>{const id=`tc-${pre}-${i}`,n=fotos.length;
  const slider=n?`<div class="testi-car position-relative"><div id="${id}" class="carousel slide" aria-label="Foto testimoni ${i+1}">${n>1?`<span class="testi-count"><span data-cnt>1</span>/${n}</span><div class="carousel-indicators">${fotos.map((_,k)=>`<button type="button" data-bs-target="#${id}" data-bs-slide-to="${k}" ${k?"":'class="active" aria-current="true"'} aria-label="Foto ${k+1}"></button>`).join("")}</div>`:""}<div class="carousel-inner">${fotos.map((s,k)=>`<div class="carousel-item${k?"":" active"}"><img src="${esc(s)}" alt="Bukti chat ${k+1} dari ${n}, testimoni ${i+1}" title="Klik untuk memperbesar"></div>`).join("")}</div>${n>1?`<button class="carousel-control-prev" type="button" data-bs-target="#${id}" data-bs-slide="prev"><span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Sebelumnya</span></button><button class="carousel-control-next" type="button" data-bs-target="#${id}" data-bs-slide="next"><span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Berikutnya</span></button>`:""}</div></div>`:'<div class="testi-empty"><i class="bi bi-chat-square-text fs-2"></i><span>Bukti chat segera hadir</span></div>';
  return `<div class="testi-slide"><div class="cardx testi" data-i="${i}"><h5 class="mb-2">${esc(t.judul||"Testimoni "+(i+1))}</h5><div class="d-flex gap-1 flex-wrap mb-3">${badge(t.jenjang,"primary")}${badge(t.paket?"Paket "+t.paket:"","warning")}</div>${slider}</div></div>`}).join("");
}
function mountTesti(box,items,pre){
 box.innerHTML=`<div class="testi-wrap"><button type="button" class="testi-nav prev" aria-label="Sebelumnya"><i class="bi bi-chevron-left"></i></button><div class="testi-track">${testiCards(items,pre)}</div><button type="button" class="testi-nav next" aria-label="Berikutnya"><i class="bi bi-chevron-right"></i></button></div>`;
 const tr=$(".testi-track",box),pv=$(".prev",box),nx=$(".next",box);
 const upd=()=>{pv.disabled=tr.scrollLeft<=4;nx.disabled=tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-4;const hide=tr.scrollWidth<=tr.clientWidth+4;pv.hidden=nx.hidden=hide};
 const step=()=>{const f=tr.firstElementChild;return f?f.getBoundingClientRect().width+16:tr.clientWidth};
 pv.onclick=()=>tr.scrollBy({left:-step(),behavior:"smooth"});nx.onclick=()=>tr.scrollBy({left:step(),behavior:"smooth"});
 tr.addEventListener("scroll",upd,{passive:true});addEventListener("resize",upd);setTimeout(upd,50);
 wireTesti(box,items);
}
function wireTesti(box,items){
 $$(".testi",box).forEach(c=>{const it=items.find(x=>x.i==+c.dataset.i),t=it.t,car=$(".carousel",c);if(!car)return;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cr=new bootstrap.Carousel(car,{interval:6000,touch:false,ride:false,pause:"hover",wrap:true});
  if(!reduce&&car.querySelectorAll(".carousel-item").length>1){ // geser otomatis hanya saat kartu terlihat, mulai bergantian
   const delay=(+c.dataset.i%5)*1100;let tm;
   new IntersectionObserver(es=>es.forEach(e=>{clearTimeout(tm);if(e.isIntersecting)tm=setTimeout(()=>cr.cycle(),delay);else cr.pause()}),{threshold:.6}).observe(c);
   car.addEventListener("focusin",()=>cr.pause())}
  const cnt=$("[data-cnt]",c);
  car.addEventListener("slide.bs.carousel",e=>{if(cnt)cnt.textContent=e.to+1});
  $$(".carousel-item img",c).forEach((im,k)=>im.onclick=()=>openGallery({judul:t.judul||"Testimoni "+(it.i+1),badges:badge(t.jenjang,"primary")+badge(t.paket?"Paket "+t.paket:"","warning"),foto:it.fotos,start:k}))});
}
Promise.all(TESTI.map(t=>probeAll(t.foto||[]))).then(r=>{
 const all=TESTI.map((t,i)=>({t,i,fotos:r[i]}));
 if($("#testiGrid"))mountTesti($("#testiGrid"),all,"g");
 const filled=all.filter(x=>x.fotos.length).slice(0,3);
 if($("#homeRev"))$("#homeRev").hidden=!filled.length;
 if($("#homeTesti"))mountTesti($("#homeTesti"),filled,"h");
});
