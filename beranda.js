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
  var sapa = d.nama ? 'Halo lagi, ' + d.nama + '! Kamu sudah Tingkat\u00a0' + pk.tingkat + '. Lanjut, yuk!' : 'Halo! Aku Si Nasi. Ikut aku, yuk!';
  function pintu(kelas, href, tag, judul, teks, ajak, tk) {
    return el('a', { 'class': 'pintu ' + kelas, href: href }, [
      el('span', { 'class': 'tag', text: tag }), el('h2', { text: judul }), el('p', { text: teks }), el('span', { 'class': 'maju', text: ajak + ' →' }), tk
    ]);
  }
  /* gambar kecil untuk Cermin Tubuh: badan di dalam bingkai kamera */
  function gambarCermin() {
    return el('span', { 'class': 'tokoh', 'aria-hidden': 'true', html: '<svg viewBox="0 0 100 100" width="96" height="96" fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#ffc857" stroke-width="5"><path d="M8 26V14a6 6 0 0 1 6-6h12M74 8h12a6 6 0 0 1 6 6v12M92 74v12a6 6 0 0 1-6 6H74M26 92H14a6 6 0 0 1-6-6V74"/></g><g fill="#5b8fd6"><circle cx="50" cy="27" r="11"/><path d="M27 86V56c0-9 7-15 16-15h14c9 0 16 6 16 15v30z"/></g><path d="M50 32v17" stroke="#f0a050" stroke-width="4"/><path d="M53 48c8-2 10 6 7 12-3 5-9 5-13 2" stroke="#f2618b" stroke-width="7"/><path d="M40 70h20M40 76h20M42 82h16" stroke="#ffc0ae" stroke-width="4"/></svg>' });
  }
  /* alat tambahan: kamus, simpan untuk dipakai tanpa internet, dan pasang sebagai aplikasi */
  var tOffline = el('button', { 'class': 'btn', type: 'button', text: 'Simpan untuk tanpa internet (sekitar 22 MB)', onclick: simpanOffline });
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
    var daftar = ['./', 'belajar/', 'asesmen/', 'kamus/', 'asesmen/cek-bekal.html', 'asesmen/pos.html', 'asesmen/ujian.html', 'asesmen/bonus.html', 'asesmen/guru.html', 'assets/pustaka/three.min.js'];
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
      el('ul', { 'class': 'materi' }, [
        ['kero', 'Saluran pencernaan', 'Mulut, kerongkongan, lambung, usus halus, usus besar, rektum dan anus.'],
        ['tiha', 'Organ tambahan', 'Hati, kantong empedu, dan pankreas. Makanan tidak melewatinya, tetapi ketiganya membantu pencernaan.'],
        ['gigo', 'Jenis pencernaan', 'Mekanik dengan gerakan, dan kimiawi dengan bantuan enzim.'],
        ['nasi', 'Perjalanan makanan', 'Dari mulut sampai anus dalam enam tahap.'],
        ['kolo', 'Menjaga kesehatan pencernaan', 'Makan berserat, cukup minum air putih, dan mencuci tangan.']
      ].map(function (m) { return el('li', {}, [el('span', { 'class': 'mt', 'aria-hidden': 'true' }, JP.tokoh(m[0], 46, 'senang')), el('span', {}, [el('b', { text: m[1] }), el('span', { text: m[2] })])]); })),
      el('p', { 'class': 'aksi-tentang' }, [el('a', { 'class': 'lanjut-alur', href: 'belajar/', text: 'Buka materi 3D →' }), el('a', { href: 'kamus/', text: 'Cari istilah di Kamus Pencernaan' })])
    ]],
    ['petunjuk', 'Petunjuk', [
      el('h3', { text: 'Cara memakai media ini' }),
      daftar(['Ketuk <b>Mulai Belajar</b>, lalu pilih belajar di kelas atau sendiri.', 'Baca <b>Tujuan Pembelajaran</b>.', 'Kerjakan <b>Cek Bekal</b> untuk mengetahui apa yang sudah kamu pahami.', 'Buka <b>Belajar</b>. Putar tubuh 3D, ketuk organnya, lalu ikuti Perjalanan Nasi.', 'Coba <b>Cermin Tubuh</b> untuk melihat organ di badanmu lewat kamera. Bagian ini boleh dilewati.', 'Selesaikan enam <b>Pos Pemeriksaan</b> dan kumpulkan bintangnya.', 'Kerjakan <b>Ujian Akhir</b> dan lihat pembahasannya.', 'Mau bersantai? Main di <b>Arena Si Nasi</b>. Arena tidak dinilai.'], 'ol'),
      el('p', { text: 'Langkah berikutnya selalu berwarna kuning di Alur belajarmu. Kalau belajar di kelas, masuk kelas dulu supaya hasilmu terkirim ke guru.' }),
      el('h3', { text: 'Cara penilaian' }),
      daftar(['<b>Cek Bekal:</b> tidak dinilai. Gunanya untuk mengetahui bekal awalmu.', '<b>Pos Pemeriksaan:</b> makin tepat jawabanmu, makin banyak bintangnya, paling banyak 3. Kamu boleh mengulang.', '<b>Ujian Akhir:</b> nilai 0 sampai 100. Nilai ' + JP_SOAL.KKTP + ' ke atas berarti tuntas dan mendapat sertifikat.'])
    ]],
    ['sumber', 'Sumber dan Pengembang', [
      el('h3', { text: 'Pengembang' }),
      el('div', { 'class': 'pengembang' }, [
        el('img', { src: 'assets/pengembang.jpg', width: 152, height: 152, alt: 'Foto I Wayan Bagus Somabawa', loading: 'lazy', decoding: 'async' }),
        el('div', {}, [
          el('p', { 'class': 'nama', text: 'I Wayan Bagus Somabawa' }),
          el('p', { text: 'PGSD, Universitas Pendidikan Ganesha' }),
          el('p', { 'class': 'ket', text: 'Dibuat untuk mata kuliah Teknologi Baru dalam Pengajaran dan Pembelajaran, dengan bantuan alat AI.' })
        ])
      ]),
      el('h3', { text: 'Sumber materi' }),
      el('p', { html: 'Ghaniem, A. F., Rasa, A. A., Oktora, A. H., &amp; Yasella, M. (2021). <i>Ilmu Pengetahuan Alam dan Sosial untuk SD Kelas V</i>. Jakarta: Pusat Perbukuan, BSKAP, Kemendikbudristek. Bab 5.' }),
      el('p', { html: 'Rujukan pemeriksaan: National Institute of Diabetes and Digestive and Kidney Diseases (2017). <i>Your Digestive System &amp; How It Works</i>. niddk.nih.gov.' }),
      el('h3', { text: 'Data siswa' }),
      el('p', { text: 'Tanpa masuk kelas, hasil belajar hanya tersimpan di perangkat ini. Kalau masuk kelas, nama yang diketik, kelas, dan hasil belajar disimpan di server. Guru bisa melihat semuanya, sedangkan teman sekelas hanya melihat nama, bintang, dan tingkat. Web ini tidak meminta alamat, nomor telepon, atau foto. Cermin Tubuh memakai kamera, tetapi gambarnya hanya diolah di perangkat ini: tidak direkam, tidak disimpan, dan tidak dikirim. Untuk menghapus data, minta kepada guru.' }),
      el('p', {}, el('a', { href: 'belajar/#sumber', text: 'Sumber lengkap, aset, dan alat yang dipakai' }))
    ]]
  ];
  var tabT = {}, isiT = {}, lainnya = el('details', { 'class': 'lainnya' });
  function bukaTentang(id) { TENTANG.forEach(function (t) { var ya = t[0] === id; tabT[t[0]].setAttribute('aria-selected', String(ya)); tabT[t[0]].tabIndex = ya ? 0 : -1; isiT[t[0]].hidden = !ya; }); tentang.scrollTop = 0; }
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
  /* tujuan, materi, petunjuk, dan sumber dibuka sebagai jendela di atas halaman, dari halaman depan maupun menu */
  var jendela = el('div', { 'class': 'akun-latar jendela-tentang', hidden: true }, tentang), asalFokus = null;
  tentang.setAttribute('role', 'dialog'); tentang.setAttribute('aria-modal', 'true');
  tentang.insertBefore(el('button', { 'class': 'tutup-tentang', type: 'button', 'aria-label': 'Tutup', text: '×', onclick: tutupTentang }), tentang.firstChild);
  jendela.addEventListener('pointerdown', function (e) { if (e.target === jendela) { tutupTentang(); } });
  jendela.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { tutupTentang(); return; }
    if (e.key !== 'Tab') { return; }
    var f = [].filter.call(tentang.querySelectorAll('button,a[href]'), function (x) { return x.offsetParent && x.tabIndex >= 0; }), a = document.activeElement;
    if (e.shiftKey && a === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
  function tutupTentang() { jendela.hidden = true; document.body.style.overflow = ''; if (asalFokus && asalFokus.isConnected) { asalFokus.focus(); } }
  function lihatTentang(id) {
    JP.bunyi.ketuk(); bukaTentang(id); asalFokus = document.activeElement;
    if (id === 'tujuan') { d.jejak |= 1; JP.simpan(); gambarAlur(); }
    if (!jendela.isConnected) { document.body.appendChild(jendela); }
    jendela.hidden = false; jendela.scrollTop = 0; document.body.style.overflow = 'hidden'; tabT[id].focus({ preventScroll: true });
  }
  /* alur belajar berurutan: langkah yang belum selesai paling awal ditandai "Mulai di sini" */
  var alur = el('section', { 'class': 'alur', 'aria-labelledby': 'judul-alur' }), kelasKu = el('div', { 'class': 'kelas-ku' });
  var muatAwal = true;
  function gambarAlur() {
    /* centang langkah 1 dan 3 baru dicatat sejak versi ini; siswa yang sudah maju sebelumnya tidak disuruh mengulang */
    var RILIS = '2026-12-23T01:11', lama = (d.diag && d.diag.waktu < RILIS ? 1 : 0) | (d.ujian && d.ujian.waktu < RILIS ? 3 : 0);
    if ((d.jejak | lama) !== d.jejak) { d.jejak |= lama; JP.simpan(); }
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
    else { kelasKu.appendChild(el('button', { 'class': 'ganti', type: 'button', text: 'Bukan kamu? Ganti siswa', onclick: function () { if (confirm('Keluar dari akun ' + akun.nama + '? Hasilnya tersimpan di kelas.')) { gantiSiswa(); } } })); }
    tMulai.textContent = d.jejak || d.diag || jml || d.ujian ? 'Lanjut Belajar' : 'Mulai Belajar';
  }
  function gantiSiswa(lanjut) { JP.akun.keluar().then(function () { if (!JP.akun.info) { JP.akun.buka(lanjut); } }); }
  function ingat(k) { try { sessionStorage.setItem(k, '1'); } catch (e) { /* abaikan */ } }
  function diingat(k) { try { return sessionStorage.getItem(k) === '1'; } catch (e) { return false; } }
  /* jendela tanya dengan dua pilihan besar */
  function tanya(judul, ket, pilihan) {
    var tombol = pilihan.map(function (p, i) { return el('button', { 'class': 'btn' + (i ? '' : ' primary'), type: 'button', text: p[0], onclick: function () { tutup(); p[1](); } }); });
    var latar = el('div', { 'class': 'akun-latar' }, el('div', { 'class': 'akun-kotak panel stack tanya-kelas', role: 'dialog', 'aria-modal': 'true', 'aria-label': judul }, [JP.nasi(84), el('h2', { text: judul })].concat(tombol, el('p', { 'class': 'small muted', text: ket }))));
    function tutup() { latar.remove(); removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') { tutup(); tMulai.focus(); } }
    JP.bunyi.ketuk(); latar.addEventListener('pointerdown', function (e) { if (e.target === latar) { tutup(); } });
    addEventListener('keydown', esc); document.body.appendChild(latar); tombol[0].focus();
  }
  /* sebelum mulai: siswa di kelas masuk dulu supaya hasilnya sampai ke guru; ditanya sekali tiap kunjungan */
  function mulaiBelajar() {
    var akun = JP.akun.info;
    function masuk() { JP.bunyi.menang(); JP.konfeti(50); keMenu(); }
    function sendiri() { ingat('jp-sendiri'); masuk(); }
    if (akun) {
      if (diingat('jp-ya')) { masuk(); return; }
      tanya('Kamu ' + akun.nama + '?', 'Kelas ' + akun.kelas + '. Hasil belajarmu akan masuk ke akun ini.', [['Ya, lanjut', function () { ingat('jp-ya'); masuk(); }], ['Bukan, ganti siswa', function () { gantiSiswa(function () { ingat('jp-ya'); masuk(); }); }]]);
      return;
    }
    if (diingat('jp-sendiri')) { masuk(); return; }
    tanya('Kamu belajar di mana?', 'Kalau di kelas, kamu masuk dulu supaya hasilmu sampai ke guru.', [['Di kelas bersama guru', function () { JP.akun.buka(function () { ingat('jp-ya'); masuk(); }); }], ['Sendiri', function () {
      if (!JP.akun.adaHasilTamu()) { sendiri(); return; }
      tanya('Lanjutkan yang tadi?', 'Kalau mulai baru, hasil belajar tanpa nama di perangkat ini dihapus.', [['Ya, lanjutkan', sendiri], ['Mulai baru', function () { d.riwayat.forEach(function (r) { if (r.nama === 'Tanpa nama') { r.nama = 'Tamu sebelumnya'; } }); JP.gantiPemain(); gambarAlur(); sendiri(); }]]);
    }]]);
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
      alat,
      el('h2', { 'class': 'judul-pintu', text: 'Kenalan dengan para penjaga pos' }),
      el('div', { 'class': 'parade' }, JP.TOKOH_POS.concat(['kuman']).map(function (id) { return JP.kartuTokoh(id, 66); }))
    ])
  ].forEach(function (x) { lainnya.appendChild(x); });
  gambarAlur();
  function tombolInfo(t) { return el('button', { 'class': 'tujuan', type: 'button', text: t[1], onclick: function () { lihatTentang(t[0]); } }); }
  function teman(id, i) { return el('span', { 'class': 'teman', 'aria-hidden': 'true', style: 'animation-delay:' + (-i * 0.55) + 's' }, JP.tokoh(id, 100, i % 2 ? 'tawa' : 'senang')); }
  function keMenu() { if (location.hash !== '#menu') { location.hash = 'menu'; } tampil(); JP.bunyi.ketuk(); }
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
      el('div', { 'class': 'info-muka' }, [['tujuan', 'Tujuan Pembelajaran'], ['petunjuk', 'Petunjuk'], ['sumber', 'Sumber dan Pengembang']].map(tombolInfo))
    ]),
    /* Si Nasi dan para penjaga pos berdiri bersama di panggung */
    el('div', { 'class': 'panggung' }, [
      el('div', { 'class': 'barisan' }, ['gigo', 'kero', 'lambu'].map(teman).concat([el('div', { 'class': 'utama' }, [ucap, tombolNasi])], ['hali', 'kolo', 'tiha'].map(teman))),
      el('p', { 'class': 'identitas' }, [el('b', { text: 'I Wayan Bagus Somabawa' }), el('span', { text: 'PGSD Universitas Pendidikan Ganesha' })])
    ])
  ].forEach(function (x) { muka.appendChild(x); });
  [
    el('a', { 'class': 'kembali', href: '#', text: '← Halaman depan', onclick: function (e) { e.preventDefault(); JP.bunyi.ketuk(); history.pushState(null, '', location.pathname); tampil(); } }),
    kelasKu, alur,
    el('div', { 'class': 'info-muka info-menu', role: 'group', 'aria-label': 'Tentang media' }, TENTANG.map(tombolInfo)),
    el('div', { 'class': 'portal duo' }, [
      pintu('d', 'belajar/#cermin', 'Baru · pakai kamera', 'Cermin Tubuh', 'Lihat organ pencernaan di badanmu sendiri, lalu tunjuk letaknya.', 'Buka cermin', gambarCermin()),
      pintu('c', 'asesmen/arena.html', 'Bonus · 7 permainan', 'Arena Si Nasi', 'Bermain setelah belajar. Tidak ada nilai, kumpulkan medalinya!', 'Main sekarang', JP.tokoh('kero', 84, 'tawa'))
    ]),
    lainnya,
    el('footer', { 'class': 'stack small', style: 'gap:4px;color:#b9cdd2;margin-top:auto' }, [
      el('p', { text: 'Dikembangkan oleh I Wayan Bagus Somabawa · PGSD Universitas Pendidikan Ganesha' }),
      el('p', {}, el('a', { 'class': 'untuk-guru', href: 'asesmen/guru.html', text: 'Untuk guru: dasbor kelas' }))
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
      { sel: '.info-menu', judul: 'Tentang media', teks: 'Baca tujuan, materi, petunjuk, dan sumbernya di sini.' },
      { sel: '.lainnya summary', judul: 'Menu lainnya', teks: 'Tubuh 3D, peta asesmen, kamus, dan para tokoh ada di sini.' },
      { sel: '.tsuara', judul: 'Suara dan musik', teks: 'Ganti lagu, atur volume, atau matikan suara lewat tombol ini.', bulat: true },
      { sel: '.pd-bantu', judul: 'Butuh bantuan lagi?', teks: 'Ketuk tanda tanya ini kapan saja untuk mengulang panduan. Selamat menjelajah!', bulat: true }
    ], { paksa: paksa, akhir: 'Ayo mulai!' });
  }
  JP.bantu = function () { pandu(true); };
  /* halaman depan sekaligus menjadi layar pembuka; sentuhan pertama menyalakan musik */
  setTimeout(function () { ketik(sapa); }, 700);
})();
