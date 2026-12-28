const $ = s => document.querySelector(s);
const aman = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
async function api(url, method = 'GET', body) {
  const r = await fetch('/api/' + url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
    .catch(() => { throw new Error('Tidak bisa terhubung ke server'); });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401 && url !== 'login') location.href = '/';
  if (!r.ok) throw new Error(data.error || 'Terjadi kesalahan');
  return data;
}
function pesan(teks, error) { const p = $('#pesan'); p.textContent = teks; p.style.color = error ? '#b91c1c' : '#047857'; }
async function aksi(fn, sukses) {
  try { await fn(); await tampil(); pesan(sukses); } catch (e) { pesan(e.message, true); }
}
async function keluar() { await api('logout', 'POST'); location.href = '/'; }
const LABEL = { menunggu: 'Menunggu persetujuan admin', dipinjam: 'Sedang dipinjam', kembali_diajukan: 'Menunggu admin menerima buku', selesai: 'Selesai', ditolak: 'Ditolak' };
const kartuPinjam = (l, tombol = '') => `<div class="kartu mb-3"><b>${aman(l.judul)}</b>
  <p class="text-sm">${aman(l.username)} | ${LABEL[l.status]}${l.jatuh_tempo ? ' | batas ' + l.jatuh_tempo : ''}</p>
  ${l.terlambat ? '<p class="text-sm text-red-700">Terlambat: denda bersih-bersih perpus</p>' : ''}${tombol}</div>`;
