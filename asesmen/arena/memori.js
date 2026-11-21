/* Memori Organ: buka dua kartu, pasangkan tokoh organ dengan tugasnya. */
(function () {
  'use strict';
  var PASANGAN = [
    ['gigo', 'Mulut', 'Gigi memotong dan menghaluskan makanan'],
    ['kero', 'Kerongkongan', 'Meremas makanan turun ke lambung'],
    ['lambu', 'Lambung', 'Mengaduk makanan menjadi bubur'],
    ['hali', 'Usus halus', 'Menyerap sari makanan ke darah'],
    ['kolo', 'Usus besar', 'Menyerap air dari sisa makanan'],
    ['tiha', 'Hati', 'Membuat cairan empedu']
  ];
  JP_ARENA.daftar('memori', {
    lagu: 'gelembung',
    sapa: [JP.el('b', { text: 'Halo, aku Tiha si hati! ' }), 'Kartu-kartu kami tertukar. Buka dua kartu sekaligus dan pasangkan setiap organ dengan tugasnya.'],
    cara: ['Ketuk satu kartu, lalu ketuk kartu kedua.', 'Kalau organ dan tugasnya cocok, kartu tetap terbuka. Kalau tidak, kartu tertutup lagi.', 'Skor dimulai dari 1000 dan berkurang untuk setiap langkah tambahan dan setiap detik. Ingat letak kartunya!'],
    main: function (api) {
      var el = api.el, kartu = [], buka = [], cocok = 0, langkah = 0, waktu = 0, kunci = false;
      PASANGAN.forEach(function (p, k) { kartu.push({ k: k, jenis: 'organ' }); kartu.push({ k: k, jenis: 'tugas' }); });
      kartu = JP.acak(kartu);
      var tLangkah = el('b', { text: '0' }), tWaktu = el('b', { text: '0' }), tPas = el('b', { text: '0/6' });
      var kisi = el('div', { 'class': 'kisi-memori' }, kartu.map(function (c, n) {
        var p = PASANGAN[c.k];
        var muka = c.jenis === 'organ' ? el('span', { 'class': 'muka' }, [JP.tokoh(p[0], 58, 'senang'), el('b', { text: p[1] })]) : el('span', { 'class': 'muka tugas' }, el('span', { text: p[2] }));
        c.el = el('button', { 'class': 'kartu-memori', type: 'button', 'aria-label': 'Kartu ' + (n + 1) + ', tertutup', style: 'animation-delay:' + (n * 0.04) + 's', onclick: function () { pilih(c); } }, el('span', { 'class': 'isi', 'aria-hidden': 'true' }, [el('span', { 'class': 'punggung' }, JP.nasi(40)), muka]));
        return c.el;
      }));
      api.bingkai([el('div', { 'class': 'hud' }, [el('span', {}, ['Pasangan ', tPas]), el('span', {}, ['Langkah ', tLangkah]), el('span', {}, ['Waktu ', tWaktu, ' dtk'])]), kisi]);
      function label(c) { var p = PASANGAN[c.k]; return c.jenis === 'organ' ? p[1] : p[2]; }
      function pilih(c) {
        if (kunci || c.buka || c.pas) { return; }
        c.buka = true; c.el.classList.add('terbuka'); c.el.setAttribute('aria-label', label(c)); JP.bunyi.balik(); buka.push(c);
        if (buka.length < 2) { return; }
        langkah++; tLangkah.textContent = String(langkah);
        var a = buka[0], b = buka[1]; buka = [];
        if (a.k === b.k) {
          a.pas = b.pas = true; cocok++; tPas.textContent = cocok + '/6';
          api.tunda(function () { a.el.classList.add('pas'); b.el.classList.add('pas'); JP.bunyi.benar(); }, 260);
          if (cocok === PASANGAN.length) { api.tunda(selesai, 900); }
        } else {
          kunci = true;
          api.tunda(function () { [a, b].forEach(function (c2) { c2.buka = false; c2.el.classList.remove('terbuka'); c2.el.classList.add('goyang'); c2.el.setAttribute('aria-label', 'Kartu tertutup'); setTimeout(function () { c2.el.classList.remove('goyang'); }, 400); }); JP.bunyi.salah(); kunci = false; }, 850);
        }
      }
      var habis = false;
      function selesai() {
        habis = true;
        var skor = Math.max(0, 1000 - Math.max(0, langkah - 6) * 35 - Math.floor(waktu) * 4);
        api.selesai(skor, { ringkas: langkah + ' langkah, ' + Math.floor(waktu) + ' detik', ket: 'Semua pasangan ditemukan dalam ' + langkah + ' langkah dan ' + Math.floor(waktu) + ' detik.', fakta: 'Hati, kantong empedu, dan pankreas adalah organ tambahan. Makanan tidak melewatinya, tetapi cairannya membantu pencernaan di usus halus.' });
      }
      api.putar(function (dt) { if (habis) { return false; } waktu += dt; tWaktu.textContent = String(Math.floor(waktu)); });
    }
  });
})();
