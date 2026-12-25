/* Arena Bonus: daftar permainan, rekor, medali, dan kerangka bersama untuk setiap permainan.
   arena.html tanpa parameter menampilkan daftar; arena.html?g=<id> memuat arena/<id>.js. Tidak dinilai. */
(function () {
  'use strict';
  var el = JP.el, d = JP.data, app = document.getElementById('app');
  if (!d.rekor || typeof d.rekor !== 'object') { d.rekor = {}; }

  /* ambang medali: [perunggu, perak, emas] */
  var GAME = [
    { id: 'lari', judul: 'Nasi Berlari', tokoh: 'nasi', mood: 'tawa', warna: '#ff6a4d', tp: 3, jenis: 'Lari tanpa henti', ket: 'Meluncur dari mulut sampai usus besar. Kumpulkan sari makanan, hindari kuman.', ambang: [1200, 3000, 5500] },
    { id: 'peristaltik', judul: 'Dorong Peristaltik', tokoh: 'kero', mood: 'tawa', warna: '#f6a184', tp: 3, jenis: 'Permainan ritme', ket: 'Ketuk kiri dan kanan mengikuti irama untuk meremas makanan turun ke lambung.', ambang: [4000, 9000, 15000] },
    { id: 'pabrik', judul: 'Pabrik Pencernaan', tokoh: 'lambu', mood: 'tawa', warna: '#f47a9d', tp: 4, jenis: 'Pilah cepat', ket: 'Kartu berjalan di ban berjalan. Mekanik atau kimiawi? Putuskan sebelum jatuh!', ambang: [150, 320, 520] },
    { id: 'piring', judul: 'Piring Sehat', tokoh: 'kolo', mood: 'tawa', warna: '#f09a4f', tp: 5, jenis: 'Susun menu', ket: 'Isi piring untuk tiga waktu makan supaya ususmu sehat dan BAB lancar.', ambang: [180, 250, 290] },
    { id: 'fakta', judul: 'Fakta atau Mitos?', tokoh: 'hali', mood: 'pikir', warna: '#ffa9be', tp: 2, jenis: 'Kuis kilat', ket: 'Enam puluh detik. Mana kabar yang benar, mana yang cuma mitos?', ambang: [80, 160, 240] },
    { id: 'memori', judul: 'Memori Organ', tokoh: 'tiha', mood: 'senang', warna: '#c05672', tp: 2, jenis: 'Cocokkan kartu', ket: 'Buka dua kartu, pasangkan organ dengan tugasnya. Makin sedikit langkah makin tinggi skornya.', ambang: [500, 700, 880] },
    { id: 'kuman', judul: 'Basmi Kuman', tokoh: 'kuman', mood: 'marah', warna: '#8bd346', tp: 5, jenis: 'Ketangkasan', ket: 'Jadilah asam lambung. Ketuk kuman, biarkan makanan lewat.', ambang: [150, 300, 450], href: 'bonus.html' }
  ];
  var MEDALI = [null, { n: 'Perunggu', w: '#c98a5a' }, { n: 'Perak', w: '#cfd8dc' }, { n: 'Emas', w: '#ffc857' }];
  function rekor(g) { return g.id === 'kuman' ? (d.bonus || 0) : (d.rekor[g.id] || 0); }
  function tingkat(g, skor) { var t = 0; g.ambang.forEach(function (a, i) { if (skor >= a) { t = i + 1; } }); return t; }
  function lencanaKecil(t) {
    var m = MEDALI[t];
    return el('span', { 'class': 'medali-kecil' + (t ? '' : ' kosong'), title: m ? 'Medali ' + m.n : 'Belum ada medali', role: 'img', 'aria-label': m ? 'Medali ' + m.n : 'Belum ada medali', html: '<svg viewBox="0 0 40 44" width="30" height="33" aria-hidden="true"><path d="M12 24L6 42l7-3 4 5 3-16zM28 24l6 18-7-3-4 5-3-16z" fill="' + (t ? '#6fd6cf' : '#3a4f57') + '" stroke="#0c1a1f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="20" cy="17" r="14" fill="' + (m ? m.w : '#2b4048') + '" stroke="#0c1a1f" stroke-width="2"/><path d="M20 9.5l2.4 4.9 5.3.8-3.9 3.7.9 5.3-4.7-2.5-4.7 2.5.9-5.3-3.9-3.7 5.3-.8z" fill="' + (m ? '#fff' : '#4a626b') + '" opacity=".9"/></svg>' });
  }

  /* ---------- daftar permainan ---------- */
  function daftar() {
    JP.audio.halaman('robot', 'ceria');
    var emas = 0, punya = 0;
    GAME.forEach(function (g) { var t = tingkat(g, rekor(g)); if (t) { punya++; } if (t === 3) { emas++; } });
    app.textContent = '';
    app.appendChild(el('div', { 'class': 'wrap' }, [
      JP.kepala('asesmen'),
      el('header', { 'class': 'stack' }, [
        el('p', { 'class': 'kicker', text: 'Arena bonus · tidak dinilai' }),
        el('h1', { text: 'Arena Si Nasi' }),
        el('p', { 'class': 'lead', text: 'Tujuh permainan untuk mengasah yang sudah kamu pelajari. Kalahkan rekormu dan kumpulkan medali emas di setiap permainan.' })
      ]),
      el('section', { 'class': 'panel row', style: 'justify-content:space-between;gap:14px' }, [
        el('div', { 'class': 'row', style: 'gap:12px;flex-wrap:nowrap' }, [el('div', { 'class': 'bob' }, JP.nasi(56, 'tawa')), el('div', { 'class': 'stack', style: 'gap:2px' }, [el('b', { text: 'Koleksi medali' }), el('span', { 'class': 'small muted', text: punya + ' dari ' + GAME.length + ' permainan bermedali, ' + emas + ' emas' })])]),
        el('div', { 'class': 'row', style: 'gap:4px' }, GAME.map(function (g) { return lencanaKecil(tingkat(g, rekor(g))); }))
      ]),
      el('div', { 'class': 'kisi-game' }, GAME.map(function (g, i) {
        var r = rekor(g), t = tingkat(g, r), lanjut = t < 3 ? g.ambang[t] : null;
        return el('a', { 'class': 'kartu-game', href: g.href || 'arena.html?g=' + g.id, style: '--warna:' + g.warna + ';animation-delay:' + (i * 0.05) + 's' }, [
          el('span', { 'class': 'kg-tokoh' }, JP.tokoh(g.tokoh, 76, g.mood)),
          el('span', { 'class': 'stack', style: 'gap:4px;min-width:0' }, [
            el('span', { 'class': 'kicker', style: 'font-size:11px', text: g.jenis + ' · TP ' + g.tp }),
            el('h2', { style: 'font-size:22px', text: g.judul }),
            el('span', { 'class': 'small muted', text: g.ket }),
            el('span', { 'class': 'row', style: 'gap:8px;margin-top:4px' }, [lencanaKecil(t), el('span', { 'class': 'small', text: r ? 'Rekor ' + r + (lanjut ? ' · ' + MEDALI[t + 1].n + ' di ' + lanjut : ' · emas!') : 'Belum dimainkan · perunggu di ' + g.ambang[0] })])
          ])
        ]);
      })),
      el('p', { 'class': 'small muted', style: 'text-align:center', text: 'Rekor dan medali ikut tersimpan di kelas bila kamu sudah masuk kelas.' })
    ]));
    JP.bantu = function () {
      JP_pandu.mulai('arena', [
        { judul: 'Selamat datang di arena', teks: 'Di sini ada tujuh permainan bonus. Tidak ada nilai, tetapi ada rekor dan medali.' },
        { sel: '.kartu-game', judul: 'Pilih permainan', teks: 'Ketuk kartu untuk bermain. Di bawah judul tertulis rekormu dan skor untuk medali berikutnya.' },
        { sel: '.medali-kecil', judul: 'Medali', teks: 'Perunggu, perak, lalu emas. Bisakah kamu mengumpulkan tujuh emas?' }
      ], { paksa: true });
    };
    setTimeout(function () { JP_pandu.mulai('arena', [
      { judul: 'Arena Si Nasi', teks: 'Tujuh permainan bonus untuk mengasah ingatanmu. Kumpulkan medali emas di semuanya!' },
      { sel: '.kartu-game', judul: 'Pilih permainan', teks: 'Ketuk kartu untuk bermain. Rekor dan target medali tertulis di setiap kartu.' }
    ], { akhir: 'Ayo main!' }); }, 800);
  }

  /* ---------- kerangka untuk satu permainan ---------- */
  var sesi = 0;
  function hati(n, maks) { var s = el('span', { 'class': 'hati', role: 'img', 'aria-label': n + ' nyawa' }); for (var i = 0; i < (maks || 3); i++) { s.appendChild(el('span', { 'class': i < n ? '' : 'off', html: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 21s-8-5.2-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 10c0 5.8-8 11-8 11z"/></svg>' })); } return s; }
  function mainkan(g, def) {
    JP.audio.halaman(def.lagu || 'riang', 'ceria');
    document.title = g.judul + ' · Arena · Jelajah Pencernaan';
    function kepala() { return el('header', { 'class': 'row', style: 'justify-content:space-between;align-items:flex-end' }, [el('div', { 'class': 'stack', style: 'gap:2px' }, [el('a', { 'class': 'kicker', href: 'arena.html', style: 'text-decoration:none', text: '← Arena bonus' }), el('h1', { style: 'font-size:clamp(28px,5vw,40px)', text: g.judul })]), lencanaKecil(tingkat(g, rekor(g)))]); }
    function bingkai(isi) { app.textContent = ''; app.appendChild(el('div', { 'class': 'wrap' }, [JP.kepala('asesmen'), kepala()].concat(isi))); }
    function awal() {
      sesi++; document.body.classList.remove('fokus');
      var r = rekor(g), t = tingkat(g, r);
      bingkai([el('section', { 'class': 'panel stack' }, [
        el('div', { 'class': 'dialog' }, [el('div', { 'class': 'bob' }, JP.tokoh(g.tokoh, 100, g.mood)), el('p', { 'class': 'ucap' }, def.sapa)]),
        el('ol', { 'class': 'cara' }, def.cara.map(function (c) { return el('li', {}, c); })),
        el('div', { 'class': 'row', style: 'justify-content:center;gap:8px' }, [1, 2, 3].map(function (k) { return el('span', { 'class': 'target-medali' + (t >= k ? ' dapat' : '') }, [lencanaKecil(k), el('span', { 'class': 'small', text: MEDALI[k].n + ' ' + g.ambang[k - 1] })]); })),
        r ? el('p', { 'class': 'badge sun', style: 'align-self:center', text: 'Rekormu: ' + r }) : null,
        el('div', { 'class': 'row', style: 'justify-content:center' }, el('button', { 'class': 'btn primary', type: 'button', text: 'Mulai', 'data-mulai': '', onclick: mulai }))
      ])]);
    }
    function mulai() {
      var id = ++sesi; document.body.classList.add('fokus', 'g-' + g.id);
      JP.bunyi.ketuk();
      var api = {
        g: g, el: el, hati: hati, bingkai: bingkai,
        get hidup() { return id === sesi; },
        /* putaran animasi yang berhenti sendiri saat sesi berganti */
        putar: function (fn) { var lalu = 0; function f(t) { if (id !== sesi) { return; } var dt = Math.min(0.05, ((t - (lalu || t)) / 1000)); lalu = t; if (fn(dt, t) !== false) { requestAnimationFrame(f); } } requestAnimationFrame(f); },
        tunda: function (fn, ms) { setTimeout(function () { if (id === sesi) { fn(); } }, ms); },
        /* kanvas yang tajam di layar HP, ukurannya mengikuti lebar wadah */
        kanvas: function (wadah, rasio, sisa) {
          var c = el('canvas', { 'class': 'kanvas-game' }), g2 = c.getContext('2d'), o = { c: c, g: g2, W: 0, H: 0 };
          wadah.appendChild(c);
          function ukur() { var w = wadah.clientWidth || 360, h = Math.round(Math.min(w * (rasio || 1.25), innerHeight * 0.66, sisa ? Math.max(240, innerHeight - sisa) : 1e4)), dpr = Math.min(2, devicePixelRatio || 1); c.width = w * dpr; c.height = h * dpr; c.style.height = h + 'px'; g2.setTransform(dpr, 0, 0, dpr, 0, 0); o.W = w; o.H = h; }
          ukur(); addEventListener('resize', ukur);
          return o;
        },
        selesai: function (skor, o) { if (id !== sesi) { return; } sesi++; akhir(Math.max(0, Math.round(skor)), o || {}); }
      };
      def.main(api);
    }
    function akhir(skor, o) {
      document.body.classList.remove('fokus');
      var lama = rekor(g), baru = skor > lama, tLama = tingkat(g, lama), t = tingkat(g, skor);
      if (baru) { if (g.id === 'kuman') { d.bonus = skor; } else { d.rekor[g.id] = skor; } }
      JP.catat('Arena ' + g.judul, o.ringkas || (skor + ' poin'), skor);
      if (baru) { JP.simpan(); }
      var naik = baru && t > tLama;
      if (naik) { JP.konfeti(140); setTimeout(JP.bunyi.lencana, 500); JP.audio.nasi('sempurna'); } else if (baru) { JP.konfeti(70); JP.bunyi.menang(); } else { JP.bunyi.menang(); }
      var lanjut = t < 3 ? g.ambang[t] : null;
      bingkai([el('section', { 'class': 'panel stack pop', style: 'align-items:center;text-align:center' }, [
        el('div', { 'class': 'row', style: 'justify-content:center;align-items:flex-end' }, [JP.tokoh(g.tokoh, 84, t ? 'tawa' : 'senang'), JP.nasi(64, t ? 'bangga' : 'senang')]),
        el('h2', { text: o.judul || (naik ? 'Medali ' + MEDALI[t].n + '!' : baru ? 'Rekor baru!' : 'Selesai!') }),
        el('p', { 'class': 'angka-besar', style: 'font-size:72px', text: String(skor) }),
        el('div', { 'class': 'row', style: 'justify-content:center;gap:8px' }, [lencanaKecil(t), el('span', { text: t ? 'Medali ' + MEDALI[t].n : 'Belum dapat medali' })]),
        el('p', { 'class': 'small', text: (o.ket ? o.ket + ' ' : '') + (baru && lama ? 'Rekor lamamu ' + lama + '.' : !baru && lama ? 'Rekormu ' + lama + '.' : '') + (lanjut ? ' Kumpulkan ' + lanjut + ' untuk medali ' + MEDALI[t + 1].n.toLowerCase() + '.' : ' Kamu sudah meraih emas!') }),
        o.isi || null,
        o.fakta ? el('p', { 'class': 'fakta-akhir' }, [el('b', { text: 'Ingat: ' }), o.fakta]) : null,
        el('div', { 'class': 'row', style: 'justify-content:center' }, [el('button', { 'class': 'btn primary', type: 'button', text: 'Main lagi', onclick: mulai }), el('a', { 'class': 'btn', href: 'arena.html', text: 'Arena' }), el('a', { 'class': 'btn', href: './', text: 'Peta' })])
      ])]);
    }
    JP.bantu = function () { JP_pandu.mulai('arena-' + g.id, def.cara.map(function (c, i) { return { judul: 'Cara bermain ' + (i + 1), teks: c }; }), { paksa: true }); };
    awal();
  }

  var q = new URLSearchParams(location.search).get('g'), g = null;
  GAME.forEach(function (x) { if (x.id === q && !x.href) { g = x; } });
  window.JP_ARENA = { GAME: GAME, daftar: function (id, def) { if (g && g.id === id) { mainkan(g, def); } } };
  if (!g) { daftar(); return; }
  /* muat berkas permainan hanya saat dibutuhkan */
  app.appendChild(el('div', { 'class': 'wrap' }, [JP.kepala('asesmen'), el('p', { 'class': 'muted', text: 'Menyiapkan permainan…' })]));
  var s = document.createElement('script'); s.src = 'arena/' + g.id + '.js';
  s.onerror = function () { app.textContent = ''; app.appendChild(el('div', { 'class': 'wrap' }, [JP.kepala('asesmen'), el('section', { 'class': 'panel stack' }, [el('h1', { style: 'font-size:28px', text: 'Permainan belum bisa dimuat' }), el('p', { 'class': 'muted', text: 'Periksa internet, lalu coba lagi. Permainan yang pernah dibuka bisa dimainkan tanpa internet.' }), el('a', { 'class': 'btn primary', href: 'arena.html', text: 'Kembali ke arena' })])])); };
  document.body.appendChild(s);
})();
