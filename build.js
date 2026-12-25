/* Dipakai Vercel saat ada pembaruan di GitHub: menyalin berkas situs ke folder public/.
   Di laptop situs tetap bisa dijalankan tanpa langkah ini. */
const fs = require('fs');
fs.rmSync('public', { recursive: true, force: true });
fs.mkdirSync('public');
for (const n of ['index.html', 'beranda.js', 'sw.js', 'manifest.webmanifest', 'assets', 'belajar', 'asesmen', 'kamus', 'audio']) {
  fs.cpSync(n, 'public/' + n, { recursive: true });
}
console.log('situs siap di public/');
