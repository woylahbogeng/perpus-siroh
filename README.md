# Perpustakaan Sirah Nabawiyyah

Aplikasi web peminjaman buku sirah nabawiyyah. Anggota dapat melihat katalog dan meminjam buku, sedangkan admin mengelola data buku serta menyetujui peminjaman dan pengembalian.

## Fitur
- Login, logout, dan pendaftaran akun (admin dan anggota)
- Katalog dan detail buku, dengan info tambahan dari Google Books API
- Peminjaman maksimal 2 buku selama 7 hari, dan perlu persetujuan admin
- Pengembalian buku yang dikonfirmasi admin
- Admin: tambah, ubah, dan hapus buku (soft delete), serta proses pinjaman
- Validasi di sisi client dan server

## Teknologi
HTML, JavaScript, Tailwind CSS, Node.js, Express, MySQL.

## Cara menjalankan
1. Pasang Node.js dan jalankan MySQL (bisa lewat XAMPP)
2. Salin `.env.example` menjadi `.env`, lalu isi `JWT_SECRET` dan `ADMIN_PASSWORD`
3. `npm install`
4. `npm run dev`
5. Buka http://localhost:3000

Database dan tabel dibuat otomatis saat server pertama kali dijalankan.

## Akun
- Admin: nama `admin`, password sesuai `ADMIN_PASSWORD` di `.env`
- Anggota: daftar lewat tombol di halaman login

## Struktur folder
- `server.js` : rute API
- `src/` : koneksi database dan logika bisnis
- `public/` : tampilan (HTML, CSS, JS)
 

Dibuat oleh [muhammad_nadjib_faqih] untuk Tugas Akhir Pengembangan Aplikasi Web. 