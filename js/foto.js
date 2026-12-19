/* Dipakai portofolio dan testimoni: cari foto yang ada + galeri carousel besar */
// Foto: cari gambar yang benar-benar ada (ekstensi dicoba otomatis bila tidak ditulis)
const EXTS=["jpg","png","jpeg","webp"];
function probe(base){
 const list=/\.\w{2,4}$/.test(base)?[base]:EXTS.map(e=>base+"."+e);
 return new Promise(res=>{let i=0;(function next(){
  if(i>=list.length)return res(null);
  const im=new Image();im.onload=()=>res(list[i]);im.onerror=()=>{i++;next()};im.src=list[i]})()});
}
const probeAll=bases=>Promise.all(bases.map(probe)).then(r=>r.filter(Boolean));

// Galeri carousel (dipakai portofolio dan testimoni)
function openGallery(o){
 $("#galTitle").textContent=o.judul;$("#galMeta").innerHTML=o.badges||"";
 $("#galDesc").textContent=o.deskripsi||"";$("#galDesc").hidden=!o.deskripsi;
 const car=$("#galCar"),old=bootstrap.Carousel.getInstance(car);if(old)old.dispose();
 const n=o.foto.length,st=o.start||0;
 car.innerHTML=n?`${n>1?`<div class="carousel-indicators">${o.foto.map((_,i)=>`<button type="button" data-bs-target="#galCar" data-bs-slide-to="${i}" ${i==st?'class="active" aria-current="true"':""} aria-label="Foto ${i+1}"></button>`).join("")}</div>`:""}<div class="carousel-inner">${o.foto.map((src,i)=>`<div class="carousel-item${i==st?" active":""}"><img src="${esc(src)}" class="d-block w-100" alt="${esc(o.judul)}, foto ${i+1}" style="max-height:70vh;object-fit:contain;background:#111"></div>`).join("")}</div>${n>1?'<button class="carousel-control-prev" type="button" data-bs-target="#galCar" data-bs-slide="prev"><span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Sebelumnya</span></button><button class="carousel-control-next" type="button" data-bs-target="#galCar" data-bs-slide="next"><span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Berikutnya</span></button>':""}`:'<div class="text-center text-secondary py-5">Foto belum ditambahkan.</div>';
 if(n>1)new bootstrap.Carousel(car,{interval:false,touch:true});
 bootstrap.Modal.getOrCreateInstance("#galModal").show();
}
