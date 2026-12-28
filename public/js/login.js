let daftar = false;
$('#ganti').onclick = () => {
  daftar = !daftar; pesan('');
  $('#form .tombol').textContent = daftar ? 'Daftar' : 'Masuk';
  $('#ganti').textContent = daftar ? 'Sudah punya akun? Masuk' : 'Buat nama dan password baru';
};
$('#form').onsubmit = async e => {
  e.preventDefault();
  const username = $('#username').value.trim(), password = $('#password').value, btn = $('#form .tombol');
  if (!/^\w{3,30}$/.test(username)) return pesan('Nama 3-30 karakter tanpa spasi (huruf, angka, _)', true);
  if (!password || (daftar && password.length < 6)) return pesan('Password minimal 6 karakter', true);
  btn.disabled = true; pesan('Memproses...');
  try {
    const u = await api(daftar ? 'register' : 'login', 'POST', { username, password });
    if (daftar) { $('#ganti').click(); pesan('Akun jadi. Silakan masuk.'); }
    else location.href = u.role === 'admin' ? 'admin.html' : 'member.html';
  } catch (err) { pesan(err.message, true); }
  btn.disabled = false;
};
