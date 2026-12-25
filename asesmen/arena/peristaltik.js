/* Dorong Peristaltik: permainan ritme. Gelombang remasan otot kerongkongan mendorong makanan turun mengikuti irama. */
(function () {
  'use strict';
  var DUR = 45, JALAN = 1.6, SEMPURNA = 0.075, BAGUS = 0.15;
  var BEKAL = ['🍚', '🍌', '🥚', '🍞', '🥦', '🐟', '🌽', '🍎'];
  JP_ARENA.daftar('peristaltik', {
    lagu: 'tenang',
    sapa: [JP.el('b', { text: 'Aku Kero si kerongkongan! ' }), 'Ototku meremas bergantian dari atas ke bawah, seperti memeras pasta gigi, untuk mendorong makanan ke lambung. Bantu aku menjaga iramanya!'],
    cara: ['Cincin otot turun di dinding kerongkongan, tepat di belakang makanan. Tombol kiri dan kanan hanya cara mengetuk, bukan arah gerak otot.', 'Ketuk sisi kiri atau kanan layar tepat saat cincin menyentuh garis lingkaran. Di laptop pakai tombol panah kiri dan kanan.', 'Tepat waktu mendorong makanan turun. Bawa makanan sampai lambung sebanyak mungkin dalam 45 detik!'],
    main: function (api) {
      var el = api.el, wadah = el('div', { 'class': 'wadah-kanvas' }), K;
      var tSkor = el('b', { text: '0' }), tKombo = el('b', { text: '0' }), tWaktu = el('b', { text: String(DUR) });
      api.bingkai([el('div', { 'class': 'hud' }, [el('span', {}, ['Skor ', tSkor]), el('span', {}, ['Kombo ', tKombo]), el('span', {}, ['Waktu ', tWaktu])]), wadah,
        el('div', { 'class': 'row', style: 'justify-content:center;gap:12px' }, [el('button', { 'class': 'btn teal tombol-lajur', type: 'button', text: '◀ Kiri', onpointerdown: function (e) { e.preventDefault(); ketuk(0); } }), el('button', { 'class': 'btn teal tombol-lajur', type: 'button', text: 'Kanan ▶', onpointerdown: function (e) { e.preventDefault(); ketuk(1); } })])]);
      K = api.kanvas(wadah, 1.15, 290);
      var g = K.g, now = -1.8, nada = [], berikut = 0.4, lajurLalu = 1, skor = 0, kombo = 0, kmaks = 0, sempurna = 0, bagus = 0, luput = 0, maju = 0, sampai = 0, remas = [0, 0], gulir = 0, laju = 30, teks = [], bekal = 0, spanduk = null;
      function bpm(t) { return 96 + 44 * Math.min(1, Math.max(0, t) / DUR); }
      function tambahNada() {
        while (berikut < now + JALAN + 0.2 && berikut < DUR) {
          var t = berikut, lj = Math.random() < (berikut > 15 ? 0.25 : 0.12) ? lajurLalu : 1 - lajurLalu;
          nada.push({ t: t, l: lj }); lajurLalu = lj;
          if (t > 20 && Math.random() < 0.12) { nada.push({ t: t, l: 1 - lj }); }
          var iv = 60 / bpm(t); berikut += (t > 12 && Math.random() < 0.18) ? iv / 2 : iv;
        }
      }
      function lajurX(l) { return K.W * (l ? 0.69 : 0.31); }
      function yHit() { return K.H * 0.78; }
      function ketuk(l) {
        if (!api.hidup || now < 0) { return; }
        var best = null, bd = 9;
        nada.forEach(function (n) { if (!n.kena && !n.luput && n.l === l) { var dd = Math.abs(n.t - now); if (dd < bd) { bd = dd; best = n; } } });
        remas[l] = Math.max(remas[l], 0.5);
        if (!best || bd > BAGUS) { return; }
        best.kena = true; kombo++; kmaks = Math.max(kmaks, kombo); remas[l] = 1; laju += 70;
        var kali = 1 + Math.min(2, Math.floor(kombo / 10) * 0.5), pas = bd <= SEMPURNA;
        if (pas) { sempurna++; } else { bagus++; }
        skor += Math.round((pas ? 100 : 60) * kali); maju += pas ? 4.2 : 3;
        teks.push({ x: lajurX(l), y: yHit() - 30, s: pas ? 'Sempurna!' : 'Bagus', w: pas ? '#ffc857' : '#6fd6cf', u: 0 });
        if (pas) { JP.bunyi.pop(); } else { JP.bunyi.ketuk(); }
        if (kombo > 0 && kombo % 10 === 0) { JP.bunyi.kombo(kombo / 10 + 2); }
        if (maju >= 100) { maju = 0; sampai++; skor += 500; bekal = (bekal + 1) % BEKAL.length; spanduk = { s: 'Sampai di lambung! +500', u: 0 }; JP.bunyi.koin(); }
        tSkor.textContent = String(skor); tKombo.textContent = String(kombo);
      }
      K.c.addEventListener('pointerdown', function (e) { e.preventDefault(); var r = K.c.getBoundingClientRect(); ketuk(e.clientX - r.left < r.width / 2 ? 0 : 1); });
      function tombol(e) { if (!api.hidup) { removeEventListener('keydown', tombol); return; } if (e.repeat) { return; } var k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a' || k === 'f') { e.preventDefault(); ketuk(0); } else if (k === 'arrowright' || k === 'l' || k === 'j') { e.preventDefault(); ketuk(1); } }
      addEventListener('keydown', tombol);

      function dinding(l, warna) {
        var W = K.W, H = K.H, x0 = lajurX(l), arah = l ? -1 : 1, yh = yHit();
        g.beginPath();
        for (var y = 0; y <= H; y += 6) { var tonjol = remas[l] * 26 * Math.exp(-Math.pow(y - yh, 2) / (2 * 46 * 46)), x = x0 + arah * tonjol; if (y === 0) { g.moveTo(x, y); } else { g.lineTo(x, y); } }
        g.strokeStyle = warna; g.lineWidth = 34; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke();
        /* lipatan otot bergerak naik saat makanan turun */
        g.strokeStyle = 'rgba(122,31,45,.35)'; g.lineWidth = 2;
        for (var yy = (gulir % 26) - 26; yy < H; yy += 26) { var t2 = remas[l] * 26 * Math.exp(-Math.pow(yy - yh, 2) / (2 * 46 * 46)), xx = x0 + arah * t2; g.beginPath(); g.moveTo(xx - 15, yy); g.quadraticCurveTo(xx, yy + 6, xx + 15, yy); g.stroke(); }
        return W;
      }
      function gambar() {
        var W = K.W, H = K.H, yh = yHit();
        var lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#3a1f3d'); lg.addColorStop(1, '#5a2748'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
        g.fillStyle = 'rgba(255,170,190,.10)'; g.fillRect(lajurX(0), 0, lajurX(1) - lajurX(0), H);
        dinding(0, '#f6a184'); dinding(1, '#f6a184');
        /* target */
        var denyut = 1 + 0.08 * Math.max(0, Math.cos(now * Math.PI * 2 * bpm(now) / 60));
        [0, 1].forEach(function (l) { g.beginPath(); g.arc(lajurX(l), yh, 22 * denyut, 0, 6.283); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 3; g.stroke(); });
        /* nada */
        nada.forEach(function (n) {
          if (n.kena) { return; }
          var y = yh - (n.t - now) / JALAN * (yh + 30); if (y < -30 || y > H + 30) { return; }
          var x = lajurX(n.l);
          g.beginPath(); g.ellipse(x, y, 24, 12, 0, 0, 6.283); g.fillStyle = n.luput ? 'rgba(160,160,160,.5)' : (n.l ? '#ffc857' : '#6fd6cf'); g.fill(); g.lineWidth = 3; g.strokeStyle = '#12262d'; g.stroke();
          g.beginPath(); g.ellipse(x - 6, y - 4, 7, 3, 0, 0, 6.283); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
        });
        /* bekal makanan */
        var r = Math.min(34, W * 0.12), sq = 1 + (remas[0] + remas[1]) * 0.12;
        g.save(); g.translate(W / 2, yh + 4); g.scale(1 / sq, sq);
        g.beginPath(); g.arc(0, 0, r, 0, 6.283); g.fillStyle = '#fff3d6'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#12262d'; g.stroke();
        g.font = Math.round(r * 1.1) + 'px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(BEKAL[bekal], 0, 2);
        g.restore();
        /* jalur kemajuan */
        var px = 16, pw = W - 32, py = 12, tepi = (lajurX(0) - 17) / 2;
        g.fillStyle = 'rgba(28,13,34,.86)'; g.fillRect(0, 0, W, 46);
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(px, py, pw, 10); g.fillStyle = '#ff6a4d'; g.fillRect(px, py, pw * maju / 100, 10);
        g.font = '600 12px Lexend, system-ui, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('Mulut', px, py + 14); g.textAlign = 'right'; g.fillText('Lambung · ' + sampai + '×', px + pw, py + 14);
        /* petunjuk sisi */
        g.font = '600 13px Lexend, system-ui, sans-serif'; g.fillStyle = 'rgba(255,255,255,.8)'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('ketuk', tepi, yh - 2); g.fillText('kiri', tepi, yh + 15); g.fillText('ketuk', W - tepi, yh - 2); g.fillText('kanan', W - tepi, yh + 15);
        /* teks melayang */
        teks.forEach(function (t) { g.globalAlpha = Math.max(0, 1 - t.u); g.font = '700 ' + Math.round(18 + t.u * 6) + 'px Fredoka, system-ui, sans-serif'; g.fillStyle = t.w; g.textAlign = 'center'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#2a1230'; g.strokeText(t.s, t.x, t.y - t.u * 30); g.fillText(t.s, t.x, t.y - t.u * 30); g.globalAlpha = 1; });
        if (spanduk) { g.globalAlpha = Math.max(0, 1 - Math.max(0, spanduk.u - 1)); g.fillStyle = 'rgba(18,38,45,.8)'; g.fillRect(0, H * 0.36, W, 50); g.font = '700 22px Fredoka, system-ui, sans-serif'; g.fillStyle = '#ffc857'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(spanduk.s, W / 2, H * 0.36 + 25); g.globalAlpha = 1; }
        if (now < 0) { g.fillStyle = 'rgba(18,38,45,.55)'; g.fillRect(0, 0, W, H); g.font = '700 54px Fredoka, system-ui, sans-serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(now < -1.2 ? 'Siap…' : String(Math.ceil(-now / 0.6)), W / 2, H / 2); }
      }
      var habis = false;
      api.putar(function (dt) {
        if (habis) { return false; }
        now += dt; tambahNada();
        nada.forEach(function (n) { if (!n.kena && !n.luput && now - n.t > BAGUS) { n.luput = true; luput++; kombo = 0; tKombo.textContent = '0'; teks.push({ x: lajurX(n.l), y: yHit() - 30, s: 'Luput', w: '#ff9da0', u: 0 }); } });
        nada = nada.filter(function (n) { return now - n.t < 1; });
        remas[0] *= Math.pow(0.02, dt); remas[1] *= Math.pow(0.02, dt);
        laju += (30 - laju) * Math.min(1, dt * 3); gulir += laju * dt;
        teks.forEach(function (t) { t.u += dt * 1.6; }); teks = teks.filter(function (t) { return t.u < 1; });
        if (spanduk) { spanduk.u += dt; if (spanduk.u > 2) { spanduk = null; } }
        tWaktu.textContent = String(Math.max(0, Math.ceil(DUR - Math.max(0, now))));
        gambar();
        if (now > DUR + 0.4) {
          habis = true; removeEventListener('keydown', tombol);
          var tot = sempurna + bagus + luput;
          api.selesai(skor, { ringkas: sampai + ' kali sampai lambung, kombo ' + kmaks, ket: 'Makanan sampai ke lambung ' + sampai + ' kali. Sempurna ' + sempurna + ', bagus ' + bagus + ', luput ' + luput + ' dari ' + tot + '. Kombo terpanjang ' + kmaks + '.', fakta: 'Gerakan meremas bergantian ini disebut gerak peristaltik. Karena itu makanan tetap sampai ke lambung walaupun kita makan sambil berbaring.' });
          return false;
        }
      });
    }
  });
})();
