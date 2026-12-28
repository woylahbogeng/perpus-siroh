let buku = [];
async function tampil() {
  const [hal, id] = (location.hash.slice(1) || 'katalog').split('-');
  document.querySelectorAll('a.menu').forEach(a => a.classList.toggle('aktif', a.hash === '#' + hal));
  $('#isi').textContent = 'Memuat...'; pesan('');
  try {
    if (hal === 'katalog' || hal === 'detail') {
      buku = await api('books');
      if (hal === 'detail') return detail(buku.find(b => b.id == id));
      $('#isi').innerHTML = `<h1 class="judul text-2xl mb-4">Katalog buku</h1><div class="grid-buku">${buku.map(b =>
        `<a class="kartu" href="#detail-${b.id}"><b class="judul">${aman(b.judul)}</b><p>${aman(b.penulis)}</p><p class="text-sm">Tersedia: ${b.tersedia}</p></a>`).join('') || 'Belum ada buku.'}</div>`;
      return;
    }
    const semua = await api('loans');
    const filter = { peminjaman: l => ['menunggu', 'dipinjam'].includes(l.status), pengembalian: l => ['dipinjam', 'kembali_diajukan'].includes(l.status), riwayat: () => true }[hal];
    $('#isi').innerHTML = `<h1 class="judul text-2xl mb-4 capitalize">${aman(hal)}</h1>` + (semua.filter(filter || (() => false)).map(l =>
      kartuPinjam(l, hal === 'pengembalian' && l.status === 'dipinjam' ? `<button class="tombol mt-2" onclick="kembali(${l.id})">Kembalikan buku</button>` : '')).join('') || 'Belum ada data.');
  } catch (e) { $('#isi').textContent = ''; pesan(e.message, true); }
}
function detail(b) {
  if (!b) return $('#isi').textContent = 'Buku tidak ditemukan.';
  $('#isi').innerHTML = `<div class="kartu max-w-2xl"><h1 class="judul text-2xl">${aman(b.judul)}</h1><p>${aman(b.penulis)}</p>
    <p class="my-2">${aman(b.deskripsi)}</p><p>Tersedia: ${b.tersedia}</p>
    <button class="tombol my-3" ${b.tersedia > 0 ? '' : 'disabled'} onclick="pinjam(${b.id})">Pinjam buku</button>
    <div id="google" class="text-sm">Memuat info Google Books...</div></div>`;
  const el = $('#google');
  api(`books/${b.id}/info`).then(g => el.innerHTML = g.judul
    ? `<b>Dari Google Books: ${aman(g.judul)}</b>${g.sampul ? `<img class="my-2" src="${aman(g.sampul)}" alt="Sampul">` : ''}<p>${aman(g.deskripsi?.slice(0, 500))}</p>`
    : 'Tidak ada info di Google Books.').catch(e => el.textContent = e.message);
}
function pinjam(bookId) {
  if (confirm('Peraturan:\n- Lama pinjam maksimal 7 hari\n- Maksimal 2 buku\n- Harus disetujui admin\n- Denda terlambat: bersih-bersih perpus\n\nAjukan pinjaman?'))
    aksi(() => api('loans', 'POST', { bookId }), 'Terkirim. Lapor ke admin untuk disetujui.');
}
const kembali = id => aksi(() => api(`loans/${id}/kembali`, 'PATCH'), 'Serahkan buku ke admin.');
window.onhashchange = tampil; tampil();
