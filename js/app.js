/* Aplikasi Detectra: login, pesanan, upload file, status, dan halaman admin (Supabase) */
const cfg=window.DTX_SUPABASE||{};
const CONFIGURED=!!(cfg.url&&cfg.anonKey&&!/GANTI/i.test(cfg.url+cfg.anonKey)&&window.supabase);
const APP=$("#app"),ALL_STATUS=[...STATUS_STEPS.map(s=>s[0]),"Dibatalkan"];
let sb=null,user=null,isAdmin=false;

const fmtTgl=t=>t?new Date(t).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"}):"";
const stBadge=s=>{const c=s==="Selesai"?"success":s==="Dibatalkan"?"danger":s==="Menunggu pembayaran"?"secondary":"primary";return `<span class="badge text-bg-${c}">${esc(s)}</span>`};
const waNum=k=>{const d=String(k||"").replace(/[^\d+]/g,"");if(/^\+?62\d{8,13}$/.test(d))return d.replace("+","");if(/^0\d{8,13}$/.test(d))return "62"+d.slice(1);return null};
const loading=()=>{APP.innerHTML='<div class="text-center py-5"><div class="spinner-border text-primary"></div></div>'};
const errMsg=e=>(e&&e.message)||"Terjadi kesalahan. Coba lagi.";
const safeName=n=>n.normalize("NFKD").replace(/[^\w.\-]+/g,"_").slice(-80);

/* ---------- Header dan navigasi aplikasi ---------- */
function shell(active,inner){
 const tab=(h,ic,t)=>`<a class="nav-link ${active===h?"active":""}" href="#/${h}"><i class="bi ${ic}"></i> ${t}</a>`;
 APP.innerHTML=`<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
  <div><div class="small text-secondary">Masuk sebagai</div><strong>${esc(user.email)}</strong> ${isAdmin?'<span class="badge text-bg-warning">Admin</span>':""}</div>
  <button class="btn btn-sm btn-outline-secondary" id="btnKeluar"><i class="bi bi-box-arrow-right"></i> Keluar</button></div>
  <nav class="nav nav-pills mb-4 app-tabs">${tab("pesanan","bi-list-check","Pesanan saya")}${tab("baru","bi-plus-circle","Pesanan baru")}${tab("cek","bi-search","Cek status")}${isAdmin?tab("admin","bi-speedometer2","Admin"):""}</nav>
  <div id="view">${inner}</div>`;
 $("#btnKeluar").onclick=async()=>{await sb.auth.signOut()};
}

/* ---------- Belum dikonfigurasi ---------- */
function renderSetup(){
 APP.innerHTML=`<div class="cardx"><div class="d-flex gap-3"><div class="ico"><i class="bi bi-gear"></i></div><div>
 <h4>Aplikasi belum dihubungkan ke database</h4>
 <p class="small text-secondary mb-2">Isi <code>url</code> dan <code>anonKey</code> di file <code>js/supabase-config.js</code> dengan data dari Supabase, lalu unggah ulang. Langkahnya ada di file <strong>PANDUAN-APLIKASI.md</strong>.</p>
 <a href="order.html" class="btn btn-outline-primary btn-sm">Sementara, order lewat WhatsApp</a></div></div></div>`;
}

/* ---------- Masuk / Daftar ---------- */
function renderAuth(mode="masuk",pesan=""){
 const daftar=mode==="daftar";
 APP.innerHTML=`<div class="cardx mx-auto" style="max-width:440px">
 <h4 class="fw-bold mb-1">${daftar?"Buat akun":"Masuk"}</h4>
 <p class="small text-secondary">${daftar?"Daftar untuk memesan dan memantau status koreksi tugasmu.":"Masuk untuk melihat dan membuat pesanan."}</p>
 ${pesan?`<div class="alert alert-info small">${esc(pesan)}</div>`:""}
 <form id="fAuth" novalidate>
  <div class="mb-3"><label class="form-label" for="aEmail">Email</label><input id="aEmail" type="email" class="form-control" autocomplete="email" required></div>
  <div class="mb-3"><label class="form-label" for="aPass">Kata sandi</label><input id="aPass" type="password" class="form-control" autocomplete="${daftar?"new-password":"current-password"}" minlength="6" required><div class="form-text">${daftar?"Minimal 6 karakter.":""}</div></div>
  <div id="aErr" class="text-danger small mb-2" hidden></div>
  <button class="btn btn-primary w-100" id="aBtn">${daftar?"Daftar":"Masuk"}</button>
 </form>
 <div class="text-center small mt-3 mb-2"><a href="#/cek"><i class="bi bi-search"></i> Cek status dengan kode (tanpa login)</a></div>
 <div class="text-center small mt-3">${daftar?'Sudah punya akun? <a href="#/masuk">Masuk</a>':'Belum punya akun? <a href="#/daftar">Daftar</a>'}</div></div>`;
 $("#fAuth").onsubmit=async e=>{e.preventDefault();
  const em=$("#aEmail").value.trim(),pw=$("#aPass").value,er=$("#aErr");er.hidden=true;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){er.textContent="Format email tidak valid.";er.hidden=false;return}
  if(pw.length<6){er.textContent="Kata sandi minimal 6 karakter.";er.hidden=false;return}
  const b=$("#aBtn");b.disabled=true;
  try{
   if(daftar){const {data,error}=await sb.auth.signUp({email:em,password:pw});if(error)throw error;
    if(!data.session){renderAuth("masuk","Akun dibuat. Cek email untuk konfirmasi, lalu masuk.");return}}
   else{const {error}=await sb.auth.signInWithPassword({email:em,password:pw});if(error)throw error}
  }catch(x){er.textContent=/Invalid login/i.test(errMsg(x))?"Email atau kata sandi salah.":errMsg(x);er.hidden=false;b.disabled=false}
 };
}

/* ---------- Pesanan saya ---------- */
async function renderList(){
 shell("pesanan",'<div class="text-center py-4"><div class="spinner-border text-primary"></div></div>');
 const {data,error}=await sb.from("orders").select("*").order("created_at",{ascending:false});
 const v=$("#view");if(!v)return;
 if(error){v.innerHTML=`<div class="alert alert-danger">${esc(errMsg(error))}</div>`;return}
 const mine=isAdmin?data.filter(o=>o.user_id===user.id):data;
 v.innerHTML=mine.length?mine.map(o=>`<a class="cardx d-block text-decoration-none text-reset mb-3 order-row" href="#/detail/${o.id}"><div class="d-flex justify-content-between align-items-start flex-wrap gap-2"><div><div class="fw-bold text-primary">${esc(o.kode)}</div><div>${esc(o.jenis||"Tugas")} &middot; ${esc(o.jenjang)} &middot; Paket ${esc(o.paket)}</div><div class="small text-secondary">${fmtTgl(o.created_at)}</div></div>${stBadge(o.status)}</div></a>`).join(""):
  `<div class="cardx text-center py-5"><div class="display-5 text-secondary"><i class="bi bi-inbox"></i></div><p class="mb-3">Belum ada pesanan.</p><a href="#/baru" class="btn btn-amber">Buat pesanan pertama</a></div>`;
}

/* ---------- Pesanan baru ---------- */
function renderNew(){
 shell("baru",`<form id="fOrder" class="cardx" novalidate><div class="row g-3">
 <div class="col-12"><label class="form-label" for="oNama">Nama lengkap *</label><input id="oNama" class="form-control" required minlength="3" maxlength="100"></div>
 <div class="col-12"><label class="form-label" for="oKontak">No. WhatsApp atau email *</label><input id="oKontak" class="form-control" placeholder="0812xxxx atau nama@email.com" required></div>
 <div class="col-md-6"><label class="form-label" for="oJenjang">Jenjang *</label><select id="oJenjang" class="form-select" required><option value="">Pilih jenjang</option>${LEVELS.map(l=>`<option>${l}</option>`).join("")}</select></div>
 <div class="col-md-6"><label class="form-label" for="oJenis">Jenis tugas</label><select id="oJenis" class="form-select"><option>Pilih jenjang dulu</option></select></div>
 <div class="col-md-6"><label class="form-label" for="oPaket">Paket</label><select id="oPaket" class="form-select">${PKG.map((p,i)=>`<option ${i===1?"selected":""}>${p}</option>`).join("")}</select></div>
 <div class="col-md-6"><label class="form-label" for="oDeadline">Deadline (opsional)</label><input id="oDeadline" type="date" class="form-control" min="${new Date().toISOString().slice(0,10)}"></div>
 <div class="col-12"><div class="est d-flex justify-content-between align-items-center"><span>Estimasi biaya</span><strong id="oEst" class="fs-5">Pilih jenjang dulu</strong></div></div>
 <div class="col-12"><label class="form-label" for="oFile">File tugas (PDF, DOC, DOCX, JPG, PNG, maks 10 MB)</label><input id="oFile" type="file" class="form-control" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"><div id="oFileInfo" class="small text-secondary mt-1"></div></div>
 <div class="col-12"><label class="form-label" for="oCatatan">Catatan tambahan</label><textarea id="oCatatan" rows="3" class="form-control" maxlength="2000"></textarea></div>
 <div id="oErr" class="col-12 text-danger small" hidden></div>
 <div class="col-12 d-grid"><button class="btn btn-primary btn-lg" id="oBtn"><i class="bi bi-send"></i> Kirim pesanan</button></div></div></form>`);
 const est=()=>{const j=$("#oJenjang").value;$("#oEst").textContent=j?rp(SERVICES.koreksi.harga[j][PKG.indexOf($("#oPaket").value)]):"Pilih jenjang dulu"};
 $("#oJenjang").onchange=()=>{const j=$("#oJenjang").value;$("#oJenis").innerHTML=(j?[...JENIS[j],"Lainnya (tulis di catatan)"]:["Pilih jenjang dulu"]).map(x=>`<option>${esc(x)}</option>`).join("");est()};
 $("#oPaket").onchange=est;
 $("#oFile").onchange=e=>{const f=e.target.files[0],o=$("#oFileInfo");if(!f){o.textContent="";return}
  const ok=/\.(pdf|docx?|jpe?g|png)$/i.test(f.name);
  if(!ok||f.size>10*1048576){e.target.value="";o.textContent="";toast(ok?"Ukuran file melebihi 10 MB.":"Format file harus PDF, DOC, JPG, atau PNG.","danger");return}
  o.textContent=`${f.name} (${f.size>1048576?(f.size/1048576).toFixed(2)+" MB":Math.ceil(f.size/1024)+" KB"})`};
 $("#fOrder").onsubmit=async e=>{e.preventDefault();
  const er=$("#oErr");er.hidden=true;
  const nama=$("#oNama").value.trim(),kontak=$("#oKontak").value.trim(),jenjang=$("#oJenjang").value;
  const kOk=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(kontak)||/^(\+?62|0)\d{8,13}$/.test(kontak.replace(/[\s-]/g,""));
  if(nama.length<3||!kOk||!jenjang){er.textContent="Lengkapi nama, kontak yang valid, dan jenjang.";er.hidden=false;return}
  const b=$("#oBtn");b.disabled=true;b.innerHTML='<span class="spinner-border spinner-border-sm"></span> Mengirim...';
  try{
   const f=$("#oFile").files[0];let file_path=null,file_name=null;
   if(f){file_path=`${user.id}/${Date.now()}-${safeName(f.name)}`;file_name=f.name;
    const up=await sb.storage.from("tugas").upload(file_path,f,{contentType:f.type||undefined,upsert:false});if(up.error)throw up.error}
   const row={nama,kontak,jenjang,jenis:$("#oJenis").value,paket:$("#oPaket").value,deadline:$("#oDeadline").value||null,catatan:$("#oCatatan").value.trim()||null,
    estimasi:SERVICES.koreksi.harga[jenjang][PKG.indexOf($("#oPaket").value)],file_path,file_name};
   const {data,error}=await sb.from("orders").insert(row).select().single();if(error)throw error;
   toast("Pesanan terkirim.");renderDone(data);
  }catch(x){er.textContent=errMsg(x);er.hidden=false;b.disabled=false;b.innerHTML='<i class="bi bi-send"></i> Kirim pesanan'}
 };
}
function renderDone(o){
 const msg=`Halo Detectra 👋\nSaya sudah membuat pesanan di aplikasi.\n\n*Kode order:* ${o.kode}\nJenjang: ${o.jenjang}\nJenis tugas: ${o.jenis||"-"}\nPaket: ${o.paket}\nEstimasi biaya: ${rp(o.estimasi||0)}\n\nMohon konfirmasi total biaya dan cara pembayarannya ya. Terima kasih 🙏`;
 shell("pesanan",`<div class="cardx text-center"><div class="display-4 text-success"><i class="bi bi-check-circle-fill"></i></div><h4>Pesanan terkirim</h4><p class="mb-1">Kode order kamu:</p><h3 class="text-primary">${esc(o.kode)}</h3>
 <p class="small text-secondary">Simpan kode ini. Status pesananmu bisa dipantau di aplikasi atau di halaman Cek Status.</p>
 <div class="d-grid gap-2 d-sm-flex justify-content-center"><a class="btn btn-success" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}"><i class="bi bi-whatsapp"></i> Konfirmasi lewat WhatsApp</a><a class="btn btn-outline-primary" href="#/detail/${o.id}">Lihat status</a></div></div>`);
}

/* ---------- Detail pesanan + timeline ---------- */
function timeline(status){
 const idx=STATUS_STEPS.findIndex(s=>s[0]===status);
 if(status==="Dibatalkan")return '<p class="mb-0">Pesanan ini dibatalkan. Hubungi admin kalau ada pertanyaan.</p>';
 return `<ul class="st-steps">${STATUS_STEPS.map((s,i)=>{const c=i<idx||(idx===STATUS_STEPS.length-1&&i===idx)?"done":i===idx?"now":"";
  return `<li class="${c}"><span class="st-dot"><i class="bi ${c==="done"?"bi-check-lg":c==="now"?"bi-hourglass-split":"bi-circle"}"></i></span><strong>${esc(s[0])}</strong><div class="small text-secondary">${esc(s[1])}</div></li>`}).join("")}</ul>`;
}
async function renderDetail(id){
 shell("pesanan",'<div class="text-center py-4"><div class="spinner-border text-primary"></div></div>');
 const {data:o,error}=await sb.from("orders").select("*").eq("id",id).maybeSingle();
 const v=$("#view");if(!v)return;
 if(error||!o){v.innerHTML=`<div class="alert alert-warning">Pesanan tidak ditemukan.</div><a href="#/pesanan">Kembali</a>`;return}
 const wa=`https://wa.me/${WA}?text=${encodeURIComponent("Halo Detectra 👋\nSaya ingin menanyakan pesanan dengan kode "+o.kode+".")}`;
 v.innerHTML=`<a href="#/pesanan" class="small"><i class="bi bi-arrow-left"></i> Kembali</a>
 <div class="cardx mt-2"><div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3"><div><div class="small text-secondary">Kode order</div><h4 class="mb-0 text-primary">${esc(o.kode)}</h4></div>${stBadge(o.status)}</div>
 <div class="row g-2 small mb-3"><div class="col-6"><span class="text-secondary">Jenjang</span><div>${esc(o.jenjang)}</div></div><div class="col-6"><span class="text-secondary">Paket</span><div>${esc(o.paket)}</div></div><div class="col-6"><span class="text-secondary">Jenis tugas</span><div>${esc(o.jenis||"-")}</div></div><div class="col-6"><span class="text-secondary">Estimasi biaya</span><div>${o.estimasi?rp(o.estimasi):"-"}</div></div><div class="col-6"><span class="text-secondary">Deadline</span><div>${fmtTgl(o.deadline)||"-"}</div></div><div class="col-6"><span class="text-secondary">File</span><div>${esc(o.file_name||"-")}</div></div></div>
 ${timeline(o.status)}
 ${o.catatan_admin?`<div class="est small mt-2"><strong>Catatan admin:</strong> ${esc(o.catatan_admin)}</div>`:""}
 <div class="small text-secondary mt-2">Diperbarui ${fmtTgl(o.updated_at)}</div>
 <a class="btn btn-outline-success mt-3" target="_blank" rel="noopener" href="${esc(wa)}"><i class="bi bi-whatsapp"></i> Tanya admin</a></div>`;
}

/* ---------- Admin ---------- */
let adminCache=[],adminFilter={st:"",q:""};
async function renderAdmin(){
 if(!isAdmin){location.hash="#/pesanan";return}
 shell("admin",'<div class="text-center py-4"><div class="spinner-border text-primary"></div></div>');
 const {data,error}=await sb.from("orders").select("*").order("created_at",{ascending:false});
 const v=$("#view");if(!v)return;
 if(error){v.innerHTML=`<div class="alert alert-danger">${esc(errMsg(error))}</div>`;return}
 adminCache=data;drawAdmin();
}
function drawAdmin(){
 const v=$("#view");if(!v)return;
 const cnt=s=>adminCache.filter(o=>o.status===s).length;
 const list=adminCache.filter(o=>(!adminFilter.st||o.status===adminFilter.st)&&(!adminFilter.q||(o.kode+" "+o.nama+" "+o.kontak).toLowerCase().includes(adminFilter.q.toLowerCase())));
 v.innerHTML=`<div class="row g-2 mb-3">${ALL_STATUS.map(s=>`<div class="col-6 col-md"><div class="est text-center"><div class="fs-4 fw-bold">${cnt(s)}</div><div class="small">${esc(s)}</div></div></div>`).join("")}</div>
 <div class="row g-2 mb-3"><div class="col-md-5"><input id="fQ" class="form-control" placeholder="Cari kode, nama, atau kontak" value="${esc(adminFilter.q)}"></div>
 <div class="col-md-4"><select id="fSt" class="form-select"><option value="">Semua status</option>${ALL_STATUS.map(s=>`<option ${adminFilter.st===s?"selected":""}>${esc(s)}</option>`).join("")}</select></div></div>
 ${list.length?list.map(o=>{const w=waNum(o.kontak);return `<div class="cardx mb-3 adm" data-id="${o.id}">
  <div class="d-flex justify-content-between flex-wrap gap-2"><div><span class="fw-bold text-primary">${esc(o.kode)}</span> ${stBadge(o.status)}<div>${esc(o.nama)} <span class="text-secondary small">&middot; ${esc(o.kontak)}</span></div><div class="small text-secondary">${esc(o.jenjang)} &middot; ${esc(o.jenis||"-")} &middot; Paket ${esc(o.paket)} &middot; ${o.estimasi?rp(o.estimasi):"-"}</div><div class="small text-secondary">Masuk ${fmtTgl(o.created_at)}${o.deadline?" &middot; Deadline "+fmtTgl(o.deadline):""}</div>${o.catatan?`<div class="small mt-1"><strong>Catatan pelanggan:</strong> ${esc(o.catatan)}</div>`:""}</div>
  <div class="d-flex gap-2 align-items-start flex-wrap">${o.file_path?`<button class="btn btn-sm btn-outline-primary" data-act="file"><i class="bi bi-download"></i> ${esc(o.file_name||"File")}</button>`:""}${w?`<a class="btn btn-sm btn-outline-success" target="_blank" rel="noopener" href="https://wa.me/${w}?text=${encodeURIComponent("Halo, ini Detectra. Soal pesanan "+o.kode+": ")}"><i class="bi bi-whatsapp"></i> Chat</a>`:""}</div></div>
  <hr><div class="row g-2 align-items-end"><div class="col-md-4"><label class="form-label small mb-1">Status</label><select class="form-select form-select-sm" data-f="status">${ALL_STATUS.map(s=>`<option ${o.status===s?"selected":""}>${esc(s)}</option>`).join("")}</select></div>
  <div class="col-md-6"><label class="form-label small mb-1">Catatan untuk pelanggan</label><input class="form-control form-control-sm" data-f="catatan_admin" maxlength="300" value="${esc(o.catatan_admin||"")}"></div>
  <div class="col-md-2 d-grid"><button class="btn btn-sm btn-primary" data-act="save">Simpan</button></div></div></div>`}).join(""):'<p class="text-center text-secondary">Tidak ada pesanan.</p>'}`;
 $("#fQ").oninput=e=>{adminFilter.q=e.target.value;clearTimeout(drawAdmin.t);drawAdmin.t=setTimeout(()=>{drawAdmin();const q=$("#fQ");q.focus();q.setSelectionRange(q.value.length,q.value.length)},250)};
 $("#fSt").onchange=e=>{adminFilter.st=e.target.value;drawAdmin()};
 $$(".adm").forEach(c=>{const id=c.dataset.id,o=adminCache.find(x=>x.id===id);
  const pesan=(t,ok)=>{let m=c.querySelector(".adm-msg");if(!m){m=document.createElement("div");m.className="adm-msg small mt-2";c.appendChild(m)}m.className="adm-msg small mt-2 "+(ok?"text-success":"text-danger");m.textContent=t};
  c.querySelector('[data-act="save"]').onclick=async ev=>{const b=ev.currentTarget;b.disabled=true;const lama=b.textContent;b.textContent="Menyimpan...";
   const upd={status:c.querySelector('[data-f="status"]').value,catatan_admin:c.querySelector('[data-f="catatan_admin"]').value.trim()||null};
   try{
    const {data,error}=await sb.from("orders").update(upd).eq("id",id).select();
    if(error)throw error;
    if(!data||!data.length)throw new Error("Tidak ada data yang berubah. Kemungkinan akun ini belum terdaftar sebagai admin di database (jalankan SQL admin lalu masuk ulang).");
    Object.assign(o,data[0]);drawAdmin();toast("Status disimpan.");
   }catch(x){pesan("Gagal menyimpan: "+errMsg(x),false);toast("Gagal menyimpan.","danger");b.disabled=false;b.textContent=lama}};
  const fb=c.querySelector('[data-act="file"]');if(fb)fb.onclick=async()=>{
   const lama=fb.innerHTML;fb.disabled=true;fb.textContent="Mengunduh...";
   try{
    const {data,error}=await sb.storage.from("tugas").download(o.file_path);
    if(error)throw error;
    const url=URL.createObjectURL(data),l=document.createElement("a");
    l.href=url;l.download=o.file_name||"tugas";document.body.appendChild(l);l.click();l.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
   }catch(x){pesan("Gagal mengunduh file: "+errMsg(x),false)}
   fb.disabled=false;fb.innerHTML=lama}});
}


/* ---------- Cek status dengan kode (tanpa login) ---------- */
const normKode=v=>{v=String(v||"").trim().toUpperCase().replace(/\s+/g,"");if(/^[A-Z0-9]{6}$/.test(v))v="DTX-"+v;return v};
function renderCek(kodeAwal){
 const isi=`<form id="fCek" class="cardx" novalidate><h5 class="mb-1">Cek status pesanan</h5>
  <p class="small text-secondary">Masukkan kode order, misalnya <strong>DTX-AB12CD</strong>. Tidak perlu login.</p>
  <div class="input-group"><input id="cKode" class="form-control" placeholder="DTX-XXXXXX" maxlength="14" autocomplete="off" required><button class="btn btn-primary" type="submit"><i class="bi bi-search"></i> Cek</button></div>
  <div id="cErr" class="text-danger small mt-2" hidden>Format kode tidak sesuai. Contoh: DTX-AB12CD.</div></form>
  <div id="cHasil" class="mt-3" aria-live="polite"></div>`;
 if(user)shell("cek",isi);
 else APP.innerHTML=`<div class="mx-auto" style="max-width:640px">${isi}<div class="cardx mt-4 text-center"><h6 class="mb-1">Mau memesan?</h6><p class="small text-secondary">Masuk atau daftar untuk membuat pesanan dan mengunggah file tugas.</p><a href="#/masuk" class="btn btn-primary me-2">Masuk</a><a href="#/daftar" class="btn btn-outline-primary">Daftar</a></div></div>`;
 const jalan=async raw=>{
  const kode=normKode(raw),er=$("#cErr"),box=$("#cHasil");$("#cKode").value=kode;
  if(!/^DTX-[A-Z0-9]{6}$/.test(kode)){er.hidden=false;box.innerHTML="";return}
  er.hidden=true;box.innerHTML='<div class="text-center py-3"><div class="spinner-border text-primary"></div></div>';
  const wa=`https://wa.me/${WA}?text=${encodeURIComponent("Halo Detectra, saya ingin menanyakan status order dengan kode "+kode+".")}`;
  const btn=`<a class="btn btn-outline-success mt-3" href="${esc(wa)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i> Tanya admin lewat WhatsApp</a>`;
  let o=null;
  try{const {data,error}=await sb.rpc("cek_status",{p_kode:kode});if(error)throw error;o=data&&data[0]}catch(x){box.innerHTML=`<div class="alert alert-danger">${esc(errMsg(x))}</div>`;return}
  if(!o){box.innerHTML=`<div class="cardx"><h5 class="mb-1">Kode belum ditemukan</h5><p class="small text-secondary mb-0">Kode <strong>${esc(kode)}</strong> tidak ada. Pastikan kodenya benar, atau tanyakan ke admin.</p>${btn}</div>`;return}
  box.innerHTML=`<div class="cardx"><div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3"><div><div class="small text-secondary">Kode order</div><h4 class="mb-0 text-primary">${esc(o.kode)}</h4></div>${stBadge(o.status)}</div>${timeline(o.status)}${o.catatan_admin?`<div class="est small mt-2"><strong>Catatan admin:</strong> ${esc(o.catatan_admin)}</div>`:""}${o.updated_at?`<div class="small text-secondary mt-2">Diperbarui ${fmtTgl(o.updated_at)}</div>`:""}${btn}</div>`;
 };
 $("#fCek").onsubmit=e=>{e.preventDefault();jalan($("#cKode").value)};
 if(kodeAwal)jalan(kodeAwal);
}

/* ---------- Router aplikasi ---------- */
async function route(){
 if(!CONFIGURED){renderSetup();return}
 const h=location.hash.replace(/^#\/?/,""),[page,arg]=h.split("/");
 if(page==="cek")return renderCek(arg);
 if(!user&&page===""){renderCek();return}
 if(!user){renderAuth(page==="daftar"?"daftar":"masuk");return}
 if(page==="baru")return renderNew();
 if(page==="detail"&&arg)return renderDetail(arg);
 if(page==="admin")return renderAdmin();
 if(!["","pesanan"].includes(page)&&page!=="masuk"&&page!=="daftar"){location.hash="#/pesanan";return}
 if(page===""||page==="masuk"||page==="daftar"){location.hash="#/pesanan";return}
 return renderList();
}
async function loadAdmin(){
 isAdmin=false;if(!user)return;
 try{const {data}=await sb.from("admins").select("user_id").eq("user_id",user.id).maybeSingle();isAdmin=!!data}catch(e){}
}
async function boot(){
 if(!CONFIGURED){renderSetup();return}
 loading();
 sb=window.supabase.createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true}});
 const {data}=await sb.auth.getSession();user=data.session?data.session.user:null;await loadAdmin();
 sb.auth.onAuthStateChange(async(ev,session)=>{const nu=session?session.user:null;
  if(ev==="TOKEN_REFRESHED")return;
  if((nu&&nu.id)!==(user&&user.id)){user=nu;await loadAdmin();if(!user)location.hash="#/masuk";route()}});
 addEventListener("hashchange",route);route();
}
boot();
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
