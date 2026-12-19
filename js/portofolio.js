/* Halaman Portofolio */
// Portofolio
const fileExt=f=>((f||"").split("?")[0].match(/\.(\w+)$/)||[])[1]?.toLowerCase()||"";
const fileIcon=f=>({pdf:"bi-file-earmark-pdf",doc:"bi-file-earmark-word",docx:"bi-file-earmark-word",jpg:"bi-file-earmark-image",jpeg:"bi-file-earmark-image",png:"bi-file-earmark-image",webp:"bi-file-earmark-image"}[fileExt(f)]||"bi-file-earmark-text");
function fileViewer(file){
 if(!file)return '<div class="testi-empty"><i class="bi bi-file-earmark fs-2"></i><span>File hasil belum ditambahkan</span></div>';
 const ext=fileExt(file),url=encodeURI(file),name=file.split("/").pop();
 const btns=`<div class="d-flex gap-2 flex-wrap mt-3"><a class="btn btn-primary" href="${esc(url)}" target="_blank" rel="noopener"><i class="bi bi-box-arrow-up-right"></i> Buka di tab baru</a><a class="btn btn-outline-primary" href="${esc(url)}" download><i class="bi bi-download"></i> Unduh file</a></div>`;
 let view;
 if(ext==="pdf")view=`<iframe class="pm-frame" src="${esc(url)}" title="File hasil tugas"></iframe>`;
 else if(["jpg","jpeg","png","webp"].includes(ext))view=`<img class="w-100 rounded" style="max-height:70vh;object-fit:contain;background:#111" src="${esc(url)}" alt="File hasil tugas">`;
 else if((ext==="doc"||ext==="docx")&&/^https?:$/.test(location.protocol))view=`<iframe class="pm-frame" src="https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(new URL(file,location.href).href)}" title="File hasil tugas"></iframe>`;
 else view=`<div class="est d-flex align-items-center gap-3"><i class="bi ${fileIcon(file)} fs-1 text-primary"></i><div><strong>${esc(name)}</strong><div class="small text-secondary">${ext==="doc"||ext==="docx"?"Dokumen Word tidak bisa ditampilkan langsung di sini. Buka atau unduh filenya.":"Buka atau unduh file untuk melihatnya."}</div></div></div>`;
 return view+btns;
}
function openPort(p){
 $("#pmTitle").textContent=p.judul;
 $("#pmMeta").innerHTML=badge(p.jenjang,"primary")+badge(p.jenis,"info")+badge(p.paket?"Paket "+p.paket:"","warning");
 $("#pmDesc").textContent=p.deskripsi||"";
 $("#pmFile").innerHTML=fileViewer(p.file);
 bootstrap.Modal.getOrCreateInstance("#portModal").show();
}
$("#portModal").addEventListener("hidden.bs.modal",()=>{$("#pmFile").innerHTML=""});
let pf="Semua",portData=[];
function renderPort(){
 $("#portFilter").innerHTML=["Semua",...LEVELS].map(x=>`<button class="btn btn-sm ${x==pf?"btn-primary":"btn-outline-primary"} rounded-pill px-3" data-f="${x}">${x}</button>`).join("");
 $$("#portFilter button").forEach(b=>b.onclick=()=>{pf=b.dataset.f;renderPort()});
 const list=portData.filter(x=>pf=="Semua"||x.p.jenjang==pf);
 const cards=list.map(({p,cover},k)=>`<div class="col-md-6 col-lg-4"><div class="cardx pf d-flex flex-column" role="button" tabindex="0" data-k="${k}" aria-label="Lihat penjelasan dan file: ${esc(p.judul)}">${cover?`<img class="pf-cover" src="${esc(cover)}" alt="Sampul ${esc(p.judul)}">`:`<div class="pf-cover pf-gen"><i class="bi ${fileIcon(p.file)}"></i><strong>${esc(p.jenis||p.judul)}</strong><small>${esc(p.jenjang||"")}</small></div>`}<div class="d-flex gap-1 flex-wrap my-2">${badge(p.jenjang,"primary")}${badge(p.jenis,"info")}${badge(p.paket?"Paket "+p.paket:"","warning")}</div><h5>${esc(p.judul)}</h5><p class="small text-secondary pf-desc">${esc(p.deskripsi||"")}</p><span class="btn btn-outline-primary btn-sm mt-auto"><i class="bi bi-eye"></i> Lihat penjelasan dan file</span></div></div>`).join("");
 const more=pf=="Semua"?'<div class="col-md-6 col-lg-4"><div class="testi-empty h-100" style="min-height:220px"><i class="bi bi-folder2-open fs-2"></i><span>Portofolio lainnya segera hadir</span></div></div>':"";
 $("#portGrid").innerHTML=cards+more||'<p class="text-center text-secondary">Belum ada portofolio untuk pilihan ini.</p>';
 $$("#portGrid .pf").forEach(c=>{const {p}=list[+c.dataset.k];const open=()=>openPort(p);
  c.onclick=open;c.onkeydown=e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();open()}}});
}
Promise.all(PORT.map(p=>p.sampul?probe(p.sampul):Promise.resolve(null))).then(r=>{portData=PORT.map((p,i)=>({p,cover:r[i]}));renderPort()});
