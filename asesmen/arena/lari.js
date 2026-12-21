/* Nasi Berlari: lari tanpa henti melewati saluran pencernaan. Tiga lajur, hindari kuman, kumpulkan sari makanan. */
(function () {
  'use strict';
  var TAHAP = [
    { n: 'Mulut', dinding: '#ff8fa3', lumen: ['#5a2034', '#7a2f45'], fakta: 'Gigi menghaluskan makanan, air liur mulai mencernanya.' },
    { n: 'Kerongkongan', dinding: '#f6a184', lumen: ['#4a2230', '#6a2a3e'], fakta: 'Otot kerongkongan meremas makanan turun ke lambung.' },
    { n: 'Lambung', dinding: '#f47a9d', lumen: ['#3a1f3d', '#5a2748'], fakta: 'Makanan diaduk menjadi bubur. Asam lambung membantu membunuh kuman.', gelembung: true },
    { n: 'Usus halus', dinding: '#ffa9be', lumen: ['#4a2a3a', '#6e3550'], fakta: 'Sari makanan diserap di sini. Sari makanan bernilai dua kali lipat!', jonjot: true, ganda: true },
    { n: 'Usus besar', dinding: '#f09a4f', lumen: ['#3f2a1c', '#5c3a22'], fakta: 'Air diserap dari sisa makanan. Ambil air putih untuk perisai!', airBanyak: true }
  ];
  var PANJANG = 320; /* meter per tahap */
  function gambarSvg(id, mood) {
    var svg = JP.tokoh(id, 96, mood).innerHTML.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    var img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return img;
  }
  JP_ARENA.daftar('lari', {
    lagu: 'robot',
    sapa: [JP.el('b', { text: 'Wuuush! ' }), 'Aku mau meluncur dari mulut sampai usus besar. Bantu aku menghindari kuman dan mengumpulkan sari makanan, ya!'],
    cara: ['Geser atau ketuk sisi kiri dan kanan layar untuk pindah lajur. Di laptop pakai tombol panah.', 'Hindari kuman hijau. Kumpulkan bola emas sari makanan; di usus halus nilainya dua kali lipat.', 'Tetes air putih memberi perisai selama beberapa detik. Larinya makin cepat, bertahanlah selama mungkin!'],
    main: function (api) {
      var el = api.el, wadah = el('div', { 'class': 'wadah-kanvas' });
      var tSkor = el('b', { text: '0' }), tJarak = el('b', { text: '0 m' }), tNyawa = el('span', {}, api.hati(3)), tTahap = el('b', { text: 'Mulut' });
      api.bingkai([el('div', { 'class': 'hud' }, [tNyawa, el('span', {}, tTahap), el('span', {}, ['Jarak ', tJarak]), el('span', {}, ['Skor ', tSkor])]), wadah]);
      var K = api.kanvas(wadah, 1.4), g = K.g;
      var imgNasi = gambarSvg('nasi', 'tawa'), imgSakit = gambarSvg('nasi', 'kaget'), imgKuman = gambarSvg('kuman', 'marah');
      var lajur = 1, xNasi = 1, v = 250, jarak = 0, sari = 0, nyawa = 3, kebal = 0, perisai = 0, benda = [], celah = 0, gulir = 0, tahapKe = -1, putaran = 1, spanduk = null, efek = [], gel = [], mulai = -1.4, goyang = 0;
      for (var i = 0; i < 14; i++) { gel.push({ x: Math.random(), y: Math.random(), r: 3 + Math.random() * 7 }); }
      function xLajur(l) { return K.W * (0.3 + l * 0.2); }
      function yNasi() { return K.H * 0.8; }
      function pindah(arah) { if (!api.hidup || nyawa <= 0) { return; } var b = Math.max(0, Math.min(2, lajur + arah)); if (b !== lajur) { lajur = b; JP.bunyi.wus(); } }
      var x0 = null, y0 = null;
      K.c.addEventListener('pointerdown', function (e) { e.preventDefault(); x0 = e.clientX; y0 = e.clientY; });
      K.c.addEventListener('pointerup', function (e) { if (x0 === null) { return; } var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 28) { pindah(dx > 0 ? 1 : -1); return; } var r = K.c.getBoundingClientRect(); pindah(e.clientX - r.left < r.width / 2 ? -1 : 1); });
      function tombol(e) { if (!api.hidup) { removeEventListener('keydown', tombol); return; } if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); pindah(-1); } else if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); pindah(1); } }
      addEventListener('keydown', tombol);
      function tahap() { return TAHAP[Math.floor(jarak / PANJANG) % TAHAP.length]; }
      function munculkan() {
        var t = tahap(), kosong = [0, 1, 2], isi = JP.acak(kosong), nKuman = Math.random() < Math.min(0.55, 0.15 + jarak / 4000) ? 2 : 1;
        for (var k = 0; k < nKuman; k++) { benda.push({ j: 'kuman', l: isi[k], y: -50, f: Math.random() * 6 }); }
        var bebas = isi[nKuman];
        if (Math.random() < (t.airBanyak ? 0.22 : 0.07)) { benda.push({ j: 'air', l: bebas, y: -50 }); }
        else { for (var s = 0; s < 3; s++) { benda.push({ j: 'sari', l: bebas, y: -50 - s * 46 }); } }
      }
      function catatEfek(x, y, s, w) { efek.push({ x: x, y: y, s: s, w: w, u: 0 }); }
      function kena() {
        if (kebal > 0) { return; }
        if (perisai > 0) { perisai = 0; kebal = 0.8; catatEfek(xLajur(lajur), yNasi() - 40, 'Perisai!', '#7fc8ff'); JP.bunyi.cring(); return; }
        nyawa--; kebal = 1.4; goyang = 0.35; tNyawa.textContent = ''; tNyawa.appendChild(api.hati(nyawa)); JP.bunyi.salah();
        catatEfek(xLajur(lajur), yNasi() - 40, 'Aduh!', '#ff9da0');
      }
      function gambar(t) {
        var W = K.W, H = K.H, th = tahap(), dw = W * 0.14;
        var lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, th.lumen[0]); lg.addColorStop(1, th.lumen[1]); g.fillStyle = lg; g.fillRect(0, 0, W, H);
        g.save(); if (goyang > 0) { g.translate((Math.random() - 0.5) * 10 * goyang / 0.35, 0); }
        /* garis lajur */
        g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; g.setLineDash([18, 22]); g.lineDashOffset = -gulir;
        [0.4, 0.6].forEach(function (f) { g.beginPath(); g.moveTo(W * f, 0); g.lineTo(W * f, H); g.stroke(); }); g.setLineDash([]);
        if (th.gelembung) { gel.forEach(function (b) { var y = ((b.y * H - gulir * 0.4) % H + H) % H; g.beginPath(); g.arc(dw + b.x * (W - 2 * dw), y, b.r, 0, 6.283); g.strokeStyle = 'rgba(231,255,154,.35)'; g.lineWidth = 1.5; g.stroke(); }); }
        /* dinding */
        [0, 1].forEach(function (sisi) {
          var x = sisi ? W - dw : 0; g.fillStyle = th.dinding; g.fillRect(x, 0, dw, H);
          g.fillStyle = 'rgba(122,31,45,.25)';
          for (var y = (gulir % 40) - 40; y < H; y += 40) {
            if (th.jonjot) { for (var j = 0; j < 3; j++) { g.beginPath(); g.ellipse(sisi ? W - dw - 2 : dw + 2, y + j * 13, 7, 5, 0, 0, 6.283); g.fillStyle = 'rgba(255,200,150,.9)'; g.fill(); } }
            else { g.fillRect(x, y, dw, 6); }
          }
        });
        /* benda */
        benda.forEach(function (b) {
          var x = xLajur(b.l), y = b.y;
          if (b.j === 'kuman') { var s = 54 + Math.sin(t / 160 + b.f) * 3; g.drawImage(imgKuman, x - s / 2, y - s * 0.62, s, s * 1.16); }
          else if (b.j === 'sari') { var gr = g.createRadialGradient(x, y, 2, x, y, 18); gr.addColorStop(0, '#fff7c2'); gr.addColorStop(0.5, '#ffc857'); gr.addColorStop(1, 'rgba(255,200,87,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 18, 0, 6.283); g.fill(); g.fillStyle = '#ffd56b'; g.beginPath(); g.arc(x, y, 8, 0, 6.283); g.fill(); }
          else { g.save(); g.translate(x, y); g.beginPath(); g.moveTo(0, -18); g.bezierCurveTo(12, -2, 14, 6, 0, 16); g.bezierCurveTo(-14, 6, -12, -2, 0, -18); g.fillStyle = '#7fc8ff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#12262d'; g.stroke(); g.restore(); }
        });
        /* Si Nasi */
        var xn = W * (0.3 + xNasi * 0.2), yn = yNasi();
        if (perisai > 0) { g.beginPath(); g.arc(xn, yn - 6, 40, 0, 6.283); g.fillStyle = 'rgba(127,200,255,.22)'; g.fill(); g.strokeStyle = 'rgba(127,200,255,' + (perisai < 1.5 ? (Math.sin(t / 60) > 0 ? 0.9 : 0.2) : 0.9) + ')'; g.lineWidth = 3; g.stroke(); }
        if (!(kebal > 0 && Math.floor(t / 90) % 2)) { var sz = 64, kem = Math.sin(t / 90) * 2; g.drawImage(kebal > 0 ? imgSakit : imgNasi, xn - sz / 2, yn - sz * 0.75 + kem, sz, sz * 1.16); }
        g.restore();
        efek.forEach(function (e) { g.globalAlpha = Math.max(0, 1 - e.u); g.font = '700 20px Fredoka, system-ui, sans-serif'; g.fillStyle = e.w; g.textAlign = 'center'; g.fillText(e.s, e.x, e.y - e.u * 34); g.globalAlpha = 1; });
        if (spanduk) {
          var a = Math.min(1, spanduk.u * 4, Math.max(0, 3.2 - spanduk.u)); g.globalAlpha = a; g.fillStyle = 'rgba(18,38,45,.85)'; g.fillRect(0, 54, W, 74);
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffc857'; g.font = '700 24px Fredoka, system-ui, sans-serif'; g.fillText(spanduk.j, W / 2, 76);
          g.fillStyle = '#fff'; g.font = '13px Lexend, system-ui, sans-serif'; var kata = spanduk.f.split(' '), baris = '', yy = 104, bar = [];
          kata.forEach(function (w) { if (g.measureText(baris + w).width > W - 30) { bar.push(baris); baris = ''; } baris += w + ' '; }); bar.push(baris);
          bar.slice(0, 2).forEach(function (b, k) { g.fillText(b.trim(), W / 2, yy + k * 16 - (bar.length > 1 ? 8 : 0)); }); g.globalAlpha = 1; g.textBaseline = 'alphabetic';
        }
        if (mulai < 0) { g.fillStyle = 'rgba(18,38,45,.5)'; g.fillRect(0, 0, W, H); g.font = '700 54px Fredoka, system-ui, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(mulai < -0.9 ? 'Siap…' : 'Ayo!', W / 2, H / 2); g.textBaseline = 'alphabetic'; }
      }
      var habis = false;
      api.putar(function (dt, t) {
        if (habis) { return false; }
        if (mulai < 0) { mulai += dt; gambar(t); return; }
        v = Math.min(640, v + dt * 5.5); var lang = v * dt;
        gulir += lang; jarak += lang / 40; xNasi += (lajur - xNasi) * Math.min(1, dt * 14);
        kebal = Math.max(0, kebal - dt); perisai = Math.max(0, perisai - dt); goyang = Math.max(0, goyang - dt);
        var ti = Math.floor(jarak / PANJANG);
        if (ti !== tahapKe) { tahapKe = ti; var th = TAHAP[ti % TAHAP.length]; if (ti > 0 && ti % TAHAP.length === 0) { putaran++; JP.bunyi.lencana(); } spanduk = { j: (putaran > 1 && ti % TAHAP.length === 0 ? 'Putaran ' + putaran + ' · ' : '') + th.n, f: th.fakta, u: 0 }; tTahap.textContent = th.n; if (ti > 0) { JP.bunyi.naik(); } }
        if (spanduk) { spanduk.u += dt; if (spanduk.u > 3.2) { spanduk = null; } }
        celah -= lang; if (celah <= 0) { munculkan(); celah = Math.max(170, 300 - jarak / 10); }
        var yn = yNasi(), th2 = tahap();
        benda.forEach(function (b) {
          b.y += lang; if (b.ambil) { return; }
          if (b.l === lajur && Math.abs(xNasi - lajur) < 0.5 && Math.abs(b.y - (yn - 10)) < (b.j === 'kuman' ? 30 : 34)) {
            b.ambil = true;
            if (b.j === 'kuman') { kena(); }
            else if (b.j === 'sari') { var n = th2.ganda ? 2 : 1; sari += n; JP.bunyi.koin(); catatEfek(xLajur(b.l), b.y, '+' + (n * 15), '#ffc857'); }
            else { perisai = 6; JP.bunyi.cring(); catatEfek(xLajur(b.l), b.y, 'Perisai air!', '#7fc8ff'); }
          }
        });
        benda = benda.filter(function (b) { return !b.ambil && b.y < K.H + 60; });
        efek.forEach(function (e) { e.u += dt * 1.5; }); efek = efek.filter(function (e) { return e.u < 1; });
        var skor = Math.floor(jarak) + sari * 15; tSkor.textContent = String(skor); tJarak.textContent = Math.floor(jarak) + ' m';
        gambar(t);
        if (nyawa <= 0) {
          habis = true; removeEventListener('keydown', tombol);
          api.tunda(function () { api.selesai(skor, { ringkas: Math.floor(jarak) + ' m sampai ' + tahap().n, judul: 'Si Nasi kelelahan!', ket: 'Kamu berlari ' + Math.floor(jarak) + ' meter sampai ' + tahap().n + (putaran > 1 ? ' (putaran ' + putaran + ')' : '') + ' dan mengumpulkan ' + sari + ' sari makanan.', fakta: 'Urutan saluran pencernaan: mulut, kerongkongan, lambung, usus halus, usus besar, lalu rektum dan anus.' }); }, 700);
          return false;
        }
      });
    }
  });
})();
