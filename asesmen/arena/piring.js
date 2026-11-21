/* Piring Sehat: susun menu untuk tiga waktu makan. Nilai: 2 sehat, 1 boleh sesekali, 0 kurang baik. */
(function () {
  'use strict';
  var SLOT = [['pokok', 'Makanan pokok', '🍚'], ['lauk', 'Lauk', '🍗'], ['sayur', 'Sayur', '🥬'], ['buah', 'Buah / penutup', '🍎'], ['minum', 'Minuman', '🥛']];
  /* [nama, ikon, slot, nilai, berserat, alasan] */
  var MAKANAN = [
    ['Nasi putih', '🍚', 'pokok', 2, false, 'Sumber tenaga utama.'],
    ['Nasi merah', '🍙', 'pokok', 2, true, 'Sumber tenaga dan kaya serat.'],
    ['Jagung rebus', '🌽', 'pokok', 2, true, 'Sumber tenaga yang berserat.'],
    ['Roti gandum', '🍞', 'pokok', 2, true, 'Gandum utuh kaya serat.'],
    ['Mi instan pedas', '🍜', 'pokok', 0, false, 'Pedas dan berminyak, bisa membuat perut perih.'],
    ['Kentang goreng', '🍟', 'pokok', 0, false, 'Berminyak dan rendah serat.'],
    ['Ikan bakar', '🐟', 'lauk', 2, false, 'Protein tanpa banyak minyak.'],
    ['Telur rebus', '🥚', 'lauk', 2, false, 'Protein yang mudah dicerna.'],
    ['Tahu dan tempe', '🫘', 'lauk', 2, true, 'Protein nabati yang berserat.'],
    ['Ayam goreng tepung', '🍗', 'lauk', 1, false, 'Enak, tetapi berminyak. Boleh sesekali.'],
    ['Sosis goreng', '🌭', 'lauk', 0, false, 'Berminyak dan banyak garam.'],
    ['Sayur bayam', '🥬', 'sayur', 2, true, 'Serat membantu BAB lancar.'],
    ['Brokoli kukus', '🥦', 'sayur', 2, true, 'Kaya serat dan vitamin.'],
    ['Sayur wortel', '🥕', 'sayur', 2, true, 'Berserat dan baik untuk mata.'],
    ['Pisang', '🍌', 'buah', 2, true, 'Buah berserat yang lembut di perut.'],
    ['Apel', '🍎', 'buah', 2, true, 'Kulitnya kaya serat.'],
    ['Jeruk', '🍊', 'buah', 2, true, 'Berair dan berserat.'],
    ['Permen', '🍬', 'buah', 0, false, 'Manis tanpa serat, buruk untuk gigi.'],
    ['Donat gula', '🍩', 'buah', 0, false, 'Berminyak dan terlalu manis.'],
    ['Air putih', '💧', 'minum', 2, false, 'Air membuat feses lunak dan BAB lancar.'],
    ['Susu', '🥛', 'minum', 2, false, 'Bergizi untuk tubuh yang tumbuh.'],
    ['Es teh manis', '🧋', 'minum', 1, false, 'Banyak gula. Boleh sesekali.'],
    ['Minuman bersoda', '🥤', 'minum', 0, false, 'Bersoda dan manis, bisa membuat perut kembung.']
  ];
  var MISI = [
    { waktu: 'Sarapan', tokoh: 'gigo', teks: 'Selamat pagi! Siapkan sarapan lengkap: makanan pokok, lauk, sayur, buah, dan minuman, supaya kuat belajar sampai siang.' },
    { waktu: 'Makan siang', tokoh: 'kolo', teks: 'Aduh, aku susah BAB! Pilih makanan yang berserat dan minuman yang membuat sisa makanan lunak. Makanan berserat dapat bonus.', serat: true },
    { waktu: 'Makan malam', tokoh: 'lambu', teks: 'Perutku perih kalau makan pedas dan berminyak sebelum tidur. Pilih menu yang lembut untuk lambung, ya.' }
  ];
  JP_ARENA.daftar('piring', {
    lagu: 'pantai',
    sapa: [JP.el('b', { text: 'Halo, aku Kolo! ' }), 'Usus yang sehat dimulai dari piring. Bantu teman-temanku menyusun menu sarapan, makan siang, dan makan malam.'],
    cara: ['Baca permintaan di setiap waktu makan.', 'Ketuk makanan untuk menaruhnya di piring. Satu tempat hanya untuk satu makanan; ketuk lagi isi piring untuk mengosongkannya.', 'Tekan Sajikan. Makanan sehat dapat poin penuh, makanan yang boleh sesekali dapat sebagian. Lebih cepat, lebih banyak bonus.'],
    main: function (api) {
      var el = api.el, ronde = 0, total = 0, catat = [];
      function pilihan() {
        var hasil = [];
        SLOT.forEach(function (s) {
          var bagus = JP.acak(MAKANAN.filter(function (m) { return m[2] === s[0] && m[3] === 2; })), lain = JP.acak(MAKANAN.filter(function (m) { return m[2] === s[0] && m[3] < 2; }));
          if (s[0] === 'minum') {
            /* air putih selalu tersedia; minuman kedua diacak dari sisanya */
            var air = MAKANAN.filter(function (m) { return m[0] === 'Air putih'; })[0];
            hasil.push(air); hasil.push(JP.acak(MAKANAN.filter(function (m) { return m[2] === 'minum' && m !== air; }))[0]);
            return;
          }
          hasil.push(bagus[0]); hasil.push(lain.length ? lain[0] : bagus[1]);
        });
        return JP.acak(hasil);
      }
      function nilaiItem(m, misi) { var n = m[3] === 2 ? 18 : m[3] === 1 ? 8 : 0; if (misi.serat && m[4]) { n += 4; } if (misi.serat && m[0] === 'Air putih') { n += 4; } return n; }
      function main() {
        var misi = MISI[ronde], piring = {}, sisa = 40, sudah = false;
        var tWaktu = el('b', { text: '40' }), meter = el('i', { style: 'width:100%' });
        var tempat = {};
        var wadahPiring = el('div', { 'class': 'piring' }, SLOT.slice(0, 4).map(function (s) { tempat[s[0]] = el('button', { 'class': 'slot-piring', type: 'button', 'aria-label': s[1] + ' kosong', onclick: function () { kosongkan(s[0]); } }, [el('span', { 'class': 'bayang', text: s[2] }), el('span', { 'class': 'small', text: s[1] })]); return tempat[s[0]]; }));
        tempat.minum = el('button', { 'class': 'slot-piring gelas', type: 'button', 'aria-label': 'Minuman kosong', onclick: function () { kosongkan('minum'); } }, [el('span', { 'class': 'bayang', text: '🥛' }), el('span', { 'class': 'small', text: 'Minuman' })]);
        var daftarB = pilihan().map(function (m) { return el('button', { 'class': 'chip makanan', type: 'button', onclick: function () { taruh(m); } }, [el('span', { 'class': 'ikon', text: m[1] }), m[0]]); });
        var sajikan = el('button', { 'class': 'btn primary', type: 'button', disabled: true, text: 'Sajikan!', onclick: function () { nilai(); } });
        api.bingkai([
          el('div', { 'class': 'hud' }, [el('span', {}, el('b', { text: misi.waktu + ' · ' + (ronde + 1) + ' dari 3' })), el('span', {}, ['Skor ', el('b', { text: String(total) })]), el('span', {}, ['Waktu ', tWaktu])]),
          el('div', { 'class': 'meter waktu' }, meter),
          el('div', { 'class': 'dialog' }, [JP.tokoh(misi.tokoh, 70, misi.serat ? 'sedih' : 'senang'), el('p', { 'class': 'ucap', text: misi.teks })]),
          el('div', { 'class': 'meja' }, [wadahPiring, tempat.minum]),
          el('div', { 'class': 'chips', style: 'justify-content:center' }, daftarB),
          el('div', { 'class': 'row', style: 'justify-content:center' }, sajikan)
        ]);
        function segar() {
          SLOT.forEach(function (s) {
            var t = tempat[s[0]], m = piring[s[0]]; t.textContent = '';
            if (m) { t.classList.add('isi'); t.appendChild(el('span', { 'class': 'ikon-besar pop', text: m[1] })); t.appendChild(el('span', { 'class': 'small', text: m[0] })); t.setAttribute('aria-label', s[1] + ': ' + m[0] + '. Ketuk untuk mengosongkan'); }
            else { t.classList.remove('isi'); t.appendChild(el('span', { 'class': 'bayang', text: s[2] })); t.appendChild(el('span', { 'class': 'small', text: s[1] })); t.setAttribute('aria-label', s[1] + ' kosong'); }
          });
          sajikan.disabled = Object.keys(piring).length < 1;
        }
        function taruh(m) { if (sudah) { return; } piring[m[2]] = m; JP.bunyi.pop(); segar(); }
        function kosongkan(s) { if (sudah || !piring[s]) { return; } delete piring[s]; JP.bunyi.balik(); segar(); }
        function nilai() {
          if (sudah) { return; } sudah = true;
          var n = 0, baris = [];
          SLOT.forEach(function (s) {
            var m = piring[s[0]];
            if (!m) { baris.push(['∅', s[1] + ' kosong', 'Piringmu kurang lengkap.', 'kurang', 0]); return; }
            var p = nilaiItem(m, misi); n += p;
            baris.push([m[1], m[0], m[5], m[3] === 2 ? 'baik' : m[3] === 1 ? 'cukup' : 'kurang', p]);
          });
          var bonus = Math.round(Math.max(0, sisa) / 4); n = Math.min(100, n + bonus); total += n;
          catat.push(misi.waktu + ' ' + n);
          var mood = n >= 80 ? 'tawa' : n >= 50 ? 'senang' : 'sedih';
          if (n >= 80) { JP.bunyi.menang(); JP.konfeti(50); } else if (n >= 50) { JP.bunyi.benar(); } else { JP.bunyi.salah(); }
          api.bingkai([
            el('section', { 'class': 'panel stack pop' }, [
              el('div', { 'class': 'row', style: 'flex-wrap:nowrap;gap:14px' }, [JP.tokoh(misi.tokoh, 86, mood), el('div', { 'class': 'stack', style: 'gap:4px' }, [el('p', { 'class': 'kicker', text: misi.waktu }), el('h2', { text: n >= 80 ? 'Mantap, perutku senang!' : n >= 50 ? 'Lumayan, masih bisa lebih sehat.' : 'Waduh, perutku tidak nyaman.' }), el('p', { 'class': 'angka-besar', style: 'font-size:48px', text: '+' + n })])]),
              el('ul', { 'class': 'nilai-piring' }, baris.map(function (b) { return el('li', { 'class': b[3] }, [el('span', { 'class': 'ikon', text: b[0] }), el('span', { 'class': 'stack', style: 'gap:0' }, [el('b', { text: b[1] }), el('span', { 'class': 'small muted', text: b[2] })]), el('span', { 'class': 'poin', text: '+' + b[4] })]); })),
              el('p', { 'class': 'small muted', text: 'Bonus waktu +' + bonus + (misi.serat ? '. Makanan berserat dan air putih mendapat bonus di misi ini.' : '.') + ' Nilai tiap waktu makan paling tinggi 100.' }),
              el('div', { 'class': 'row', style: 'justify-content:center' }, el('button', { 'class': 'btn primary', type: 'button', 'data-mulai': '', text: ronde < 2 ? 'Lanjut ke ' + MISI[ronde + 1].waktu.toLowerCase() : 'Lihat hasil', onclick: function () { ronde++; if (ronde < 3) { main(); } else { api.selesai(total, { ringkas: catat.join(', '), ket: catat.join(' · ') + '.', fakta: 'Sayur, buah, dan air putih membantu BAB lancar. Kurangi makanan pedas, berminyak, dan bersoda supaya lambung dan usus tetap sehat.' }); } } }))
            ])
          ]);
        }
        api.putar(function (dt) { if (sudah) { return false; } sisa -= dt; tWaktu.textContent = String(Math.max(0, Math.ceil(sisa))); meter.style.width = Math.max(0, sisa / 40 * 100) + '%'; if (sisa <= 0) { nilai(); return false; } });
      }
      main();
    }
  });
})();
