/* Service worker Detectra: membuat aplikasi bisa dipasang dan tampilan dasarnya tetap terbuka tanpa internet.
   Data pesanan TIDAK disimpan di sini; permintaan ke database selalu langsung ke internet. */
const VERSI="dtx-v1";
const INTI=["aplikasi.html","css/style.css","js/data.js","js/status-data.js","js/umum.js","js/supabase-config.js","js/app.js","Logo/logodetectra.png","Logo/icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VERSI).then(c=>c.addAll(INTI)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSI).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==location.origin)return; // CDN, Supabase, dll: langsung ke jaringan
 e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(VERSI).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==="navigate"?caches.match("aplikasi.html"):undefined))));
});
