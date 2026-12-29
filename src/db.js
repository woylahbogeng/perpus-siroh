const mysql = require('mysql2/promise');
const e = process.env;
const ssl = e.DB_SSL === 'true' ? { minVersion: 'TLSv1.2' } : undefined;
const cfg = { host: e.DB_HOST, port: e.DB_PORT, user: e.DB_USER, password: e.DB_PASSWORD, ssl };
const pool = mysql.createPool({ ...cfg, database: e.DB_NAME, dateStrings: true });

async function init() {
  try {
    const c = await mysql.createConnection(cfg);
    await c.query(`CREATE DATABASE IF NOT EXISTS \`${e.DB_NAME}\``);
    await c.end();
  } catch (err) { console.log('Lewati buat database:', err.message); }
  await pool.query(`CREATE TABLE IF NOT EXISTS users(
    id INT AUTO_INCREMENT PRIMARY KEY, username VARCHAR(30) UNIQUE NOT NULL, password VARCHAR(100) NOT NULL)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS books(
    id INT AUTO_INCREMENT PRIMARY KEY, judul VARCHAR(150) NOT NULL, penulis VARCHAR(100) NOT NULL,
    stok INT NOT NULL, deskripsi TEXT, deleted_at DATETIME NULL)`);
  await pool.query(`CREATE TABLE IF NOT EXISTS loans(
    id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NOT NULL, book_id INT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'menunggu', diajukan DATETIME DEFAULT CURRENT_TIMESTAMP,
    jatuh_tempo DATE NULL, dikembalikan DATE NULL,
    FOREIGN KEY(user_id) REFERENCES users(id), FOREIGN KEY(book_id) REFERENCES books(id))`);
  const [[{ n }]] = await pool.query('SELECT COUNT(*) n FROM books');
  if (!n) await pool.query('INSERT INTO books(judul,penulis,stok) VALUES ?', [[
    ['Ar-Rahiq al-Makhtum', 'Shafiyyurrahman al-Mubarakfuri', 3],
    ['Sirah Nabawiyah', 'Ibnu Hisyam', 2],
    ['Fiqh as-Sirah', 'Muhammad Sa\'id Ramadhan al-Buthi', 2],
    ['Nurul Yaqin', 'Muhammad al-Khudhari', 4]]]);
}
module.exports = { pool, init };
