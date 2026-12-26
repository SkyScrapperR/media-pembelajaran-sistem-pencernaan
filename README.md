# Jelajah Pencernaan

Media pembelajaran digital interaktif dan aplikasi asesmen digital tentang sistem pencernaan manusia
untuk IPAS kelas V SD (Fase C). Dibuat untuk mata kuliah Teknologi Baru dalam Pengajaran dan Pembelajaran.

## Isi situs

| Halaman | Isi |
|---|---|
| `/` | Beranda dan alur penjelajahan |
| `/belajar/` | Media 3D: Organ apa ini?, Jelajah Tubuh, Perjalanan Nasi dengan narasi suara |
| `/belajar/#cermin` | Cermin Tubuh: organ 3D muncul di badan siswa lewat kamera, lalu siswa menunjuk letaknya |
| `/asesmen/` | Pusat asesmen dan kemajuan pemain |
| `/asesmen/cek-bekal.html` | Asesmen diagnostik: 6 soal dengan tingkat keyakinan |
| `/asesmen/pos.html?pos=1..6` | Asesmen formatif: 6 permainan dengan umpan balik langsung |
| `/asesmen/ujian.html` | Asesmen sumatif: 15 soal, nilai 0 sampai 100, pembahasan, sertifikat |
| `/asesmen/guru.html` | Dasbor kelas dari database, kisi-kisi, kunci jawaban, pedoman penskoran |
| `/asesmen/arena.html` | Arena Si Nasi: tujuh permainan bonus dengan rekor dan medali (tidak dinilai) |
| `/asesmen/bonus.html` | Basmi Kuman, salah satu permainan arena |
| `/kamus/` | Kamus Pencernaan: 33 istilah, bisa dicari dan didengarkan |

## Tokoh dan Arena Si Nasi

Si Nasi sang penjelajah ditemani enam penjaga pos (Gigo, Kero, Lambu, Hali, Kolo, Tiha) dan Si Kuman.
Semua tokoh digambar dengan SVG di `assets/tokoh.js`.

Arena Si Nasi (`asesmen/arena.html`) berisi tujuh permainan bonus. Setiap permainan punya rekor dan medali
perunggu, perak, dan emas, yang ikut tersimpan di database kelas. Berkas permainan dimuat hanya saat dibuka.

| Permainan | Berkas | Materi |
|---|---|---|
| Nasi Berlari | `asesmen/arena/lari.js` | Urutan saluran pencernaan (TP 3) |
| Dorong Peristaltik | `asesmen/arena/peristaltik.js` | Gerak peristaltik kerongkongan (TP 3) |
| Pabrik Pencernaan | `asesmen/arena/pabrik.js` | Pencernaan mekanik dan kimiawi (TP 4) |
| Piring Sehat | `asesmen/arena/piring.js` | Menjaga kesehatan pencernaan (TP 5) |
| Fakta atau Mitos? | `asesmen/arena/fakta.js` | Fungsi organ dan miskonsepsi (TP 2) |
| Memori Organ | `asesmen/arena/memori.js` | Organ dan fungsinya (TP 2) |
| Basmi Kuman | `asesmen/bonus.js` | Asam lambung dan kebersihan (TP 5) |

## Cermin Tubuh

`belajar/cermin.js` memakai kamera dan pelacak gerak badan untuk menaruh organ 3D di badan siswa, lalu memberi tantangan
menunjuk letak lima organ (TP 1). Gambar kamera hanya diolah di perangkat: tidak direkam, tidak disimpan, dan tidak dikirim.
Pelacaknya MediaPipe Pose Landmarker 0.10.21 (lisensi Apache 2.0) di `assets/pustaka/pose/`, sekitar 8 MB dan baru diunduh saat dibuka.
Versi 1.x sengaja tidak dipakai karena mengirim catatan pemakaian ke Google.

## Latar Hutan Jonjot

`assets/selam.js` menggambar jonjot usus halus 3D di halaman utama langsung dengan WebGL, tanpa gambar dan tanpa video (7 KB).
Jonjot bergoyang mengikuti kursor dan menyala bergelombang saat latar diketuk. Ketajamannya turun sendiri di perangkat lambat,
lalu berhenti bergerak bila tetap berat. Perangkat tanpa kartu grafis memakai latar 2D di `assets/inti.js`.

## Akun siswa dan database kelas

Siswa menekan **Masuk kelas** di Peta Petualangan, memilih kelas A, B, atau C, menulis nama, lalu memilih dua gambar rahasia.
Satu nama hanya bisa dipakai satu anak di tiap kelas. Gambar rahasia dipakai untuk masuk lagi dari perangkat lain.
Progres disimpan di perangkat dan dikirim ke server (`api/jp.js`, satu berkas JSON per siswa di Vercel Blob privat).
Tanpa internet permainan tetap berjalan, dan hasilnya dikirim saat internet kembali.

Halaman guru memeriksa kata sandi di server (variabel lingkungan `GURU_SANDI`), lalu menampilkan dasbor kelas:
daftar siswa, perkembangan dari Cek Bekal ke ujian pertama (N-gain), ketercapaian tiap tujuan pembelajaran, lima butir ujian tersulit, peta miskonsepsi, dan unduhan CSV.
Guru dapat mengatur ulang gambar rahasia siswa, menghapus siswa, atau menghapus data satu kelas.
Yang disimpan hanya nama yang diketik siswa, kelas, dan hasil asesmennya.

Variabel lingkungan server: `BLOB_READ_WRITE_TOKEN` (dari Vercel Blob), `GURU_SANDI`, `JP_RAHASIA`.

## Panduan pengenalan

`assets/pandu.js` menampilkan panduan langkah demi langkah untuk pengguna baru: layar meredup, satu bagian disorot,
dan Si Nasi menjelaskan fungsinya. Panduan muncul otomatis sekali di beranda, peta asesmen, awal pos, tiap jenis
permainan, Cek Bekal, Ujian, dan tiap kegiatan media 3D. Tombol tanda tanya mengulang panduan kapan saja.

## Dipakai tanpa internet dan dipasang sebagai aplikasi

`sw.js` menyimpan setiap berkas yang pernah dibuka, sehingga situs tetap berjalan saat internet putus.
Tombol "Simpan untuk tanpa internet" di beranda mengunduh semua halaman, mesin 3D, dan rekaman suara sekaligus.
Dengan `manifest.webmanifest`, situs dapat dipasang ke layar utama HP atau laptop seperti aplikasi.

## Susunan file

- `assets/` dipakai bersama: `tema.css` (tampilan), `inti.js` (penyimpan progres, bunyi), `soal.js` (bank soal), `peta.js` (gambar tubuh 2D).
- `belajar/` berisi media 3D yang dipecah menjadi `gaya.css`, `data.js` (materi dan narasi), `tubuh.js` (model tubuh), dan `app.js`.
- `asesmen/` berisi satu file JavaScript untuk setiap halaman.

Setiap halaman hanya memuat file yang dibutuhkannya. Mesin 3D (three.js) hanya dimuat di `/belajar/`.
Pos Pemeriksaan juga dapat dibuka dari dalam Perjalanan Nasi dan baru dimuat saat tombolnya ditekan.

Mesin 3D (three.js r128, lisensi MIT) serta huruf Fredoka dan Lexend (SIL Open Font License 1.1) disimpan di `assets/pustaka/`,
jadi situs tidak bergantung pada situs lain.

## Menjalankan

Situs ini HTML, CSS, dan JavaScript biasa. Di Vercel, `build.js` hanya menyalin berkas situs ke `public/`,
dan setiap pembaruan di cabang `main` langsung tayang. Di laptop, jalankan server statis di folder ini, misalnya:

```
python -m http.server 8000
```

lalu buka `http://localhost:8000`. Untuk mencoba akun siswa dan dasbor guru di laptop, jalankan `GURU_SANDI=coba node tools/dev.js`
(data disimpan di folder sementara).

## Rekaman narasi

Semua suara memakai rekaman MP3 di folder `audio/`, sehingga suaranya sama di semua peramban.
Ada dua rekaman yang bisa dipilih:

| Rekaman | Folder | Keterangan |
|---|---|---|
| Vey (bawaan) | `audio/` dan `audio/asesmen/` | ElevenLabs eleven_v4. Narator: Vey; Si Nasi: Bombolong |
| Gadis | `audio/gadis/` dan `audio/asesmen/gadis/` | edge-tts `id-ID-GadisNeural` |

Pilihan rekaman ada di panel suara media 3D dan di panel musik (Suara pembaca dan Si Nasi) halaman lain.
Bila sebuah kalimat belum punya rekaman Vey, manifest menunjuk ke rekaman Gadis. Sebaliknya, kalimat yang teksnya sudah diperbarui tetapi belum punya rekaman Gadis baru memakai rekaman Vey. Bila tidak ada rekaman sama sekali,
media memakai suara bahasa Indonesia bawaan peramban.

Teks narasi ada di `narasi.json`, teks asesmen disusun dari `assets/soal.js` (`node tools/suara_asesmen.js`).
Setelah rekaman baru ditaruh di folder, susun ulang manifest:

```
node tools/suara_asesmen.js > asesmen.json
python tools/susun_rekaman.py narasi.json asesmen.json
```

Rekaman Gadis dapat dibuat ulang dengan [edge-tts](https://github.com/rany2/edge-tts):

```
pip install edge-tts
python tools/gen_audio.py narasi.json audio/gadis
TANPA_CONTOH=1 python tools/gen_audio.py asesmen.json audio/asesmen/gadis
```

## Musik dan efek bunyi

`assets/audio.js` menyusun 8 lagu latar langsung dengan Web Audio (tanpa file): Petualangan Si Nasi,
Riang Ceria, Tenang Berpikir, Gelembung Mimpi, Pantai Tropis, Jalan-jalan Santai, Robot 8-bit, dan Pesta Juara.
Mode Otomatis berganti lagu sendiri sekitar setiap satu menit: daftar ceria di beranda, peta, dan pos;
daftar tenang di Cek Bekal dan Ujian. Pemain bisa memilih satu lagu, mengatur volume, serta mematikan musik,
efek bunyi, atau suara Si Nasi dari tombol musik di pojok kanan atas.
