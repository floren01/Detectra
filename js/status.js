/* Halaman Cek Status Order: cari kode di ORDERS (js/status-data.js) dan tampilkan progresnya */
function normKode(v){v=String(v||"").trim().toUpperCase().replace(/\s+/g,"");if(/^[A-Z0-9]{6}$/.test(v))v="DTX-"+v;return v}
const kodeOk=v=>/^DTX-[A-Z0-9]{6}$/.test(v);
function tglID(t){const d=new Date(String(t).length===10?t+"T00:00:00":t);return isNaN(d)?"":d.toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"})}
const DB_ON=!!(window.DTX_SUPABASE&&window.supabase&&window.DTX_SUPABASE.url&&!/GANTI/i.test(window.DTX_SUPABASE.url+window.DTX_SUPABASE.anonKey));
let _sb=null;
async function cariOrder(kode){
 if(DB_ON){try{_sb=_sb||window.supabase.createClient(window.DTX_SUPABASE.url,window.DTX_SUPABASE.anonKey);
  const {data,error}=await _sb.rpc("cek_status",{p_kode:kode});
  if(!error&&data&&data[0])return {kode:data[0].kode,status:data[0].status,catatan:data[0].catatan_admin,update:data[0].updated_at}}catch(e){}}
 return ORDERS.find(x=>normKode(x.kode)===kode)||null}
function renderStatus(kode,o){
 const box=$("#statusHasil");
 const wa=`https://wa.me/${WA}?text=${encodeURIComponent("Halo Detectra 👋\nSaya ingin menanyakan status order dengan kode "+kode+".")}`;
 const btn=`<a class="btn btn-outline-success mt-3" href="${esc(wa)}" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i> Tanya admin lewat WhatsApp</a>`;
 if(!o){box.innerHTML=`<div class="cardx"><div class="d-flex gap-3"><div class="ico"><i class="bi bi-search"></i></div><div><h5 class="mb-1">Kode belum ditemukan</h5><p class="small text-secondary mb-0">Kode <strong>${esc(kode)}</strong> belum ada di daftar. Status diperbarui admin secara manual, jadi mungkin pesananmu belum diproses. Pastikan kodenya benar, atau tanyakan ke admin.</p>${btn}</div></div></div>`;return}
 const idx=STATUS_STEPS.findIndex(s=>s[0]===o.status),batal=o.status==="Dibatalkan";
 const steps=STATUS_STEPS.map((s,i)=>{const cls=idx<0?"":i<idx||(idx===STATUS_STEPS.length-1&&i===idx)?"done":i===idx?"now":"";
  return `<li class="${cls}"><span class="st-dot"><i class="bi ${cls==="done"?"bi-check-lg":cls==="now"?"bi-hourglass-split":"bi-circle"}"></i></span><strong>${esc(s[0])}</strong><div class="small text-secondary">${esc(s[1])}</div></li>`}).join("");
 const tgl=o.update?tglID(o.update):"";
 box.innerHTML=`<div class="cardx"><div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3"><div><div class="small text-secondary">Kode order</div><h4 class="mb-0 text-primary">${esc(kode)}</h4></div><span class="badge ${batal?"text-bg-danger":idx===STATUS_STEPS.length-1?"text-bg-success":"text-bg-primary"} fs-6">${esc(o.status)}</span></div>${batal?'<p class="mb-0">Pesanan ini dibatalkan. Hubungi admin kalau ada pertanyaan.</p>':`<ul class="st-steps">${steps}</ul>`}${o.catatan?`<div class="est small mt-2"><strong>Catatan admin:</strong> ${esc(o.catatan)}</div>`:""}${tgl?`<div class="small text-secondary mt-2">Diperbarui ${esc(tgl)}</div>`:""}${btn}</div>`;
}
async function cekStatus(raw){
 const kode=normKode(raw),err=$("#kodeErr");$("#kode").value=kode;
 if(!kodeOk(kode)){err.hidden=false;$("#statusHasil").innerHTML="";return}
 err.hidden=true;$("#statusHasil").innerHTML='<div class="text-center py-3"><div class="spinner-border text-primary"></div></div>';renderStatus(kode,await cariOrder(kode))}
$("#statusForm").addEventListener("submit",e=>{e.preventDefault();cekStatus($("#kode").value)});
const q0=new URLSearchParams(location.search).get("kode");if(q0)cekStatus(q0);
