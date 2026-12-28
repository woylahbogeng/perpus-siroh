require('dotenv').config({ quiet: true });
const express = require('express'), jwt = require('jsonwebtoken'), bcrypt = require('bcryptjs');
const { pool, init } = require('./src/db');
const s = require('./src/service');
const { JWT_SECRET, ADMIN_USERNAME, ADMIN_PASSWORD, PORT = 3000 } = process.env;
if (!JWT_SECRET || !ADMIN_PASSWORD) { console.error('Isi JWT_SECRET dan ADMIN_PASSWORD di file .env'); process.exit(1); }

const app = express();
app.use(express.json(), require('cookie-parser')(), express.static('public'));

function login(res, user) {
  res.cookie('token', jwt.sign(user, JWT_SECRET, { expiresIn: '8h' }),
    { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 288e5 });
  res.json(user);
}
const auth = role => (req, res, next) => {
  try { req.user = jwt.verify(req.cookies.token, JWT_SECRET); } catch { return res.status(401).json({ error: 'Silakan login' }); }
  if (role && req.user.role !== role) return res.status(403).json({ error: 'Akses ditolak' });
  next();
};
function kredensial(body = {}) {
  const username = String(body.username || '').trim(), password = String(body.password || '');
  if (!/^\w{3,30}$/.test(username)) s.fail('Nama 3-30 karakter: huruf, angka, atau _');
  if (password.length < 6 || password.length > 72) s.fail('Password 6-72 karakter');
  return { username, password };
}

app.post('/api/register', async (req, res) => {
  const { username, password } = kredensial(req.body);
  if (username.toLowerCase() === ADMIN_USERNAME.toLowerCase()) s.fail('Nama itu tidak bisa dipakai');
  try {
    await pool.query('INSERT INTO users(username,password) VALUES(?,?)', [username, await bcrypt.hash(password, 10)]);
  } catch (e) { if (e.code === 'ER_DUP_ENTRY') s.fail('Nama sudah dipakai', 409); throw e; }
  res.status(201).json({ ok: true });
});
app.post('/api/login', async (req, res) => {
  const username = String(req.body?.username || '').trim(), password = String(req.body?.password || '');
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) return login(res, { id: 0, username, role: 'admin' });
  const [[u]] = await pool.query('SELECT * FROM users WHERE username=?', [username]);
  if (!u || !await bcrypt.compare(password, u.password)) s.fail('Nama atau password salah', 401);
  login(res, { id: u.id, username: u.username, role: 'anggota' });
});
app.post('/api/logout', (req, res) => res.clearCookie('token').json({ ok: true }));
app.get('/api/me', auth(), (req, res) => res.json(req.user));

app.get('/api/books', auth(), async (req, res) => res.json((await pool.query(s.SQL_BUKU + ' ORDER BY b.judul'))[0]));
app.get('/api/books/:id/info', auth(), async (req, res) => {
  const [[b]] = await pool.query(s.SQL_BUKU + ' AND b.id=?', [req.params.id]);
  if (!b) s.fail('Buku tidak ditemukan', 404);
  res.json(await s.infoGoogle(b.judul, b.penulis));
});
app.post('/api/books', auth('admin'), async (req, res) => {
  await pool.query('INSERT INTO books(judul,penulis,stok,deskripsi) VALUES(?,?,?,?)', s.cekBuku(req.body));
  res.status(201).json({ ok: true });
});
app.put('/api/books/:id', auth('admin'), async (req, res) => {
  const [r] = await pool.query('UPDATE books SET judul=?,penulis=?,stok=?,deskripsi=? WHERE id=? AND deleted_at IS NULL',
    [...s.cekBuku(req.body), req.params.id]);
  if (!r.affectedRows) s.fail('Buku tidak ditemukan', 404);
  res.json({ ok: true });
});
app.delete('/api/books/:id', auth('admin'), async (req, res) => { // soft delete
  const [r] = await pool.query(`UPDATE books SET deleted_at=NOW() WHERE id=? AND deleted_at IS NULL
    AND NOT EXISTS(SELECT 1 FROM loans WHERE book_id=books.id AND status IN ${s.AKTIF})`, [req.params.id]);
  if (!r.affectedRows) s.fail('Buku masih dipinjam atau tidak ada', 409);
  res.json({ ok: true });
});

app.get('/api/loans', auth(), async (req, res) => res.json(await s.daftarPinjaman(req.user.id)));
app.post('/api/loans', auth('anggota'), async (req, res) => {
  await s.pinjam(req.user.id, Number(req.body?.bookId));
  res.status(201).json({ ok: true });
});
app.patch('/api/loans/:id/kembali', auth('anggota'), async (req, res) => {
  const [r] = await pool.query("UPDATE loans SET status='kembali_diajukan' WHERE id=? AND user_id=? AND status='dipinjam'",
    [req.params.id, req.user.id]);
  if (!r.affectedRows) s.fail('Pinjaman tidak bisa dikembalikan', 409);
  res.json({ ok: true });
});
app.patch('/api/loans/:id', auth('admin'), async (req, res) => {
  await s.prosesAdmin(req.params.id, req.body?.aksi);
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Server bermasalah, coba lagi' : err.message });
});
init().then(() => app.listen(PORT, () => console.log(`Buka http://localhost:${PORT}`)))
  .catch(e => { console.error('Gagal konek MySQL. Sudah Start di XAMPP?', e.message); process.exit(1); });
