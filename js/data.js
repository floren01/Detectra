/* DATA YANG BISA KAMU UBAH: harga, paket, jenis tugas, portofolio, dan testimoni */
/* ===== DATA YANG BISA KAMU UBAH ===== */
const WA="6285712833094", MAIL="admin@koreksitugas.id";
const PKG=["Basic","Lengkap"];
const LEVELS=["SMP","SMA","Kuliah"];
const SERVICES={
 koreksi:{nama:"Koreksi Tugas",icon:"bi-pencil-square",
  sub:"Tugasmu diperiksa, lalu kamu menerima catatan revisi, penilaian, dan saran perbaikan.",
  harga:{SMP:[12000,22000],SMA:[15000,30000],Kuliah:[20000,35000]},
  paket:[
   ["Koreksi + saran perbaikan singkat","6–12 jam",["Koreksi ejaan, tata bahasa, dan kesalahan jawaban","Saran perbaikan singkat"]],
   ["Koreksi + komentar detail, nilai, dan cek ulang","12–48 jam",["Semua isi paket Basic","Komentar detail per bagian atau soal","Saran revisi yang terarah","Nilai beserta alasannya","1x cek ulang setelah kamu merevisi"]]],
  kartu:{SMP:["PR, esai, dan laporan sederhana.","6–24 jam"],SMA:["Makalah, esai, laporan, tugas bahasa.","6–24 jam"],Kuliah:["Jurnal, laporan, esai ilmiah.","6–48 jam"]}}};
const JENIS={SMP:["PR","Esai","Laporan sederhana","Ringkasan"],SMA:["Makalah","Esai","Laporan","Tugas bahasa"],Kuliah:["Jurnal","Laporan","Esai ilmiah","Makalah"]};

/* Portofolio: contoh hasil koreksimu.
   Tiap blok = 1 kartu. Ganti judul, jenjang, jenis, paket, dan penjelasan singkatnya.
   file   = file hasil tugas yang bisa dilihat pengunjung. Simpan di folder "Portofolio".
            PDF paling disarankan (tampil langsung di website). DOC/DOCX hanya bisa diunduh,
            atau tampil langsung bila website sudah online. JPG/PNG juga bisa.
   sampul = gambar sampul kartu (opsional, tanpa ekstensi juga boleh). Kalau kosong, sampul dibuat otomatis.
   Tambah kartu baru dengan menyalin satu blok. jenjang: "SMP", "SMA", "Kuliah". paket: "Basic" atau "Lengkap". */
const PORT=[
 {judul:"Koreksi Daftar Kosakata TOEIC (601–750)",jenjang:"Kuliah",jenis:"Kosakata TOEIC",paket:"Lengkap",
  deskripsi:"Koreksi daftar kosakata TOEIC nomor 601–750 beserta arti, jenis kata (PoS), dan contoh kalimatnya. 23 entri diperbaiki: arti diperjelas sesuai konteks dan contoh kalimat dibuat lebih alami. Di akhir dokumen ada catatan tambahan untuk beberapa kata. Bagian asli tidak diubah, hasil koreksi ditambahkan di bagian bawah.",
  sampul:"Portofolio/sampul1.png",file:"Portofolio/porto1.pdf"},
 {judul:"Koreksi Jawaban Manajemen Strategik",jenjang:"Kuliah",jenis:"Esai / Jawaban Uraian",paket:"Lengkap",
  deskripsi:"Koreksi lembar jawaban tugas Manajemen Strategik (5 soal: Red Ocean vs Blue Ocean, strategi generik Porter, implementasi diferensiasi, PESTEL, dan Lima Kekuatan Porter). Jawaban asli dibiarkan utuh, lalu di bagian akhir ditambahkan bagian \"Saran Perbaikan\" yang menunjukkan masalah tiap jawaban beserta usulan revisinya.",
  sampul:"Portofolio/sampul2.png",file:"Portofolio/porto2.pdf"}];

/* Testimoni: 10 kartu. Tiap kartu punya judul, jenjang, dan paket yang dipilih pelanggan,
   lalu 2 sampai 3 foto bukti chat di bawahnya. Simpan foto di folder "Review" dengan nama t1-1, t1-2, t1-3, t2-1, dst.
   Isi judul/jenjang/paket pada kartu yang sudah ada fotonya. Kartu yang fotonya kosong tampil sebagai kotak "segera hadir". */
const TESTI=[
 {judul:"",jenjang:"",paket:"",foto:["Review/pembayaran1.jpg","Review/t.jpg","Review/t1-3"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/pembayaran2.jpg","Review/testimoni2.jpg","Review/order2.jpg"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/pembayaran3.jpg","Review/testimoni3.jpg","Review/t3-3"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/pembayara4.jpg","Review/t4-2","Review/t4-3"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/pembayaran5.jpg","Review/t5-2","Review/t5-3"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/pembayaran6.jpg","Review/t6-2","Review/t6-3"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/pembayaran7.jpg","Review/t7-2","Review/t7-3"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/t8-1","Review/t8-2","Review/t8-3"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/t9-1","Review/t9-2","Review/t9-3"]},
 {judul:"",jenjang:"",paket:"",foto:["Review/t10-1","Review/t10-2","Review/t10-3"]},
];
/* ===== AKHIR DATA ===== */
