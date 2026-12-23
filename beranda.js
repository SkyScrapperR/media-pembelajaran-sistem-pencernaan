/* Beranda: halaman depan sederhana, lalu halaman menu (#menu) berisi alur belajar, tiga pintu, dan tokoh */
(function () {
  'use strict';
  var el = JP.el, d = JP.data, pk = JP.pangkat();
  JP.audio.halaman('petualangan', 'ceria');
  var posSelesai = 0, bintang = 0;
  Object.keys(d.pos).forEach(function (k) { bintang += d.pos[k].bintang || 0; if (d.pos[k].bintang > 0) { posSelesai++; } });
  var ucap = el('span', { 'class': 'ucap', 'aria-live': 'polite' });
  /* kalimat muncul huruf demi huruf */
  var ketikan = null;
  function ketik(teks, bunyi) {
    clearInterval(ketikan); var i = 0; ucap.textContent = '';
    ketikan = setInterval(function () { i += 1; ucap.textContent = teks.slice(0, i); if (bunyi && i % 3 === 0) { JP.bunyi.blip(); } if (i >= teks.length) { clearInterval(ketikan); } }, 28);
  }
  var tombolNasi = el('button', { 'class': 'nasi-klik', type: 'button', 'aria-label': 'Ketuk Si Nasi untuk mendengar ucapannya', onclick: function () {
    var n = tombolNasi.firstChild; n.classList.remove('lompat'); void n.offsetWidth; n.classList.add('lompat'); JP.bunyi.pop();
    var t = JP.audio.nasi('halo'); if (t) { ketik(t, !d.vokal); } else { ketik(JP_SOAL.NASI.halo[Math.floor(Math.random() * 4)], true); }
  } }, JP.nasi(180, 'tawa'));
  var sapa = d.nama ? 'Halo lagi, ' + d.nama + '! Kamu sudah Tingkat ' + pk.tingkat + '. Lanjut, yuk!' : 'Halo! Aku Si Nasi. Ikut aku, yuk!';
  function pintu(kelas, href, tag, judul, teks, ajak, tk) {
    return el('a', { 'class': 'pintu ' + kelas, href: href }, [
      el('span', { 'class': 'tag', text: tag }), el('h2', { text: judul }), el('p', { text: teks }), el('span', { 'class': 'maju', text: ajak + ' →' }), tk
    ]);
  }
  /* alat tambahan: kamus, simpan untuk dipakai tanpa internet, dan pasang sebagai aplikasi */
  var tOffline = el('button', { 'class': 'btn', type: 'button', text: 'Simpan untuk tanpa internet', onclick: simpanOffline });
  var tPasang = el('button', { 'class': 'btn', type: 'button', hidden: true, text: 'Pasang sebagai aplikasi' });
  var alat = el('div', { 'class': 'alat' }, [el('a', { 'class': 'btn', href: 'kamus/', text: 'Kamus Pencernaan' }), tOffline, tPasang]);
  if (!('caches' in window) || !('serviceWorker' in navigator)) { tOffline.hidden = true; }
  try { if (localStorage.getItem('jp-offline') === '1') { tOffline.textContent = 'Tersimpan untuk tanpa internet ✓'; } } catch (e) { /* abaikan */ }
  var ajakan = null;
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ajakan = e; tPasang.hidden = false; });
  addEventListener('appinstalled', function () { tPasang.hidden = true; JP.toast('Terpasang! Cari ikon Si Nasi di layar utamamu.', 3600); });
  tPasang.addEventListener('click', function () { if (ajakan) { ajakan.prompt(); ajakan = null; tPasang.hidden = true; } });
  function simpanOffline() {
    if (tOffline.disabled) { return; }
    tOffline.disabled = true; JP.bunyi.ketuk();
    var daftar = ['./', 'belajar/', 'asesmen/', 'kamus/', 'asesmen/cek-bekal.html', 'asesmen/pos.html', 'asesmen/ujian.html', 'asesmen/bonus.html', 'asesmen/guru.html', 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
    function ambil(u) { return fetch(u).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
    var folder = ['audio/', 'audio/asesmen/', 'audio/gadis/', 'audio/asesmen/gadis/'];
    Promise.all(folder.map(function (f) { return ambil(f + 'manifest.json'); })).then(function (m) {
      var ada = {};
      m.forEach(function (isi, i) { if (isi && isi.files) { Object.keys(isi.files).forEach(function (k) { var u = folder[i] + isi.files[k]; if (!ada[u]) { ada[u] = 1; daftar.push(u); } }); } });
      var selesai = 0, gagal = 0;
      /* cukup diminta: pekerja layanan yang menyimpan setiap berkas yang lewat */
      var antre = daftar.slice();
      function kerja() {
        var u = antre.shift(); if (!u) { return Promise.resolve(); }
        return fetch(u, /^https:/.test(u) ? { mode: 'cors' } : {}).then(function (r) { if (!r.ok) { gagal++; } }).catch(function () { gagal++; }).then(function () { selesai++; tOffline.textContent = 'Menyimpan… ' + Math.round(selesai / daftar.length * 100) + '%'; return kerja(); });
      }
      return Promise.all([kerja(), kerja(), kerja(), kerja()]).then(function () {
        tOffline.disabled = false;
        if (gagal > daftar.length / 3) { tOffline.textContent = 'Simpan untuk tanpa internet'; JP.toast('Belum berhasil menyimpan. Periksa internetmu, lalu coba lagi.', 3600); return; }
        try { localStorage.setItem('jp-offline', '1'); } catch (e) { /* abaikan */ }
        tOffline.textContent = 'Tersimpan untuk tanpa internet ✓'; JP.bunyi.lencana(); JP.toast('Siap dipakai tanpa internet di perangkat ini!', 3600);
      });
    });
  }
  /* tentang media: capaian, tujuan, materi, petunjuk, dan sumber langsung di beranda */
  function daftar(isi, jenis) { return el(jenis || 'ul', {}, isi.map(function (t) { return el('li', { html: t }); })); }
  function posLatihan(no) { var p = JP_SOAL.POS[no - 1]; return el('a', { href: 'asesmen/pos.html?pos=' + no, text: 'Pos ' + no + ': ' + p.judul }); }
  var LATIHAN = [[6], [3, 4], [2], [1], [5]];
  var TENTANG = [
    ['tujuan', 'Tujuan Pembelajaran', [
      el('h3', { text: 'Capaian pembelajaran' }),
      el('p', { text: 'Merefleksikan sistem organ tubuh manusia yang dikaitkan dengan cara menjaga kesehatan tubuhnya.' }),
      el('p', { 'class': 'ket', text: 'IPAS Fase C, elemen Pemahaman IPAS. Keputusan Kepala BSKAP Nomor 046/H/KR/2025.' }),
      el('h3', { text: 'Tujuan pembelajaran' }),
      el('p', { text: 'Setelah memakai media ini, kamu dapat:' }),
      el('ol', { 'class': 'tp' }, JP_SOAL.TP.map(function (t, i) {
        return el('li', {}, [el('span', { text: t }), el('span', { 'class': 'latih' }, ['Latihan: '].concat(LATIHAN[i].map(posLatihan)))]);
      })),
      el('p', {}, el('a', { 'class': 'lanjut-alur', href: 'asesmen/cek-bekal.html', text: 'Lanjut ke langkah 2: Cek Bekal →' }))
    ]],
    ['materi', 'Materi', [
      el('h3', { text: 'Yang akan kamu pelajari' }),
      daftar(['<b>Saluran pencernaan:</b> mulut, kerongkongan, lambung, usus halus, usus besar, rektum dan anus.', '<b>Organ tambahan:</b> hati, kantong empedu, dan pankreas. Makanan tidak melewatinya, tetapi ketiganya membantu pencernaan.', '<b>Jenis pencernaan:</b> mekanik dengan gerakan, dan kimiawi dengan bantuan enzim.', '<b>Perjalanan makanan:</b> dari mulut sampai anus dalam enam tahap.', '<b>Menjaga kesehatan pencernaan:</b> makan berserat, cukup minum air putih, dan mencuci tangan.']),
      el('p', {}, ['Ada istilah yang sulit? Cari di ', el('a', { href: 'kamus/', text: 'Kamus Pencernaan' }), '.'])
    ]],
    ['petunjuk', 'Petunjuk', [
      el('h3', { text: 'Cara memakai media ini' }),
      daftar(['Kerjakan <b>Cek Bekal</b> untuk mengetahui apa yang sudah kamu pahami.', 'Buka <b>Belajar</b>. Putar tubuh 3D, ketuk organnya, lalu ikuti Perjalanan Nasi.', 'Selesaikan enam <b>Pos Pemeriksaan</b> dan kumpulkan bintangnya.', 'Kerjakan <b>Ujian Akhir</b> dan lihat pembahasannya.', 'Mau bersantai? Main di <b>Arena Si Nasi</b>. Arena tidak dinilai.'], 'ol'),
      el('p', { text: 'Belajar di kelas? Masuk kelas dulu di halaman Asesmen supaya hasilmu terkirim ke guru.' })
    ]],
    ['sumber', 'Sumber dan Pengembang', [
      el('h3', { text: 'Sumber materi' }),
      el('p', { html: 'Ghaniem, A. F., Rasa, A. A., Oktora, A. H., &amp; Yasella, M. (2021). <i>Ilmu Pengetahuan Alam dan Sosial untuk SD Kelas V</i>. Jakarta: Pusat Perbukuan, BSKAP, Kemendikbudristek. Bab 5.' }),
      el('h3', { text: 'Data siswa' }),
      el('p', { text: 'Tanpa masuk kelas, hasil belajar hanya tersimpan di perangkat ini. Kalau masuk kelas, nama yang diketik, kelas, dan hasil belajar disimpan di server. Guru bisa melihat semuanya, sedangkan teman sekelas hanya melihat nama, bintang, dan tingkat. Web ini tidak meminta alamat, nomor telepon, atau foto. Untuk menghapus data, minta kepada guru.' }),
      el('h3', { text: 'Pengembang' }),
      el('p', { text: 'I Wayan Bagus Somabawa, PGSD, Universitas Pendidikan Ganesha.' }),
      el('p', { text: 'Dibuat untuk mata kuliah Teknologi Baru dalam Pengajaran dan Pembelajaran, dengan bantuan alat AI.' }),
      el('p', {}, el('a', { href: 'belajar/#sumber', text: 'Sumber lengkap, aset, dan alat yang dipakai' }))
    ]]
  ];
  var tabT = {}, isiT = {}, lainnya = el('details', { 'class': 'lainnya' });
  function bukaTentang(id) { TENTANG.forEach(function (t) { var ya = t[0] === id; tabT[t[0]].setAttribute('aria-selected', String(ya)); tabT[t[0]].tabIndex = ya ? 0 : -1; isiT[t[0]].hidden = !ya; }); }
  TENTANG.forEach(function (t) {
    tabT[t[0]] = el('button', { type: 'button', role: 'tab', id: 'tab-' + t[0], 'aria-controls': 'isi-' + t[0], text: t[1], onclick: function () { JP.bunyi.ketuk(); bukaTentang(t[0]); } });
    isiT[t[0]] = el('div', { 'class': 'isi-tentang', role: 'tabpanel', id: 'isi-' + t[0], 'aria-labelledby': 'tab-' + t[0] }, t[2]);
  });
  var tentang = el('section', { 'class': 'tentang', id: 'tentang', 'aria-label': 'Tentang media' }, [
    el('div', { 'class': 'tab-tentang', role: 'tablist', onkeydown: function (e) {
      var arah = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!arah) { return; }
      var ini = TENTANG.findIndex(function (t) { return !isiT[t[0]].hidden; }), id = TENTANG[(ini + arah + TENTANG.length) % TENTANG.length][0]; bukaTentang(id); tabT[id].focus();
    } }, TENTANG.map(function (t) { return tabT[t[0]]; }))
  ].concat(TENTANG.map(function (t) { return isiT[t[0]]; })));
  bukaTentang('tujuan');
  function lihatTentang(id) {
    JP.bunyi.ketuk(); bukaTentang(id); lainnya.open = true;
    if (id === 'tujuan') { d.jejak |= 1; JP.simpan(); gambarAlur(); }
    tentang.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); tabT[id].focus({ preventScroll: true });
  }
  /* alur belajar berurutan: langkah yang belum selesai paling awal ditandai "Mulai di sini" */
  var alur = el('section', { 'class': 'alur', 'aria-labelledby': 'judul-alur' }), kelasKu = el('div', { 'class': 'kelas-ku' });
  var muatAwal = true;
  function gambarAlur() {
    var jml = 0, no = JP.posBerikut(); Object.keys(d.pos).forEach(function (k) { if (d.pos[k].bintang > 0) { jml++; } });
    var L = [
      ['Kenali Tujuan', 'Baca apa yang akan kamu pelajari.', '#tentang', d.jejak & 1],
      ['Cek Bekal', 'Jawab 6 soal pembuka, tanpa nilai.', 'asesmen/cek-bekal.html', d.diag],
      ['Belajar', 'Jelajahi tubuh 3D dan tuntaskan Perjalanan Nasi.', 'belajar/', d.jejak & 2],
      ['Pos Pemeriksaan', 'Selesaikan 6 pos dan kumpulkan bintang.', no ? 'asesmen/pos.html?pos=' + no : 'asesmen/', !no, jml ? jml + ' dari 6 pos' : ''],
      ['Ujian Akhir', 'Kerjakan 15 soal dan raih sertifikat.', 'asesmen/ujian.html', d.ujian, d.ujian ? 'Nilai ' + d.ujian.nilai : '']
    ], kini = L.findIndex(function (x) { return !x[3]; }), beres = L.filter(function (x) { return x[3]; }).length;
    var TK = ['tiha', 'gigo', 'kero', 'lambu', 'hali'];
    /* perayaan kecil saat siswa kembali ke menu setelah menamatkan satu langkah */
    var kode = L.reduce(function (a, x, i) { return a + (x[3] ? 1 << i : 0); }, 0), dulu = null;
    try { dulu = sessionStorage.getItem('jp-langkah'); sessionStorage.setItem('jp-langkah', String(kode)); } catch (e) { /* abaikan */ }
    if (muatAwal && dulu !== null && location.hash === '#menu') { var baru = L.findIndex(function (x, i) { return x[3] && !(Number(dulu) & 1 << i); }); if (baru >= 0) { setTimeout(function () { JP.bunyi.menang(); JP.konfeti(70); JP.toast('Hebat! Langkah ' + (baru + 1) + ' selesai: ' + L[baru][0] + '.', 3600); }, 500); } }
    muatAwal = false;
    alur.textContent = '';
    alur.appendChild(el('h2', { id: 'judul-alur', text: 'Alur belajarmu' }));
    alur.appendChild(el('p', { 'class': 'ket-alur', text: kini < 0 ? 'Hebat, semua langkah sudah selesai! Sekarang main di Arena Si Nasi.' : (beres ? beres + ' dari 5 langkah selesai. ' : '') + 'Ketuk langkah yang berwarna kuning.' }));
    alur.appendChild(el('ol', {}, L.map(function (x, i) {
      var st = x[3] ? 'Selesai' + (i === 4 ? ' · ' + x[4] : '') : i === kini ? (x[4] ? x[4] + ' · lanjutkan' : 'Mulai di sini') : x[4];
      var a = el('a', { href: x[2], 'aria-current': i === kini ? 'step' : null }, [
        el('span', { 'class': 'no', 'aria-hidden': 'true', text: x[3] ? '✓' : String(i + 1) }),
        el('span', { 'class': 'tk', 'aria-hidden': 'true' }, i === kini ? JP.nasi(64, 'tawa') : JP.tokoh(TK[i], 64, x[3] ? 'tawa' : 'senang')),
        el('span', { 'class': 'isi' }, [el('b', { text: x[0] }), el('span', { text: x[1] }), st ? el('span', { 'class': 'status', text: st }) : null])
      ]);
      if (i === 0) { a.addEventListener('click', function (e) { e.preventDefault(); lihatTentang('tujuan'); }); }
      return el('li', { 'class': 'l' + i + (x[3] ? ' ok' : i === kini ? ' kini' : '') }, a);
    })));
    var akun = JP.akun.info; kelasKu.textContent = '';
    kelasKu.appendChild(el('span', { text: akun ? akun.nama + ' · Kelas ' + akun.kelas : 'Belajar di kelas?' }));
    if (!akun) { kelasKu.appendChild(el('button', { type: 'button', text: 'Masuk kelas', onclick: function () { JP.akun.buka(); } })); }
    tMulai.textContent = d.jejak || d.diag || jml || d.ujian ? 'Lanjut Belajar' : 'Mulai Belajar';
  }
  /* sebelum mulai: siswa di kelas masuk dulu supaya hasilnya sampai ke guru; ditanya sekali tiap kunjungan */
  function mulaiBelajar() {
    var sendiri = false; try { sendiri = sessionStorage.getItem('jp-sendiri') === '1'; } catch (e) { /* abaikan */ }
    function masuk() { JP.bunyi.menang(); JP.konfeti(50); keMenu(); }
    if (JP.akun.info || sendiri) { masuk(); return; }
    JP.bunyi.ketuk();
    function tutup() { latar.remove(); removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') { tutup(); tMulai.focus(); } }
    var tKelas = el('button', { 'class': 'btn primary', type: 'button', text: 'Di kelas bersama guru', onclick: function () { tutup(); JP.akun.buka(masuk); } });
    var latar = el('div', { 'class': 'akun-latar' }, el('div', { 'class': 'akun-kotak panel stack tanya-kelas', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kamu belajar di mana?' }, [
      JP.nasi(84), el('h2', { text: 'Kamu belajar di mana?' }), tKelas,
      el('button', { 'class': 'btn', type: 'button', text: 'Sendiri', onclick: function () { try { sessionStorage.setItem('jp-sendiri', '1'); } catch (e) { /* abaikan */ } tutup(); masuk(); } }),
      el('p', { 'class': 'small muted', text: 'Kalau di kelas, kamu masuk dulu supaya hasilmu sampai ke guru.' })
    ]));
    latar.addEventListener('pointerdown', function (e) { if (e.target === latar) { tutup(); } });
    addEventListener('keydown', esc); document.body.appendChild(latar); tKelas.focus();
  }
  var tMulai = el('button', { 'class': 'mulai', type: 'button', onclick: mulaiBelajar });
  document.addEventListener('jp-sinkron', gambarAlur);
  /* kembali lewat tombol peramban: muat ulang supaya centangnya terbaru */
  addEventListener('pageshow', function (e) { if (e.persisted) { location.reload(); } });
  /* halaman depan dibuat sederhana; semua pilihan ada di halaman menu (#menu) */
  var muka = el('div', { 'class': 'tampil muka' }), isiMenu = el('div', { 'class': 'tampil', hidden: true });
  function tampil() {
    var m = location.hash === '#menu', ganti = isiMenu.hidden === m;
    muka.hidden = m; isiMenu.hidden = !m; document.body.classList.toggle('di-muka', !m);
    if (ganti) { scrollTo(0, 0); if (m) { setTimeout(function () { pandu(false); }, 700); } }
  }
  [
    el('summary', { text: 'Menu lainnya' }),
    el('div', { 'class': 'isi-lainnya' }, [
      el('div', { 'class': 'alat' }, [el('a', { 'class': 'btn', href: 'belajar/', text: 'Tubuh 3D' }), el('a', { 'class': 'btn', href: 'asesmen/', text: 'Peta asesmen dan lencana' })]),
      alat, tentang,
      el('h2', { 'class': 'judul-pintu', text: 'Kenalan dengan para penjaga pos' }),
      el('div', { 'class': 'parade' }, JP.TOKOH_POS.concat(['kuman']).map(function (id) { return JP.kartuTokoh(id, 66); }))
    ])
  ].forEach(function (x) { lainnya.appendChild(x); });
  gambarAlur();
  function teman(id, i) { return el('span', { 'class': 'teman', 'aria-hidden': 'true', style: 'animation-delay:' + (-i * 0.55) + 's' }, JP.tokoh(id, 100, i % 2 ? 'tawa' : 'senang')); }
  function keMenu(id) { if (location.hash !== '#menu') { location.hash = 'menu'; } tampil(); if (id) { lihatTentang(id); } else { JP.bunyi.ketuk(); } }
  addEventListener('hashchange', tampil);
  document.getElementById('app').appendChild(el('main', { 'class': 'menu' }, [
    el('div', { 'class': 'atas' }, [
      el('span', { 'class': 'badge', text: 'IPAS Kelas 5 SD · Fase C' }),
      el('div', { 'class': 'nav' }, JP.tombolSuara().concat([JP_pandu.tombol(function () { pandu(true); }, 'Tampilkan panduan')]))
    ]),
    muka, isiMenu
  ]));
  [
    el('div', { 'class': 'kepala-muka' }, [
      el('h1', { 'class': 'judul', html: 'Jelajah <span>Pencernaan</span>' }),
      el('p', { text: 'Petualangan sesuap nasi di dalam tubuhmu' })
    ]),
    el('div', { 'class': 'aksi-muka' }, [
      tMulai,
      el('button', { 'class': 'tujuan', type: 'button', text: 'Tujuan Pembelajaran', onclick: function () { keMenu('tujuan'); } })
    ]),
    /* Si Nasi dan para penjaga pos berdiri bersama di panggung */
    el('div', { 'class': 'panggung' }, [
      el('div', { 'class': 'barisan' }, ['gigo', 'kero', 'lambu'].map(teman).concat([el('div', { 'class': 'utama' }, [ucap, tombolNasi])], ['hali', 'kolo', 'tiha'].map(teman)))
    ])
  ].forEach(function (x) { muka.appendChild(x); });
  [
    el('a', { 'class': 'kembali', href: '#', text: '← Halaman depan', onclick: function (e) { e.preventDefault(); JP.bunyi.ketuk(); history.pushState(null, '', location.pathname); tampil(); } }),
    kelasKu, alur,
    el('div', { 'class': 'portal satu' }, [
      pintu('c', 'asesmen/arena.html', 'Bonus · 7 permainan', 'Arena Si Nasi', 'Untuk bermain setelah belajar. Di sini tidak ada nilai. Kumpulkan medali emas!', 'Main sekarang', JP.tokoh('kero', 84, 'tawa'))
    ]),
    lainnya,
    el('footer', { 'class': 'stack small', style: 'gap:4px;color:#b9cdd2;margin-top:auto' }, [
      el('p', { text: 'Dikembangkan oleh I Wayan Bagus Somabawa · PGSD Universitas Pendidikan Ganesha' }),
      el('p', {}, el('a', { href: 'asesmen/guru.html', text: 'Halaman guru' }))
    ])
  ].forEach(function (x) { isiMenu.appendChild(x); });
  addEventListener('popstate', tampil);
  tampil();

  /* panduan pengenalan: otomatis untuk pengunjung baru, bisa diulang lewat tombol tanda tanya */
  function pandu(paksa) {
    if (isiMenu.hidden) {
      JP_pandu.mulai('beranda', [
        { judul: 'Selamat datang!', teks: 'Aku Si Nasi. Aku akan menemanimu menjelajahi sistem pencernaan.' },
        { sel: '.mulai', judul: 'Mulai dari sini', teks: 'Ketuk tombol ini untuk membuka alur belajarmu.' },
        { sel: '.pd-bantu', judul: 'Butuh bantuan?', teks: 'Ketuk tanda tanya ini kapan saja untuk melihat panduan.', bulat: true }
      ], { paksa: paksa, akhir: 'Ayo mulai!' });
      return;
    }
    JP_pandu.mulai('menu', [
      { sel: '.alur ol', judul: 'Alur belajarmu', teks: 'Kerjakan lima langkah ini berurutan. Langkah berikutnya selalu berwarna kuning.' },
      { sel: '.kelas-ku button', judul: 'Belajar di kelas?', teks: 'Masuk kelas dulu supaya hasilmu sampai ke gurumu.', bulat: true },
      { sel: '.lainnya summary', judul: 'Menu lainnya', teks: 'Tujuan, materi, kamus, dan para tokoh ada di sini.' },
      { sel: '.tsuara', judul: 'Suara dan musik', teks: 'Ganti lagu, atur volume, atau matikan suara lewat tombol ini.', bulat: true },
      { sel: '.pd-bantu', judul: 'Butuh bantuan lagi?', teks: 'Ketuk tanda tanya ini kapan saja untuk mengulang panduan. Selamat menjelajah!', bulat: true }
    ], { paksa: paksa, akhir: 'Ayo mulai!' });
  }
  JP.bantu = function () { pandu(true); };
  /* halaman depan sekaligus menjadi layar pembuka; sentuhan pertama menyalakan musik */
  setTimeout(function () { ketik(sapa); }, 700);
})();
