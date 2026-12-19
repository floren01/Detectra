/* Tombol dan kotak chat WhatsApp (ada di semua halaman) */
function waGreeting(){
 const lv=LEVELS.map(l=>`• Koreksi Tugas ${l}: mulai ${rp(SERVICES.koreksi.harga[l][0])}`).join("\n");
 const pk=SERVICES.koreksi.paket.map((p,i)=>`• ${PKG[i]}: ${p[0]}`).join("\n");
 return `Halo Detectra 👋\n\nSaya lihat website Detectra dan ingin tanya soal jasa koreksi tugas. Boleh dibantu?\n\n*Layanan yang saya lihat*\n${lv}\n\n*Pilihan paket*\n${pk}\n\n*Yang ingin saya konsultasikan*\nJenjang: \nJenis tugas: \nDeadline: \n\nTerima kasih 🙏`}

// WhatsApp: widget "ada yang bisa dibantu"
const waLink=t=>`https://wa.me/${WA}?text=${encodeURIComponent(t)}`;
$("#waFoot").href=waLink(waGreeting());
$("#waOffer").innerHTML=LEVELS.map(l=>`<div class="small">• Koreksi Tugas ${l}, mulai ${rp(SERVICES.koreksi.harga[l][0])}</div>`).join("")+`<div class="small mt-1 text-secondary">Paket: ${PKG.join(", ")}</div>`;
const WA_TOPICS=[
 ["bi-cash-coin","Tanya harga & paket","Halo Detectra 👋\nSaya ingin tahu detail harga dan perbedaan paket Basic dan Lengkap untuk koreksi tugas. Boleh dijelaskan?"],
 ["bi-pencil-square","Mau order koreksi tugas","Halo Detectra 👋\nSaya ingin order koreksi tugas.\n\nJenjang: \nJenis tugas: \nPaket: \nDeadline: "],
 ["bi-clock","Tanya lama proses koreksi","Halo Detectra 👋\nBerapa lama proses koreksi untuk tugas saya? Saya butuh hasilnya sebelum deadline."],
 ["bi-chat-dots","Tanya hal lain",waGreeting()]];
$("#waQuick").innerHTML=WA_TOPICS.map(t=>`<a class="btn btn-outline-success btn-sm text-start" target="_blank" rel="noopener" href="${waLink(t[2])}"><i class="bi ${t[0]}"></i> ${t[1]}</a>`).join("");
function waToggle(open){$("#waBox").hidden=!open;$("#waFloat").setAttribute("aria-expanded",open)}
$("#waFloat").onclick=()=>waToggle($("#waBox").hidden);
$("#waClose").onclick=()=>waToggle(false);
addEventListener("keydown",e=>{if(e.key=="Escape")waToggle(false)});
