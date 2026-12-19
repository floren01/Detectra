/* Halaman Layanan, Harga, dan ringkasan paket di Beranda */
const S0=SERVICES.koreksi;
if($("#svcGrid")){
$("#svcGrid").innerHTML=LEVELS.map(l=>`<div class="col-md-4 reveal"><div class="cardx d-flex flex-column"><div class="ico"><i class="bi ${S0.icon}"></i></div><h4>${S0.nama} ${l}</h4><p>${S0.kartu[l][0]}</p><p class="small text-secondary mt-auto"><i class="bi bi-clock"></i> Estimasi ${S0.kartu[l][1]}</p><a href="#harga" class="btn btn-outline-primary" data-lvl="${l}">Lihat harga ${l}</a></div></div>`).join("");

}
if($("#heroPaket")){
// Ringkasan paket di hero
$("#heroPaket").innerHTML=PKG.map((p,i)=>`<div class="d-flex justify-content-between align-items-start gap-3 mb-2"><div><strong>${p}</strong><div class="small text-secondary">${esc(S0.paket[i][0])}</div></div><div class="small text-nowrap">mulai ${rp(Math.min(...LEVELS.map(l=>S0.harga[l][i])))}</div></div>`).join("");


}
if($("#priceGrid")){
// Harga
function renderPrice(){
 const S=SERVICES.koreksi;
 $("#lvlTabs").innerHTML=LEVELS.map(k=>`<li class="nav-item"><button class="nav-link ${k==lvl?"active":""}" data-k="${k}">${k}</button></li>`).join("");
 $$("#lvlTabs button").forEach(b=>b.onclick=()=>{lvl=b.dataset.k;renderPrice()});
 $("#priceGrid").innerHTML=S.harga[lvl].map((p,i)=>`<div class="col-md-6 col-lg-5"><div class="cardx price-card ${i==1?"pop":""}">${i==1?'<span class="badge text-bg-warning mb-2">Paling laris</span>':""}<h5>${PKG[i]}</h5><div class="price">${rp(p)}</div><p class="mt-2 mb-2 fw-semibold">${esc(S.paket[i][0])}</p><ul class="list-unstyled small mb-3">${S.paket[i][2].map(f=>`<li class="mb-1"><i class="bi bi-check-circle-fill text-success"></i> ${esc(f)}</li>`).join("")}</ul><p class="small text-secondary"><i class="bi bi-clock"></i> Hasil dalam ${S.paket[i][1]}</p><button class="btn btn-primary w-100" data-pick="${i}">Pilih ${PKG[i]}</button></div></div>`).join("");
 $$("[data-pick]").forEach(b=>b.onclick=()=>{location.href="order.html?jenjang="+encodeURIComponent(lvl)+"&paket="+encodeURIComponent(PKG[b.dataset.pick])});
}
renderPrice();


$$("[data-lvl]").forEach(b=>b.onclick=()=>{lvl=b.dataset.lvl;renderPrice()});
}
