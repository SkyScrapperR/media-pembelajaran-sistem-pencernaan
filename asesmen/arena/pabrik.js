/* Pabrik Pencernaan: kartu berjalan di ban berjalan, pilih mekanik atau kimiawi sebelum jatuh. */
(function () {
  'use strict';
  /* [teks, ikon, mekanik?, penjelasan] */
  var KARTU = [
    ['Gigi memotong dan mengunyah nasi', '🦷', true, 'Makanan dipotong menjadi kecil tanpa berubah zatnya.'],
    ['Gigi geraham menghaluskan kacang', '🥜', true, 'Menghaluskan hanya mengubah ukuran, jadi mekanik.'],
    ['Lidah membolak-balik makanan di mulut', '👅', true, 'Lidah menggerakkan makanan. Zatnya tidak berubah.'],
    ['Otot kerongkongan meremas makanan ke bawah', '💪', true, 'Gerak peristaltik adalah gerakan otot, jadi mekanik.'],
    ['Dinding lambung meremas dan mengaduk makanan', '🌀', true, 'Mengaduk dengan otot termasuk pencernaan mekanik.'],
    ['Otot usus mendorong makanan maju', '➡️', true, 'Usus juga bergerak peristaltik untuk mendorong makanan.'],
    ['Makanan diaduk sampai seperti bubur', '🥣', true, 'Diaduk oleh gerakan otot lambung, jadi mekanik.'],
    ['Air liur mengubah zat tepung menjadi gula', '💧', false, 'Enzim di air liur mengubah zat makanan, jadi kimiawi.'],
    ['Nasi terasa manis setelah lama dikunyah', '🍚', false, 'Rasa manis muncul karena zat tepung diubah enzim air liur.'],
    ['Getah lambung memecah protein daging', '🥩', false, 'Enzim di getah lambung mengubah zat makanan.'],
    ['Enzim pankreas mencerna makanan di usus halus', '🧪', false, 'Enzim mengubah zat makanan menjadi lebih sederhana.'],
    ['Makanan diubah menjadi sari makanan', '✨', false, 'Pengubahan zat oleh enzim adalah pencernaan kimiawi.'],
    ['Enzim di usus halus menuntaskan pencernaan', '🔬', false, 'Enzim bekerja mengubah zat makanan, jadi kimiawi.'],
    ['Asam lambung melunakkan makanan', '🫧', false, 'Asam lambung bekerja dengan zat kimia, bukan dengan gerakan otot.']
  ];
  JP_ARENA.daftar('pabrik', {
    lagu: 'robot',
    sapa: [JP.el('b', { text: 'Pabrik Lambu sibuk sekali! ' }), 'Setiap kartu adalah satu kejadian di tubuh. Masukkan ke mesin Mekanik (gerakan, memotong, mengaduk) atau Kimiawi (zat diubah enzim atau asam).'],
    cara: ['Kartu berjalan dari kiri ke kanan di ban berjalan.', 'Ketuk Mekanik atau Kimiawi sebelum kartu jatuh di ujung kanan. Bisa juga tombol panah kiri dan kanan.', 'Jawab cepat untuk bonus. Salah atau terlambat mengurangi satu nyawa. Shift selesai setelah 30 kartu.'],
    main: function (api) {
      var el = api.el, nyawa = 3, skor = 0, runtun = 0, no = 0, benar = 0, kartu = null, pos = 0, lama = 6, jeda = 0, tumpuk = JP.acak(KARTU), MAKS = 30;
      var tSkor = el('b', { text: '0' }), tNyawa = el('span', {}, api.hati(3)), tNo = el('b', { text: '0/' + MAKS }), tKombo = el('span', {});
      var ban = el('div', { 'class': 'ban' }, [el('div', { 'class': 'ban-sabuk' }), el('div', { 'class': 'ban-ujung', 'aria-hidden': 'true', text: '⚠' })]);
      var info = el('p', { 'class': 'catatan-fm', 'aria-live': 'polite' });
      var bM = el('button', { 'class': 'mesin mekanik', type: 'button', onclick: function () { jawab(true); } }, [el('span', { 'class': 'ikon', text: '⚙️' }), el('b', { text: 'Mekanik' }), el('span', { 'class': 'small', text: 'gerakan, potong, aduk' })]);
      var bK = el('button', { 'class': 'mesin kimiawi', type: 'button', onclick: function () { jawab(false); } }, [el('span', { 'class': 'ikon', text: '🧪' }), el('b', { text: 'Kimiawi' }), el('span', { 'class': 'small', text: 'zat diubah enzim/asam' })]);
      api.bingkai([el('div', { 'class': 'hud' }, [tNyawa, el('span', {}, ['Skor ', tSkor]), tKombo, el('span', {}, ['Kartu ', tNo])]), ban, info, el('div', { 'class': 'mesin-baris' }, [bM, bK])]);
      function baru() {
        if (no >= MAKS) { return akhir(); }
        if (!tumpuk.length) { tumpuk = JP.acak(KARTU); }
        var k = tumpuk.pop(); no++; tNo.textContent = no + '/' + MAKS;
        lama = Math.max(2.4, 6 - no * 0.13); pos = 0;
        kartu = { d: k, el: el('div', { 'class': 'ban-kartu' }, [el('span', { 'class': 'ikon', text: k[1] }), el('span', { text: k[0] })]) };
        ban.appendChild(kartu.el); geser();
      }
      function geser() { if (kartu) { kartu.el.style.left = (pos * 100) + '%'; kartu.el.style.transform = 'translateX(-' + (pos * 100) + '%)'; } }
      function jawab(mekanik) {
        if (!kartu || jeda > 0 || !api.hidup) { return; }
        var k = kartu, ok = k.d[2] === mekanik; kartu = null;
        k.el.classList.add(mekanik ? 'ke-kiri' : 'ke-kanan'); (mekanik ? bM : bK).classList.add('tekan'); setTimeout(function () { bM.classList.remove('tekan'); bK.classList.remove('tekan'); k.el.remove(); }, 420);
        if (ok) {
          benar++; runtun++; var n = 10 + Math.round((1 - pos) * 8) + Math.min(runtun - 1, 6); skor += n; tSkor.textContent = String(skor); info.textContent = '+' + n + ' · ' + k.d[3];
          if (runtun >= 3) { JP.bunyi.kombo(runtun); tKombo.textContent = ''; tKombo.appendChild(el('span', { 'class': 'kombo pop', text: 'x' + runtun })); } else { JP.bunyi.koin(); }
          jeda = 0.45;
        } else { salah(k.d, (mekanik ? 'Bukan mekanik. ' : 'Bukan kimiawi. ')); }
      }
      function salah(dk, awal) {
        runtun = 0; tKombo.textContent = ''; nyawa--; tNyawa.textContent = ''; tNyawa.appendChild(api.hati(nyawa)); JP.bunyi.salah();
        ban.classList.remove('shake'); void ban.offsetWidth; ban.classList.add('shake');
        info.textContent = ''; info.appendChild(el('span', { 'class': 'koreksi' }, [el('b', { text: awal + 'Itu ' + (dk[2] ? 'mekanik' : 'kimiawi') + '. ' }), dk[3]]));
        jeda = 2.4; if (nyawa <= 0) { jeda = 1.6; }
      }
      var selesai = false;
      function akhir() {
        selesai = true; removeEventListener('keydown', tombol);
        api.selesai(skor, { ringkas: benar + ' dari ' + no + ' kartu tepat', judul: nyawa > 0 ? 'Shift selesai!' : 'Pabrik kewalahan!', ket: benar + ' dari ' + no + ' kartu masuk mesin yang tepat.', fakta: 'Mekanik mengubah ukuran makanan dengan gerakan. Kimiawi mengubah zat makanan dengan enzim atau asam.' });
      }
      function tombol(e) { if (!api.hidup) { removeEventListener('keydown', tombol); return; } if (e.key === 'ArrowLeft') { jawab(true); } else if (e.key === 'ArrowRight') { jawab(false); } }
      addEventListener('keydown', tombol);
      baru();
      api.putar(function (dt) {
        if (selesai) { return false; }
        if (jeda > 0) { jeda -= dt; if (jeda <= 0) { if (nyawa <= 0) { akhir(); return false; } if (!kartu) { baru(); } } return; }
        if (!kartu) { baru(); return; }
        pos += dt / lama; geser();
        if (pos >= 1) { var k = kartu; kartu = null; k.el.classList.add('jatuh-ban'); setTimeout(function () { k.el.remove(); }, 500); salah(k.d, 'Terlambat! '); }
      });
    }
  });
})();
