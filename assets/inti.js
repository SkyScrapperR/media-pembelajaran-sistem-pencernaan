/* Fungsi bersama: pembuat elemen, penyimpan progres, efek bunyi, dan ikon */
(function () {
  'use strict';
  var KEY = 'jelajah-pencernaan:v1';
  var KOSONG = { nama: '', suara: true, musik: true, vokal: true, rekaman: 'baru', lagu: 'auto', volume: 0.85, tingkat: 0, bonus: 0, jejak: 0, diag: null, pos: {}, ujian: null, rekor: {}, avatar: '', riwayat: [] };
  function muat() {
    try { var r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r) { var d = {}; for (var k in KOSONG) { d[k] = r[k] !== undefined ? r[k] : KOSONG[k]; } return d; } } catch (e) { /* penyimpanan tidak tersedia */ }
    return JSON.parse(JSON.stringify(KOSONG));
  }
  var data = muat();
  /* halaman Belajar menitipkan tanda lewat penyimpanan sendiri; dipindahkan ke data siswa */
  try { [['jp-tujuan', 1], ['jp-belajar', 2]].forEach(function (t) { if (localStorage.getItem(t[0]) === '1') { data.jejak |= t[1]; localStorage.setItem(KEY, JSON.stringify(data)); localStorage.removeItem(t[0]); } }); } catch (e) { /* abaikan */ }
  /* pos pertama yang belum berbintang; 0 bila semua sudah */
  function posBerikut() { for (var n = 1; n <= 6; n++) { if (!(data.pos[n] && data.pos[n].bintang > 0)) { return n; } } return 0; }
  /* diam = true dipakai saat memasang data dari server, supaya tidak dikirim balik */
  function simpan(diam) { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* hanya tersimpan selama halaman terbuka */ } if (diam !== true && window.JP && JP.akun) { JP.akun.jadwal(); } }
  function catat(jenis, ringkas, nilai) {
    data.riwayat.push({ nama: data.nama || 'Tanpa nama', jenis: jenis, ringkas: ringkas, nilai: nilai, waktu: new Date().toISOString() });
    if (data.riwayat.length > 300) { data.riwayat = data.riwayat.slice(-300); }
    simpan();
  }
  function el(tag, attrs, kids) {
    var e = document.createElement(tag), k;
    if (attrs) { for (k in attrs) { if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) { continue; }
      if (k === 'class') { e.className = attrs[k]; } else if (k === 'text') { e.textContent = attrs[k]; } else if (k === 'html') { e.innerHTML = attrs[k]; }
      else if (k.slice(0, 2) === 'on') { e.addEventListener(k.slice(2), attrs[k]); } else { e.setAttribute(k, attrs[k] === true ? '' : attrs[k]); } } }
    [].concat(kids || []).forEach(function (c) { if (c === null || c === undefined || c === false) { return; } e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function acak(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* bunyi, musik, dan suara Si Nasi ada di audio.js; ini cadangan bila file itu belum dimuat */
  var diamFn = function () {};
  var bunyi = { ketuk: diamFn, benar: diamFn, salah: diamFn, balik: diamFn, menang: diamFn, wus: diamFn, koin: diamFn, kombo: diamFn, lencana: diamFn, naikLevel: diamFn, pop: diamFn, blip: diamFn, naik: diamFn, drumroll: diamFn, cring: diamFn, bintang: diamFn };
  /* ---------- latar bergerak: gumpalan cahaya dan gelembung yang naik pelan ---------- */
  function latar() {
    var c = el('canvas', { 'class': 'latar', 'aria-hidden': 'true' }); document.body.insertBefore(c, document.body.firstChild);
    var g = c.getContext('2d'), W, H, diam = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* beranda memakai latar yang lebih hidup: cahaya sewarna tiga pintu, jalur pencernaan yang berkelok, dan jonjot usus di bawah */
    var beranda = document.documentElement.getAttribute('data-latar') === 'beranda';
    var warna = beranda ? ['63,198,189', '143,107,255', '80,150,255', '226,92,170'] : ['63,198,189', '96,120,255', '70,165,225', '140,110,250'], gumpal = [], butir = [], i;
    for (i = 0; i < 7; i++) { gumpal.push({ x: Math.random(), y: Math.random(), r: 0.22 + Math.random() * 0.22, vx: (Math.random() - 0.5) * (beranda ? 0.03 : 0.012), vy: (Math.random() - 0.5) * (beranda ? 0.03 : 0.012), c: warna[i % warna.length], a: (0.10 + Math.random() * 0.08) * (beranda ? 1.5 : 1) }); }
    for (i = 0; i < 34; i++) { butir.push({ x: Math.random(), y: Math.random(), r: 2 + Math.random() * 7, v: 0.012 + Math.random() * 0.03, f: Math.random() * 6.28, c: warna[i % 3] }); }
    /* jalur pencernaan: kurva halus dari atas ke bawah layar, disimpan dalam koordinat 0..1 */
    var jalur = [], nasi = [], jonjot = [[], []];
    if (beranda) {
      var titik = [[0.10, -0.08], [0.16, 0.14], [0.50, 0.20], [0.88, 0.26], [0.90, 0.46], [0.50, 0.52], [0.10, 0.58], [0.12, 0.78], [0.55, 0.82], [0.90, 0.90], [0.80, 1.10]];
      for (i = 0; i < titik.length - 1; i++) {
        var p0 = titik[Math.max(0, i - 1)], p1 = titik[i], p2 = titik[i + 1], p3 = titik[Math.min(titik.length - 1, i + 2)];
        for (var s = 0; s < 40; s++) {
          var u = s / 40, u2 = u * u, u3 = u2 * u;
          jalur.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * u + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
                      0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)]);
        }
      }
      for (i = 0; i < 7; i++) { nasi.push({ u: i / 7, v: 0.018 + Math.random() * 0.008 }); }
      for (var lp = 0; lp < 2; lp++) {
        var n = lp ? 26 : 20;
        for (i = 0; i < n; i++) { jonjot[lp].push({ x: (i + 0.5 + (Math.random() - 0.5) * 0.5) / n, h: (lp ? 0.55 : 0.8) + Math.random() * 0.45, w: (lp ? 0.75 : 0.9) + Math.random() * 0.3, f: Math.random() * 6.28 }); }
      }
    }
    function titikJalur(u) { var k = Math.max(0, Math.min(jalur.length - 1, Math.floor(u * (jalur.length - 1)))); return jalur[k]; }
    function gambarJalur(ts) {
      var m = Math.min(W, H), lebar = Math.max(26, m * 0.07), k;
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); for (k = 0; k < jalur.length; k++) { var q = jalur[k]; if (k) { g.lineTo(q[0] * W, q[1] * H); } else { g.moveTo(q[0] * W, q[1] * H); } }
      g.lineWidth = lebar * 1.9; g.strokeStyle = 'rgba(255,120,110,0.05)'; g.stroke();
      g.lineWidth = lebar; g.strokeStyle = 'rgba(255,130,120,0.09)'; g.stroke();
      g.lineWidth = lebar * 0.18; g.strokeStyle = 'rgba(255,210,200,0.08)'; g.stroke();
      /* gelombang peristaltik: bagian jalur yang lebih terang bergerak pelan */
      var awal = (ts * 0.04) % 1.2 - 0.1, n0 = Math.floor(Math.max(0, awal) * jalur.length), n1 = Math.floor(Math.min(1, awal + 0.1) * jalur.length);
      if (n1 > n0 + 1) {
        g.beginPath(); for (k = n0; k < n1; k++) { var r = jalur[k]; if (k > n0) { g.lineTo(r[0] * W, r[1] * H); } else { g.moveTo(r[0] * W, r[1] * H); } }
        g.lineWidth = lebar * 0.75; g.strokeStyle = 'rgba(255,170,150,0.10)'; g.stroke();
      }
      /* butir nasi berjalan di sepanjang jalur */
      nasi.forEach(function (b) {
        b.u = (b.u + b.v * dtTerakhir) % 1;
        var a = titikJalur(b.u), c2 = titikJalur(Math.min(1, b.u + 0.004)), sudut = Math.atan2((c2[1] - a[1]) * H, (c2[0] - a[0]) * W);
        g.save(); g.translate(a[0] * W, a[1] * H); g.rotate(sudut);
        g.beginPath(); g.ellipse(0, 0, lebar * 0.2, lebar * 0.11, 0, 0, 6.283); g.fillStyle = 'rgba(255,253,247,0.38)'; g.fill();
        g.restore();
      });
    }
    function gambarJonjot(ts) {
      var tinggiDasar = Math.min(150, H * 0.15);
      [['rgba(200,70,110,0.16)', 'rgba(200,70,110,0.02)'], ['rgba(255,120,120,0.20)', 'rgba(255,120,120,0.03)']].forEach(function (wr, lp) {
        var gr = g.createLinearGradient(0, H - tinggiDasar * 1.4, 0, H); gr.addColorStop(0, wr[1]); gr.addColorStop(1, wr[0]); g.fillStyle = gr;
        g.beginPath();
        jonjot[lp].forEach(function (j) {
          var w = Math.min(46, j.w * 0.55 * W / jonjot[lp].length), x = j.x * W, h = Math.max(w * 1.6, j.h * tinggiDasar * (lp ? 0.7 : 1)), goyang = Math.sin(ts * 0.9 + j.f) * w * 0.35, ujung = H - h + w / 2;
          g.moveTo(x - w / 2, H + 2);
          g.quadraticCurveTo(x - w / 2, H - h * 0.45, x + goyang - w / 2, ujung);
          g.arc(x + goyang, ujung, w / 2, Math.PI, 0);
          g.quadraticCurveTo(x + w / 2, H - h * 0.45, x + w / 2, H + 2);
          g.closePath();
        });
        g.fill();
      });
    }
    function ukur() { W = c.width = innerWidth; H = c.height = innerHeight; }
    ukur(); addEventListener('resize', ukur);
    /* halaman utama: hutan jonjot 3D menggantikan jalur dan jonjot 2D; gelembungnya tetap ada dan bisa dipecahkan */
    var selam = false;
    if (beranda) { var sk = el('script', { src: 'assets/selam.js' }); sk.onload = function () { try { selam = window.JP_selam(diam); } catch (e) { selam = false; } if (selam) { butir.length = 16; if (diam) { gambar(0); } } }; document.head.appendChild(sk); }
    var lalu = 0, dtTerakhir = 0;
    function gambar(t) {
      var dt = Math.min(0.05, (t - lalu) / 1000) || 0; lalu = t; dtTerakhir = dt;
      g.clearRect(0, 0, W, H);
      if (!selam) { gumpal.forEach(function (b) {
        b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < -0.1 || b.x > 1.1) { b.vx *= -1; } if (b.y < -0.1 || b.y > 1.1) { b.vy *= -1; }
        var R = b.r * Math.max(W, H), gr = g.createRadialGradient(b.x * W, b.y * H, 0, b.x * W, b.y * H, R);
        gr.addColorStop(0, 'rgba(' + b.c + ',' + b.a + ')'); gr.addColorStop(1, 'rgba(' + b.c + ',0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      }); }
      if (beranda && !selam) { gambarJalur(t / 1000); gambarJonjot(t / 1000); }
      /* di halaman baca gelembung dibuat samar, lebih samar lagi di belakang kolom teks */
      var kolom = Math.min(W, 920) / 2 + 10;
      butir.forEach(function (p) {
        var samar = beranda ? 1 : Math.abs(p.x * W - W / 2) < kolom ? 0.22 : 0.7;
        p.y -= p.v * dt; p.f += dt * 0.8; if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
        var x = p.x * W + Math.sin(p.f) * 14, y = p.y * H;
        g.beginPath(); g.arc(x, y, p.r, 0, 6.283); g.fillStyle = 'rgba(' + p.c + ',' + 0.10 * samar + ')'; g.fill(); g.lineWidth = 1.2; g.strokeStyle = 'rgba(' + p.c + ',' + 0.32 * samar + ')'; g.stroke();
        g.beginPath(); g.arc(x - p.r * 0.3, y - p.r * 0.3, p.r * 0.22, 0, 6.283); g.fillStyle = 'rgba(255,255,255,' + 0.28 * samar + ')'; g.fill();
      });
    }
    var serpih = [], pecah = 0;
    var gambarAsli = gambar;
    gambar = function (t) {
      gambarAsli(t);
      serpih = serpih.filter(function (q) { q.u += 0.035; return q.u < 1; });
      serpih.forEach(function (q) { var r = q.r + q.u * 26; g.beginPath(); g.arc(q.x, q.y, r, 0, 6.283); g.lineWidth = 2.2 * (1 - q.u); g.strokeStyle = 'rgba(' + q.c + ',' + (0.7 * (1 - q.u)) + ')'; g.stroke(); });
    };
    /* gelembung di latar bisa dipecahkan dengan ketukan */
    addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('a,button,input,select,textarea,label,summary,details,.panel,.pintu,.node,.tile,.sertifikat,table,.opt,.chip,.card-big,.peta,.fb,.ucap,.maskot,.popsuara')) { return; }
      for (var k = 0; k < butir.length; k++) {
        var p = butir[k], x = p.x * W + Math.sin(p.f) * 14, y = p.y * H;
        if (Math.hypot(e.clientX - x, e.clientY - y) < p.r + 16) {
          serpih.push({ x: x, y: y, r: p.r, u: 0, c: p.c }); p.y = 1.08; p.x = Math.random(); pecah++;
          JP.bunyi.pop(); if (pecah === 10) { toast('Wah, kamu pemecah gelembung sejati!'); }
          break;
        }
      }
    });
    function putar(t) { if (!document.hidden) { gambar(t); } requestAnimationFrame(putar); }
    if (diam) { gambar(0); } else { requestAnimationFrame(putar); }
  }
  /* pesan singkat yang muncul di bawah layar */
  var wadahToast = null;
  function toast(teks, lama) {
    if (!wadahToast) { wadahToast = el('div', { 'class': 'toasts', role: 'status', 'aria-live': 'polite' }); document.body.appendChild(wadahToast); }
    var t = el('div', { 'class': 'toast', text: teks }); wadahToast.appendChild(t);
    setTimeout(function () { t.classList.add('hilang'); setTimeout(function () { t.remove(); }, 400); }, lama || 2600);
  }
  var IKON = {
    logo: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 3c0 2 1 3 1 5s-3 2-3 5 3 4 6 4 4 1 4 3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="15.5" cy="9" r="3" fill="#fff"/></svg>',
    bintang: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 2.6l2.9 6 6.6.8-4.9 4.6 1.3 6.5-5.9-3.3-5.9 3.3 1.3-6.5L2.5 9.4l6.6-.8z"/></svg>'
  };
  function bintang(n, maks) {
    var s = el('span', { 'class': 'stars', role: 'img', 'aria-label': n + ' dari ' + (maks || 3) + ' bintang' });
    for (var i = 0; i < (maks || 3); i++) { s.appendChild(el('span', { 'class': i < n ? '' : 'off', html: IKON.bintang })); }
    return s;
  }
  /* Si Nasi, maskot kecil */
  function nasi(ukuran, suasana) {
    var mulut = suasana === 'sedih' ? '<path d="M42 80q8-8 16 0" fill="none" stroke="#12262d" stroke-width="3" stroke-linecap="round"/>' : suasana === 'kaget' ? '<ellipse cx="50" cy="77" rx="4.5" ry="5.5" fill="#12262d"/>' : '<path d="M41 73q9 10 18 0" fill="none" stroke="#12262d" stroke-width="3" stroke-linecap="round"/>';
    return el('span', { 'aria-hidden': 'true', html: '<svg viewBox="0 0 100 124" width="' + ukuran + '" height="' + Math.round(ukuran * 1.24) + '"><path d="M15 68Q5 64 4 52M85 68q10-6 11-18M40 110l-3 9M60 110l3 9" fill="none" stroke="#12262d" stroke-width="3.5" stroke-linecap="round"/><path d="M50 8c24 0 36 26 36 54 0 30-16 50-36 50S14 92 14 62C14 34 26 8 50 8z" fill="#fffdf7" stroke="#12262d" stroke-width="3.5"/><ellipse cx="38" cy="58" rx="4.2" ry="5.5" fill="#12262d"/><ellipse cx="62" cy="58" rx="4.2" ry="5.5" fill="#12262d"/><circle cx="39.5" cy="56" r="1.4" fill="#fff"/><circle cx="63.5" cy="56" r="1.4" fill="#fff"/><ellipse cx="28" cy="71" rx="6" ry="3.4" fill="#ff6a4d" opacity=".5"/><ellipse cx="72" cy="71" rx="6" ry="3.4" fill="#ff6a4d" opacity=".5"/>' + mulut + '</svg>' });
  }
  var LENCANA = ['Pemilah Jitu', 'Navigator Nasi', 'Detektif Organ', 'Penjodoh Cermat', 'Sahabat Sehat', 'Penunjuk Tepat'];
  var PANGKAT = [[0, 'Penjelajah Pemula'], [60, 'Penjelajah Muda'], [140, 'Penjelajah Tangguh'], [220, 'Penjelajah Ahli'], [290, 'Profesor Pencernaan']];
  /* poin pengalaman: 20 untuk Cek Bekal, 10 per bintang pos, nilai ujian terbaik (maksimum 300) */
  function xp() { var n = data.diag ? 20 : 0; for (var k in data.pos) { n += (data.pos[k].bintang || 0) * 10; } if (data.ujian) { n += data.ujian.nilai; } return n; }
  function pangkat() {
    var x = xp(), i = 0; while (i + 1 < PANGKAT.length && x >= PANGKAT[i + 1][0]) { i++; }
    var bawah = PANGKAT[i][0], atas = i + 1 < PANGKAT.length ? PANGKAT[i + 1][0] : 300;
    return { xp: x, tingkat: i + 1, nama: PANGKAT[i][1], maju: Math.min(1, (x - bawah) / (atas - bawah)), berikut: i + 1 < PANGKAT.length ? PANGKAT[i + 1] : null };
  }
  /* medali lencana: no bisa angka atau huruf, warna mengikuti jenis */
  function medali(isi, label, terkunci, warna) {
    warna = warna || '#ff6a4d';
    return el('span', { 'class': 'medali' + (terkunci ? ' kunci' : ''), role: 'img', 'aria-label': label + (terkunci ? ' (belum diraih)' : '') }, [
      el('span', { html: '<svg viewBox="0 0 100 112" width="64" height="72" aria-hidden="true"><path d="M30 62L18 106l16-8 8 12 8-40zM70 62l12 44-16-8-8 12-8-40z" fill="' + (terkunci ? '#3a4f57' : '#6fd6cf') + '" stroke="#0c1a1f" stroke-width="2.4" stroke-linejoin="round"/><circle cx="50" cy="44" r="38" fill="' + (terkunci ? '#2b4048' : warna) + '" stroke="#0c1a1f" stroke-width="2.6"/><circle cx="50" cy="44" r="29" fill="none" stroke="' + (terkunci ? '#4a626b' : '#fff') + '" stroke-width="2" stroke-dasharray="3 5" opacity=".8"/><text x="50" y="55" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="30" fill="' + (terkunci ? '#5d757e' : '#fff') + '">' + isi + '</text></svg>' }),
      el('span', { 'class': 'small', text: label })
    ]);
  }
  /* hujan konfeti singkat untuk merayakan keberhasilan */
  function konfeti(banyak) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { return; }
    var c = el('canvas', { 'class': 'konfeti', 'aria-hidden': 'true' }); document.body.appendChild(c);
    var g = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight, warna = ['#ff6a4d', '#6fd6cf', '#ffc857', '#ff93ae', '#ffffff'], p = [], t0 = performance.now();
    for (var i = 0; i < (banyak || 110); i++) { p.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.5, y: H * 0.35, vx: (Math.random() - 0.5) * 13, vy: -Math.random() * 13 - 3, r: 4 + Math.random() * 5, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 0.4, c: warna[i % warna.length] }); }
    (function langkah(t) {
      var umur = (t - t0) / 1000; g.clearRect(0, 0, W, H);
      p.forEach(function (q) { q.vy += 0.32; q.vx *= 0.99; q.x += q.vx; q.y += q.vy; q.a += q.va; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.globalAlpha = Math.max(0, 1 - umur / 2.6); g.fillStyle = q.c; g.fillRect(-q.r, -q.r * 0.5, q.r * 2, q.r); g.restore(); });
      if (umur < 2.6) { requestAnimationFrame(langkah); } else { c.remove(); }
    })(t0);
  }
  /* bintang muncul satu per satu dengan bunyi */
  function bintangMuncul(n, maks) {
    var s = bintang(n, maks); s.classList.add('besar');
    [].forEach.call(s.children, function (b, i) { if (i < n) { b.style.animationDelay = (0.25 + i * 0.3) + 's'; b.classList.add('muncul'); setTimeout(function () { JP.bunyi.bintang(i); }, 250 + i * 300); } });
    return s;
  }
  /* panduan bawaan bila halaman tidak punya panduan sendiri */
  function bantuUmum() {
    JP_pandu.mulai('umum', [
      { sel: '.bar .brand', judul: 'Kembali ke beranda', teks: 'Ketuk nama Jelajah Pencernaan kapan saja untuk kembali ke layar utama.' },
      { sel: '.bar .nav', judul: 'Pindah halaman', teks: 'Alur untuk melihat langkah belajarmu, Belajar untuk tubuh 3D, dan Asesmen untuk peta permainan.' },
      { sel: '.tsuara', judul: 'Suara dan musik', teks: 'Pilih lagu, atur volume, atau matikan musik, efek bunyi, dan suara Si Nasi di sini.', bulat: true }
    ], { paksa: true });
  }
  function kepala(aktif, dasar) {
    dasar = dasar || '../';
    var link = function (h, t, id) { return el('a', { href: dasar + h, text: t, 'aria-current': aktif === id ? 'page' : null }); };
    return el('header', { 'class': 'bar noprint' }, [
      el('a', { 'class': 'brand', href: dasar }, [el('span', { 'class': 'logo', html: IKON.logo }), 'Jelajah Pencernaan']),
      el('nav', { 'class': 'nav', 'aria-label': 'Navigasi situs' }, [link('#menu', 'Alur', 'beranda'), link('belajar/', 'Belajar', 'belajar'), link('asesmen/', 'Asesmen', 'asesmen'), link('kamus/', 'Kamus', 'kamus')].concat(JP.tombolSuara ? JP.tombolSuara() : []).concat(window.JP_pandu ? [JP_pandu.tombol(function () { (JP.bantu || bantuUmum)(); })] : []))
    ]);
  }
  var embed = /[?&]embed=1/.test(location.search);
  if (!embed) {
    try { latar(); } catch (e) { /* latar polos */ }
    /* transisi halus saat pindah halaman */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) { return; }
      var u = new URL(a.href, location.href); if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) { return; }
      e.preventDefault(); JP.bunyi.wus(); document.body.classList.add('keluar');
      setTimeout(function () { location.href = a.href; }, 230);
    });
    addEventListener('pageshow', function () { document.body.classList.remove('keluar'); });
  }
  /* naik tingkat: dirayakan sekali saat poin melewati batas tingkat berikutnya */
  function cekNaik() {
    var p = pangkat(), lalu = data.tingkat || 1;
    if (p.tingkat > lalu) {
      data.tingkat = p.tingkat; simpan();
      setTimeout(function () { JP.bunyi.naikLevel(); konfeti(90); toast('Naik ke Tingkat ' + p.tingkat + ': ' + p.nama + '!', 3600); }, 1400);
      return true;
    }
    if (!data.tingkat) { data.tingkat = p.tingkat; simpan(); }
    return false;
  }
  /* pekerja layanan: situs tetap bisa dibuka saat internet putus */
  var dasarSitus = (document.currentScript && document.currentScript.src || '').replace(/assets\/inti\.js.*$/, '');
  if (!embed && 'serviceWorker' in navigator && dasarSitus) { try { navigator.serviceWorker.register(dasarSitus + 'sw.js'); } catch (e) { /* abaikan */ } }
  window.JP = { dasar: dasarSitus, toast: toast, cekNaik: cekNaik, data: data, simpan: simpan, catat: catat, el: el, acak: acak, bunyi: bunyi, bintang: bintang, bintangMuncul: bintangMuncul, konfeti: konfeti, medali: medali, pangkat: pangkat, LENCANA: LENCANA, nasi: nasi, kepala: kepala, IKON: IKON,
    embed: embed,
    /* pemain baru: progres dikosongkan, riwayat untuk rekap guru tetap ada */
    gantiPemain: function () { data.nama = ''; data.diag = null; data.pos = {}; data.ujian = null; data.tingkat = 0; data.bonus = 0; data.jejak = 0; data.rekor = {}; data.avatar = ''; try { localStorage.removeItem('jp-ujian-draf'); } catch (e) { /* abaikan */ } simpan(); },
    posBerikut: posBerikut,
    hapusRiwayat: function () { data.riwayat = []; simpan(); } };
})();
