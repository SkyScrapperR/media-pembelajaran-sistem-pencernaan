/* Beranda: layar pembuka, lalu menu utama dengan tiga pintu dan perkenalan tokoh */
(function () {
  'use strict';
  var el = JP.el, d = JP.data, pk = JP.pangkat();
  JP.audio.halaman('petualangan', 'ceria');
  var posSelesai = 0, bintang = 0;
  Object.keys(d.pos).forEach(function (k) { bintang += d.pos[k].bintang || 0; if (d.pos[k].bintang > 0) { posSelesai++; } });
  var rute = [
    ['Cek Bekal', 'asesmen/cek-bekal.html', !!d.diag],
    ['Belajar', 'belajar/', false],
    ['Pos Pemeriksaan', 'asesmen/', posSelesai === 6],
    ['Ujian Akhir', 'asesmen/ujian.html', !!d.ujian]
  ];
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
  } }, JP.nasi(120, 'tawa'));
  var sapa = d.nama ? 'Halo lagi, ' + d.nama + '! Kamu sudah Tingkat ' + pk.tingkat + '. Lanjut, yuk!' : 'Halo! Aku Si Nasi. Temani aku menjelajah perut, yuk!';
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
      }))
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
      el('h3', { text: 'Pengembang' }),
      el('p', { text: 'I Wayan Bagus Somabawa, PGSD, Universitas Pendidikan Ganesha.' }),
      el('p', { text: 'Dibuat untuk mata kuliah Teknologi Baru dalam Pengajaran dan Pembelajaran, dengan bantuan alat AI.' }),
      el('p', {}, el('a', { href: 'belajar/#sumber', text: 'Sumber lengkap, aset, dan alat yang dipakai' }))
    ]]
  ];
  var tabT = {}, isiT = {};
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
  var pintas = el('div', { 'class': 'pintas' }, TENTANG.map(function (t) {
    return el('button', { type: 'button', text: t[1], onclick: function () { JP.bunyi.ketuk(); bukaTentang(t[0]); tentang.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); tabT[t[0]].focus({ preventScroll: true }); } });
  }));
  document.getElementById('app').appendChild(el('main', { 'class': 'menu' }, [
    el('div', { 'class': 'atas' }, [
      el('span', { 'class': 'badge', text: 'IPAS Kelas 5 SD · Fase C' }),
      el('div', { 'class': 'nav' }, JP.tombolSuara().concat([JP_pandu.tombol(function () { pandu(true); }, 'Tampilkan panduan')]))
    ]),
    el('div', { 'class': 'maskot' }, [ucap, el('div', { 'class': 'bob' }, tombolNasi)]),
    el('div', { 'class': 'stack', style: 'gap:10px;align-items:center' }, [
      el('h1', { 'class': 'judul', html: 'Jelajah <span>Pencernaan</span>' }),
      el('p', { 'class': 'lead', style: 'font-size:clamp(15px,2.4vw,19px);color:#d5e6ea', text: 'Lihat ke dalam tubuh, ikuti perjalanan sesuap nasi, lalu buktikan pemahamanmu lewat permainan.' }),
      pintas
    ]),
    el('div', { 'class': 'portal' }, [
      pintu('a', 'belajar/', 'Media 3D interaktif', 'Belajar', 'Putar tubuh 3D, kenali 9 organ, dan ikuti Perjalanan Nasi.', 'Mulai belajar', JP.tokoh('lambu', 84, 'senang')),
      pintu('b', 'asesmen/', 'Peta petualangan', 'Asesmen', d.nama ? bintang + ' dari 18 bintang' + (d.ujian ? ', nilai ujian ' + d.ujian.nilai : '') + '. Lanjutkan!' : 'Cek Bekal, enam Pos Pemeriksaan, dan Ujian Akhir.', d.nama ? 'Lanjut bermain' : 'Mulai bermain', JP.tokoh('gigo', 84, 'tawa')),
      pintu('c', 'asesmen/arena.html', 'Arena bonus · 7 permainan', 'Arena Si Nasi', 'Nasi Berlari, Dorong Peristaltik, Piring Sehat, dan empat permainan lain. Kumpulkan medali emas!', 'Main sekarang', JP.tokoh('kero', 84, 'tawa')),
    ]),
    alat,
    tentang,
    el('section', { 'class': 'stack', style: 'gap:8px;align-items:center;width:100%' }, [
      el('h2', { style: 'font-size:clamp(20px,3.6vw,26px)', text: 'Kenalan dengan para penjaga pos' }),
      el('div', { 'class': 'parade' }, JP.TOKOH_POS.concat(['kuman']).map(function (id) { return JP.kartuTokoh(id, 66); })),
      el('p', { 'class': 'small', style: 'color:#b9cdd2', text: 'Ketuk tokohnya untuk berkenalan.' })
    ]),
    el('ol', { 'class': 'rute', 'aria-label': 'Alur penjelajahan' }, rute.map(function (r, i) {
      return el('li', {}, el('a', { href: r[1] }, [el('span', { 'class': 'n' + (r[2] ? ' ok' : ''), text: r[2] ? '✓' : String(i + 1) }), r[0]]));
    })),
    el('footer', { 'class': 'stack small', style: 'gap:4px;color:#b9cdd2;margin-top:auto' }, [
      el('p', { text: 'Dikembangkan oleh I Wayan Bagus Somabawa · PGSD Universitas Pendidikan Ganesha' }),
      el('p', {}, el('a', { href: 'asesmen/guru.html', text: 'Halaman guru' }))
    ])
  ]));

  /* panduan pengenalan: otomatis untuk pengunjung baru, bisa diulang lewat tombol tanda tanya */
  function pandu(paksa) {
    JP_pandu.mulai('beranda', [
      { judul: 'Selamat datang!', teks: 'Aku Si Nasi. Sebentar saja, aku tunjukkan cara memakai Jelajah Pencernaan, ya.' },
      { sel: '.nasi-klik', judul: 'Ini aku!', teks: 'Ketuk aku kapan saja. Aku akan melompat dan mengatakan sesuatu.', bulat: true },
      { sel: '.pintas', judul: 'Tujuan dan petunjuk', teks: 'Mau tahu apa yang akan kamu pelajari? Lihat tujuan, materi, dan petunjuknya di sini.' },
      { sel: '.pintu.a', judul: 'Pintu Belajar', teks: 'Mulai dari sini. Kamu bisa memutar tubuh 3D, mengenal 9 organ, dan mengikuti Perjalanan Nasi.' },
      { sel: '.pintu.b', judul: 'Pintu Asesmen', teks: 'Di sini ada peta petualangan: Cek Bekal, enam Pos Pemeriksaan, dan Ujian Akhir.' },
      { sel: '.pintu.c', judul: 'Arena Si Nasi', teks: 'Mau bersantai? Ada tujuh permainan bonus dengan rekor dan medali. Tidak dinilai.' },
      { sel: '.alat', judul: 'Kamus dan mode tanpa internet', teks: 'Buka Kamus untuk mencari arti istilah. Tombol Simpan membuat semuanya bisa dipakai walau internet putus.' },
      { sel: '.parade', judul: 'Para penjaga pos', teks: 'Ketuk tokohnya untuk berkenalan. Mereka menunggumu di setiap pos.' },
      { sel: '.rute', judul: 'Urutan yang disarankan', teks: 'Cek Bekal dulu, lalu Belajar, lanjut Pos Pemeriksaan, dan terakhir Ujian Akhir.' },
      { sel: '.tsuara', judul: 'Suara dan musik', teks: 'Ganti lagu, atur volume, atau matikan suara lewat tombol ini.', bulat: true },
      { sel: '.pd-bantu', judul: 'Butuh bantuan lagi?', teks: 'Ketuk tanda tanya ini kapan saja untuk mengulang panduan. Selamat menjelajah!', bulat: true }
    ], { paksa: paksa, akhir: 'Ayo mulai!' });
  }
  JP.bantu = function () { pandu(true); };
  /* layar pembuka: tampil sekali setiap kunjungan, sentuhan pertama juga menyalakan musik */
  var sudah = false; try { sudah = sessionStorage.getItem('jp-pembuka') === '1'; } catch (e) { /* abaikan */ }
  if (sudah) { setTimeout(function () { ketik(sapa); pandu(false); }, 700); return; }
  function huruf(kata, mulai) { return kata.split('').map(function (h, i) { return '<i style="animation-delay:' + (mulai + i * 0.06).toFixed(2) + 's">' + h + '</i>'; }).join(''); }
  var baris = el('div', { 'class': 'baris-tokoh' }, ['gigo', 'kero', 'lambu'].map(function (id, i) { var t = JP.tokoh(id, 62); t.style.animationDelay = (1.2 + i * 0.12) + 's, ' + (-i * 0.5) + 's'; return t; })
    .concat([el('span', { 'class': 'bintang-utama' }, JP.nasi(150, 'tawa'))])
    .concat(['hali', 'kolo', 'tiha'].map(function (id, i) { var t = JP.tokoh(id, 62); t.style.animationDelay = (1.5 + i * 0.12) + 's, ' + (-i * 0.7) + 's'; return t; })));
  var pembuka = el('button', { 'class': 'pembuka', type: 'button', 'aria-label': 'Jelajah Pencernaan. Ketuk untuk mulai.' }, [
    baris,
    el('h1', { html: '<span>' + huruf('Jelajah', 0.7) + '</span><br><span class="w2">' + huruf('Pencernaan', 1.1) + '</span>' }),
    el('p', { style: 'font-size:clamp(14px,2.6vw,19px);color:#d5e6ea;animation:naik .6s 1.7s both', text: 'Petualangan sesuap nasi di dalam tubuhmu' }),
    el('span', { 'class': 'ajak', text: 'Ketuk untuk mulai' })
  ]);
  pembuka.addEventListener('click', function () {
    try { sessionStorage.setItem('jp-pembuka', '1'); } catch (e) { /* abaikan */ }
    JP.bunyi.menang(); JP.konfeti(70); pembuka.classList.add('hilang');
    setTimeout(function () { pembuka.remove(); ketik(sapa); }, 650);
    setTimeout(function () { pandu(false); }, 2300);
  });
  document.body.appendChild(pembuka); pembuka.focus();
})();
