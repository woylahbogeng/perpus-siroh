let buku = [], edit = null;
async function tampil() {
  const hal = location.hash === '#pinjaman' ? 'pinjaman' : 'buku';
  document.querySelectorAll('a.menu').forEach(a => a.classList.toggle('aktif', a.hash === '#' + hal));
  try {
    const me = await api('me');
    if (me.role !== 'admin') return location.href = 'member.html';
    if (hal === 'pinjaman') {
      const tb = (l, a, t) => `<button class="tombol mt-2 mr-2" onclick="proses(${l.id},'${a}')">${t}</button>`;
      $('#isi').innerHTML = '<h1 class="judul text-2xl mb-4">Pinjaman</h1>' + ((await api('loans')).map(l => kartuPinjam(l,
        l.status === 'menunggu' ? tb(l, 'setujui', 'Setujui') + tb(l, 'tolak', 'Tolak') : l.status === 'kembali_diajukan' ? tb(l, 'terima', 'Terima buku') : '')).join('') || 'Belum ada pinjaman.');
      return;
    }
    buku = await api('books');
    const b = buku.find(x => x.id === edit) || {};
    $('#isi').innerHTML = `<h1 class="judul text-2xl mb-4">Data buku</h1>
      <form id="form" class="kartu grid gap-2 max-w-xl mb-4" novalidate>
      <input class="isian" name="judul" placeholder="Judul" value="${aman(b.judul)}">
      <input class="isian" name="penulis" placeholder="Penulis" value="${aman(b.penulis)}">
      <input class="isian" name="stok" type="number" placeholder="Stok" value="${aman(b.stok)}">
      <textarea class="isian" name="deskripsi" placeholder="Deskripsi">${aman(b.deskripsi)}</textarea>
      <button class="tombol">${edit ? 'Simpan perubahan' : 'Tambah buku'}</button></form>
      <div class="grid-buku">${buku.map(x => `<div class="kartu"><b>${aman(x.judul)}</b><p class="text-sm">${aman(x.penulis)} | stok ${x.stok}</p>
      <button class="tombol mr-2" onclick="ubah(${x.id})">Ubah</button><button class="tombol" onclick="hapus(${x.id})">Hapus</button></div>`).join('')}</div>`;
    $('#form').onsubmit = e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(e.target));
      if (!d.judul.trim() || !d.penulis.trim() || d.stok === '' || d.stok < 0 || d.stok > 999 || d.stok % 1) return pesan('Isi judul, penulis, dan stok 0-999', true);
      aksi(async () => { await api(edit ? 'books/' + edit : 'books', edit ? 'PUT' : 'POST', d); edit = null; }, 'Buku disimpan');
    };
  } catch (e) { $('#isi').textContent = ''; pesan(e.message, true); }
}
function ubah(id) { edit = id; tampil(); scrollTo(0, 0); }
function hapus(id) { if (confirm('Hapus buku ini?')) aksi(() => api('books/' + id, 'DELETE'), 'Buku dihapus'); }
const proses = (id, a) => aksi(() => api('loans/' + id, 'PATCH', { aksi: a }), 'Tersimpan');
window.onhashchange = () => { pesan(''); tampil(); }; tampil();
