# Perpustakaan Sirah Nabawiyyah

Aplikasi web peminjaman buku sirah nabawiyyah. Anggota dapat melihat katalog dan meminjam buku, sedangkan admin mengelola data buku serta menyetujui peminjaman dan pengembalian.

## Aplikasi online
https://perpus-siroh-921b3.containers.snapdeploy.app/

Catatan: aplikasi berjalan di paket gratis yang tidur saat sepi. Jika halaman belum muncul, tunggu 1-2 menit lalu muat ulang.

## Akun
- Admin: nama `admin`, password diberikan lewat catatan pengumpulan tugas
- Anggota: daftar sendiri lewat tombol di halaman login

## Fitur
- Login, logout, dan pendaftaran akun (admin dan anggota)
- Katalog dan detail buku, dengan info tambahan dari Google Books API
- Peminjaman maksimal 2 buku selama 7 hari, perlu persetujuan admin
- Pengembalian buku yang dikonfirmasi admin
- Admin: tambah, ubah, dan hapus buku (soft delete), serta proses pinjaman
- Validasi di sisi client dan server

## Teknologi
HTML, JavaScript, Tailwind CSS, Node.js, Express, MySQL (TiDB Cloud).

## Cara menjalankan di komputer sendiri
1. Pasang Node.js dan jalankan MySQL (misalnya lewat XAMPP)
2. Salin `.env.example` menjadi `.env`, lalu isi `JWT_SECRET` dan `ADMIN_PASSWORD`
3. `npm install`
4. `npm run dev`
5. Buka http://localhost:3000

Database dan tabel dibuat otomatis saat server pertama kali dijalankan.

## Deploy
- Aplikasi: SnapDeploy (dari repositori GitHub ini, memakai `Dockerfile`)
- Database: TiDB Cloud Starter (kompatibel MySQL)
- Kredensial disimpan sebagai environment variables dan tidak masuk repositori

## Struktur folder
- `server.js` : rute API
- `src/` : koneksi database dan logika bisnis
- `public/` : tampilan (HTML, CSS, JS)

Dibuat oleh Muhammad Nadjib Faqih untuk Tugas Akhir Pengembangan Aplikasi Web. 