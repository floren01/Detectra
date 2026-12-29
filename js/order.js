/* Halaman Order: form, validasi, simpan ke database, dan kirim ke WhatsApp */
// Form order
function fillJenis(){const j=$("#jenjang").value;$("#jenis").innerHTML=(j?[...JENIS[j],"Lainnya (tulis di catatan)"]:["Pilih jenjang dulu"]).map(x=>`<option>${x}</option>`).join("")}
function est(){const j=$("#jenjang").value;if(!j){$("#estimasi").textContent="Pilih jenjang dulu";return}
 $("#estimasi").textContent=rp(SERVICES.koreksi.harga[j][PKG.indexOf($("#paket").value)])}
$("#jenjang").onchange=()=>{fillJenis();est();chk($("#jenjang"))};$("#paket").onchange=est;fillJenis();
// Isi otomatis dari halaman Harga: order.html?jenjang=SMA&paket=Lengkap
(function(){const q=new URLSearchParams(location.search),j=q.get("jenjang"),p=q.get("paket");
 if(LEVELS.includes(j)){$("#jenjang").value=j;fillJenis()}
 if(PKG.includes(p))$("#paket").value=p;
 est()})();
$("#deadline").min=new Date().toISOString().slice(0,10);

const validators={
 nama:v=>v.trim().length>=3,
 kontak:v=>{v=v.trim();return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)||/^(\+?62|0)\d{8,13}$/.test(v.replace(/[\s-]/g,""))},
 jenjang:v=>!!v};
function chk(el){const ok=validators[el.id](el.value);el.classList.toggle("is-invalid",!ok);el.classList.toggle("is-valid",ok);return ok}
["nama","kontak","jenjang"].forEach(id=>$("#"+id).addEventListener("input",e=>chk(e.target)));

$("#file").onchange=e=>{const f=e.target.files[0],o=$("#fileInfo");if(!f){o.textContent="";return}
 const ok=/\.(pdf|docx?|jpe?g|png)$/i.test(f.name);
 if(!ok||f.size>10*1048576){e.target.value="";o.textContent="";toast(ok?"Ukuran file melebihi 10 MB.":"Format file harus PDF, DOC, JPG, atau PNG.","danger");return}
 o.textContent=`${f.name} (${f.size>1048576?(f.size/1048576).toFixed(2)+" MB":Math.ceil(f.size/1024)+" KB"})`};



// Simpan pesanan ke database (tanpa login) supaya dapat kode yang bisa dicek di Cek Status.
const DB_ON=!!(window.DTX_SUPABASE&&window.supabase&&window.DTX_SUPABASE.url&&!/GANTI/i.test(window.DTX_SUPABASE.url+window.DTX_SUPABASE.anonKey));
let _sb=null;
async function simpanPesanan(f){
 if(!DB_ON)return null;
 try{
  _sb=_sb||window.supabase.createClient(window.DTX_SUPABASE.url,window.DTX_SUPABASE.anonKey,{auth:{persistSession:false,autoRefreshToken:false}});
  let path=null,fname=null;
  if(f){fname=f.name;
   const uid=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():Date.now()+"-"+Math.random().toString(36).slice(2);
   path="tamu/"+uid+"-"+f.name.normalize("NFKD").replace(/[^\w.\-]+/g,"_").slice(-80);
   const up=await _sb.storage.from("tugas").upload(path,f,{contentType:f.type||undefined});if(up.error)throw up.error}
  const est=SERVICES.koreksi.harga[$("#jenjang").value][PKG.indexOf($("#paket").value)];
  const {data,error}=await _sb.rpc("buat_pesanan_tamu",{p_nama:$("#nama").value.trim(),p_kontak:$("#kontak").value.trim(),p_jenjang:$("#jenjang").value,p_jenis:$("#jenis").value,p_paket:$("#paket").value,p_deadline:$("#deadline").value||null,p_catatan:$("#catatan").value.trim()||null,p_estimasi:est,p_file_path:path,p_file_name:fname});
  if(error)throw error;return data||null;
 }catch(e){console.warn("Pesanan tidak tersimpan ke database:",e);return null}
}

function buildMsg(kode){const f=$("#file").files[0],S=SERVICES.koreksi,pi=PKG.indexOf($("#paket").value),dl=$("#deadline").value;
 const tgl=dl?new Date(dl+"T00:00:00").toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}):"-";
 return `Halo Detectra 👋\nSaya ingin memesan jasa koreksi tugas.\n\n*Kode order:* ${kode}\n\n*Data pemesan*\nNama: ${$("#nama").value.trim()}\nKontak: ${$("#kontak").value.trim()}\n\n*Detail pesanan*\nJenjang: ${$("#jenjang").value}\nJenis tugas: ${$("#jenis").value}\nPaket: ${$("#paket").value} (${S.paket[pi][0]})\nEstimasi biaya: ${$("#estimasi").textContent}\nEstimasi selesai: ${S.paket[pi][1]}\nDeadline: ${tgl}\nFile: ${f?f.name+(window.__tersimpan?" (sudah terunggah di sistem)":" (saya lampirkan di chat ini)"):"-"}\nCatatan: ${$("#catatan").value.trim()||"-"}\n\nMohon konfirmasi ketersediaan, total biaya, dan cara pembayarannya ya. Terima kasih 🙏`}
let pendingFile=null;
const canShareFile=f=>!!(f&&navigator.canShare&&navigator.canShare({files:[f]}));
function afterSend(kode,f,sent){
 $("#okInfo").hidden=!window.__tersimpan;
 const btn=$$("[data-send]");btn.forEach(b=>{b.disabled=false;if(b.dataset.old)b.innerHTML=b.dataset.old});
 pendingFile=f&&!sent?f:null;
 const box=$("#okFile");box.classList.toggle("d-none",!pendingFile);
 if(pendingFile){$("#okFileName").textContent=pendingFile.name;$("#okShare").classList.toggle("d-none",!canShareFile(pendingFile))}
 $("#okKode").textContent=kode;new bootstrap.Modal("#okModal").show();toast(sent?"Pesanan dan file terkirim.":"Pesanan berhasil dibuat.");
 $("#orderForm").reset();$$("#orderForm .is-valid,#orderForm .is-invalid").forEach(e=>e.classList.remove("is-valid","is-invalid"));$("#fileInfo").textContent="";fillJenis();est()}
$("#okShare").onclick=async()=>{if(!pendingFile)return;
 try{await navigator.share({files:[pendingFile],title:"File tugas Detectra",text:"File tugas untuk Detectra"});$("#okFile").classList.add("d-none");toast("File dikirim.")}
 catch(e){if(e.name!=="AbortError")toast("Gagal membagikan file. Lampirkan manual lewat WhatsApp.","danger")}};
$$("[data-send]").forEach(btn=>btn.onclick=async()=>{
 const ok=["nama","kontak","jenjang"].map(id=>chk($("#"+id))).every(Boolean);
 if(!ok){toast("Lengkapi data yang wajib diisi.","danger");return}
 const f=$("#file").files[0]||null;
 btn.dataset.old=btn.innerHTML;btn.disabled=true;btn.innerHTML='<span class="spinner-border spinner-border-sm"></span> Memproses...';
 const dbKode=await simpanPesanan(f);window.__tersimpan=!!dbKode;
 const kode=dbKode||"DTX-"+Math.random().toString(36).slice(2,8).toUpperCase(), msg=buildMsg(kode);
 const url=`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
 // HP: kirim file + teks langsung lewat menu Bagikan (pilih WhatsApp, lalu kontak Detectra)
 if(canShareFile(f)&&!dbKode){
  try{await navigator.share({files:[f],text:msg+"\n\n(Kirim ke WhatsApp Detectra: 0857-1283-3094)"});afterSend(kode,f,true);return}
  catch(e){if(e.name==="AbortError"){btn.disabled=false;btn.innerHTML=btn.dataset.old;return}}
 }
 // Komputer / browser tanpa dukungan: buka chat dengan teks, file dilampirkan manual
 setTimeout(()=>{if(!window.open(url,"_blank"))location.href=url;afterSend(kode,f,!!dbKode)},600)});
