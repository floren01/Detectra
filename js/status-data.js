/* DATA STATUS ORDER (diisi admin).
   Cara pakai: saat ada pesanan masuk lewat WhatsApp, salin "Kode order" dari pesannya,
   lalu tambahkan satu baris di ORDERS. Ubah "status" kalau progresnya berubah, lalu unggah ulang file ini.
   status harus persis salah satu dari STATUS_STEPS di bawah (atau "Dibatalkan").
   Jangan isi nama atau data pribadi pelanggan di sini, karena file ini bisa dilihat publik.
   update  = tanggal terakhir diperbarui (tahun-bulan-tanggal).
   catatan = pesan singkat untuk pelanggan (boleh kosong).

   Contoh (hapus tanda komentar kalau mau dipakai):
   {kode:"DTX-AB12CD", status:"Sedang dikoreksi", update:"2026-12-17", catatan:"Estimasi selesai besok siang."},
*/
const STATUS_STEPS=[
 ["Menunggu pembayaran","Pesanan diterima. Silakan selesaikan pembayaran sesuai arahan admin."],
 ["Pembayaran diterima","Pembayaran sudah dikonfirmasi. Tugasmu masuk antrean koreksi."],
 ["Sedang dikoreksi","Tugasmu sedang diperiksa dan dibuatkan catatan revisi."],
 ["Selesai","Koreksi selesai. Hasilnya dikirim lewat WhatsApp."]
];
const ORDERS=[
 // Tambahkan pesanan di sini
];
