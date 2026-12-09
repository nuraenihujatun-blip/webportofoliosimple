SIPUS - Sistem Informasi Perpustakaan
=====================================

CARA MENJALANKAN
1. Ekstrak folder project_perpustakaan.
2. Salin folder perpustakaan ke folder project pada website portofolio:
   WEBPORTOFOLIOHUJATUN/project/perpustakaan/
3. Pastikan susunannya:
   project/
     perpustakaan/
       index.html
       css/style.css
       js/script.js
4. Jalankan index.html menggunakan Live Server di VS Code.
5. Dari halaman portofolio, gunakan tautan:
   project/perpustakaan/index.html

FITUR
- Dashboard statistik koleksi, anggota, dan transaksi.
- CRUD data buku (tambah, edit, hapus).
- CRUD data anggota (tambah, edit, hapus).
- Peminjaman buku dengan validasi stok dan tanggal.
- Pengembalian buku yang menambah stok kembali.
- Pencarian data buku, anggota, dan transaksi.
- Laporan dan cetak laporan.
- Tampilan responsif menggunakan Bootstrap 5.

CATATAN PENTING
- Ini adalah proyek frontend untuk demonstrasi/tugas kuliah.
- Data disimpan pada localStorage browser, bukan database server.
- Data hanya tersedia pada browser/perangkat yang digunakan.
- Bootstrap dan Bootstrap Icons dimuat dari CDN, sehingga memerlukan internet.
- Data awal contoh dapat diubah atau dihapus melalui aplikasi.
- Untuk penggunaan nyata multi-pengguna, diperlukan backend, autentikasi,
  database, validasi server, dan pengaturan hak akses.
