// Logika bisnis (terpisah dari tampilan)
const { pool } = require('./db');
const AKTIF = "('menunggu','dipinjam','kembali_diajukan')";
const fail = (msg, status = 400) => { throw Object.assign(new Error(msg), { status }); };

const SQL_BUKU = `SELECT b.id,b.judul,b.penulis,b.stok,b.deskripsi,
  b.stok-(SELECT COUNT(*) FROM loans l WHERE l.book_id=b.id AND l.status IN ${AKTIF}) tersedia
  FROM books b WHERE b.deleted_at IS NULL`;

function cekBuku(d = {}) {
  const judul = String(d.judul || '').trim(), penulis = String(d.penulis || '').trim();
  const stok = Number(d.stok), deskripsi = String(d.deskripsi || '').trim().slice(0, 1000);
  if (!judul || judul.length > 150) fail('Judul wajib diisi (maks. 150 huruf)');
  if (!penulis || penulis.length > 100) fail('Penulis wajib diisi (maks. 100 huruf)');
  if (d.stok === '' || !Number.isInteger(stok) || stok < 0 || stok > 999) fail('Stok harus angka 0-999');
  return [judul, penulis, stok, deskripsi];
}

async function pinjam(userId, bookId) {
  const c = await pool.getConnection();
  try {
    await c.beginTransaction();
    await c.query('SELECT id FROM users WHERE id=? FOR UPDATE', [userId]);
    const [[buku]] = await c.query('SELECT stok FROM books WHERE id=? AND deleted_at IS NULL FOR UPDATE', [bookId]);
    if (!buku) fail('Buku tidak ditemukan', 404);
    const [aktif] = await c.query(`SELECT book_id FROM loans WHERE user_id=? AND status IN ${AKTIF}`, [userId]);
    if (aktif.length >= 2) fail('Maksimal 2 buku');
    if (aktif.some(l => l.book_id === bookId)) fail('Buku ini sudah kamu ajukan');
    const [[{ n }]] = await c.query(`SELECT COUNT(*) n FROM loans WHERE book_id=? AND status IN ${AKTIF} FOR UPDATE`, [bookId]);
    if (n >= buku.stok) fail('Stok habis');
    await c.query('INSERT INTO loans(user_id,book_id) VALUES(?,?)', [userId, bookId]);
    await c.commit();
  } catch (e) { await c.rollback(); throw e; } finally { c.release(); }
}

// aksi: [status asal, status baru, kolom tambahan]
const AKSI = {
  setujui: ['menunggu', 'dipinjam', ',jatuh_tempo=CURDATE()+INTERVAL 7 DAY'],
  tolak: ['menunggu', 'ditolak', ''],
  terima: ['kembali_diajukan', 'selesai', ',dikembalikan=CURDATE()']
};
async function prosesAdmin(id, aksi) {
  const a = Object.hasOwn(AKSI, aksi) && AKSI[aksi];
  if (!a) fail('Aksi tidak dikenal');
  const [r] = await pool.query(`UPDATE loans SET status=?${a[2]} WHERE id=? AND status=?`, [a[1], id, a[0]]);
  if (!r.affectedRows) fail('Data sudah diproses', 409);
}

async function daftarPinjaman(userId) {
  const [rows] = await pool.query(`SELECT l.id,l.status,l.jatuh_tempo,l.dikembalikan,b.judul,u.username,
    COALESCE(COALESCE(l.dikembalikan,CURDATE())>l.jatuh_tempo,0) terlambat
    FROM loans l JOIN books b ON b.id=l.book_id JOIN users u ON u.id=l.user_id
    ${userId ? 'WHERE l.user_id=?' : ''} ORDER BY l.id DESC`, userId ? [userId] : []);
  return rows;
}

async function infoGoogle(judul, penulis) {
  const key = (process.env.GOOGLE_BOOKS_KEY || '').length > 1 ? process.env.GOOGLE_BOOKS_KEY : '';
  const url = 'https://www.googleapis.com/books/v1/volumes?maxResults=1&q=' +
    encodeURIComponent(`${judul} ${penulis}`) + (key ? `&key=${key}` : '');
  const r = await fetch(url, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!r?.ok) fail('Info Google Books sedang tidak tersedia', 502);
  const v = (await r.json()).items?.[0]?.volumeInfo || {};
  return { sampul: v.imageLinks?.thumbnail?.replace('http:', 'https:'), deskripsi: v.description, judul: v.title };
}
module.exports = { fail, SQL_BUKU, AKTIF, cekBuku, pinjam, prosesAdmin, daftarPinjaman, infoGoogle };
