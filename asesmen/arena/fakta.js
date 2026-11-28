/* Fakta atau Mitos? Kuis kilat 60 detik. Geser kartu ke kanan untuk fakta, ke kiri untuk mitos. */
(function () {
  'use strict';
  var PERNYATAAN = [
    ['Makanan tetap sampai ke lambung walaupun kita makan sambil berbaring.', true, 'Otot kerongkongan meremas bergantian (gerak peristaltik), jadi makanan tidak bergantung pada gravitasi.'],
    ['Sari makanan paling banyak diserap di usus halus.', true, 'Jonjot usus halus menyerap sari makanan ke dalam darah.'],
    ['Usus besar menyerap air dari sisa makanan.', true, 'Karena airnya diserap, sisa makanan menjadi lebih padat.'],
    ['Makanan tidak melewati hati.', true, 'Hati adalah organ tambahan. Ia membuat empedu yang dikirim ke usus halus.'],
    ['Nasi terasa manis kalau dikunyah lama.', true, 'Air liur mengubah zat tepung menjadi gula. Itu pencernaan kimiawi.'],
    ['Makan sayur dan buah membantu BAB lancar.', true, 'Serat dari sayur dan buah membuat sisa makanan mudah dikeluarkan.'],
    ['Asam lambung membantu membunuh kuman yang ikut tertelan.', true, 'Itu sebabnya kita jarang sakit walaupun makanan tidak steril.'],
    ['Mencuci tangan sebelum makan mencegah kuman masuk ke perut.', true, 'Kuman di tangan bisa ikut tertelan bersama makanan.'],
    ['Usus halus lebih panjang daripada tinggi badan orang dewasa.', true, 'Usus halus orang dewasa panjangnya beberapa meter dan tersusun berlipat di perut.'],
    ['Lambung bisa mengembang ketika kita makan banyak.', true, 'Dinding lambung berlipat-lipat sehingga bisa melebar.'],
    ['Pencernaan dimulai di mulut.', true, 'Gigi menghaluskan makanan dan air liur mulai mencernanya.'],
    ['Pankreas mengirim cairan pencerna ke usus halus.', true, 'Cairan pankreas membantu mencerna makanan di usus halus.'],
    ['Makanan melewati paru-paru sebelum sampai ke lambung.', false, 'Makanan lewat kerongkongan. Paru-paru adalah alat pernapasan.'],
    ['Sari makanan paling banyak diserap di lambung.', false, 'Lambung mengaduk makanan menjadi bubur. Penyerapan utama ada di usus halus.'],
    ['Pencernaan baru dimulai di lambung.', false, 'Pencernaan sudah dimulai di mulut, oleh gigi dan air liur.'],
    ['Permen karet yang tertelan menempel di usus selama tujuh tahun.', false, 'Permen karet memang tidak tercerna, tetapi tetap keluar bersama feses dalam beberapa hari.'],
    ['Banyak minum air putih membuat BAB makin keras.', false, 'Justru air membuat feses lunak. Kurang minum bisa menyebabkan sembelit.'],
    ['Makanan dari mulut langsung masuk ke usus besar.', false, 'Urutannya: mulut, kerongkongan, lambung, usus halus, baru usus besar.'],
    ['Makanan melewati pankreas.', false, 'Pankreas organ tambahan. Ia hanya mengirim cairan pencerna ke usus halus.'],
    ['Kita tidak perlu mengunyah karena lambung bisa menghaluskan semuanya.', false, 'Mengunyah meringankan kerja lambung dan membantu pencernaan.'],
    ['Feses yang keras tanda kita sudah cukup minum.', false, 'Feses keras sering tanda kurang minum dan kurang serat.'],
    ['Usus besar adalah tempat utama mencerna makanan.', false, 'Makanan paling banyak dicerna di lambung dan usus halus. Usus besar menyerap air.'],
    ['Kerongkongan mencerna makanan dengan enzim.', false, 'Kerongkongan hanya menyalurkan makanan ke lambung dengan gerak peristaltik.'],
    ['Makan terburu-buru tidak berpengaruh pada pencernaan.', false, 'Makanan yang kurang dikunyah membuat lambung bekerja lebih berat dan perut bisa kembung.']
  ];
  JP_ARENA.daftar('fakta', {
    lagu: 'riang',
    sapa: [JP.el('b', { text: 'Hai, aku Hali! ' }), 'Banyak kabar tentang perut yang belum tentu benar. Bantu aku memilah: fakta atau mitos? Waktumu 60 detik.'],
    cara: ['Baca kalimat di kartu.', 'Geser kartu ke kanan atau ketuk Fakta bila benar. Geser ke kiri atau ketuk Mitos bila salah. Bisa juga tombol panah.', 'Benar berturut-turut memberi bonus. Kalau salah, baca penjelasannya, lalu lanjut.'],
    main: function (api) {
      var el = api.el, sisa = 60, skor = 0, runtun = 0, benar = 0, salah = 0, urut = JP.acak(PERNYATAAN), i = 0, kunci = false, jeda = false;
      var tSkor = el('b', { text: '0' }), tWaktu = el('b', { text: '60' }), tRuntun = el('span', {}), meter = el('i', { style: 'width:100%' });
      var kartu = el('div', { 'class': 'kartu-fm' }), papan = el('div', { 'class': 'papan-fm' }, kartu), catatan = el('p', { 'class': 'catatan-fm', 'aria-live': 'polite' });
      var bM = el('button', { 'class': 'btn besar-fm mitos', type: 'button', onclick: function () { jawab(false); } }, '✗ Mitos'), bF = el('button', { 'class': 'btn besar-fm fakta', type: 'button', onclick: function () { jawab(true); } }, 'Fakta ✓');
      api.bingkai([el('div', { 'class': 'hud' }, [el('span', {}, ['Skor ', tSkor]), tRuntun, el('span', {}, ['Waktu ', tWaktu])]), el('div', { 'class': 'meter waktu' }, meter), papan, catatan, el('div', { 'class': 'row', style: 'justify-content:center;gap:14px' }, [bM, bF])]);
      function tampil() {
        if (i >= urut.length) { urut = JP.acak(PERNYATAAN); i = 0; }
        kartu.className = 'kartu-fm masuk'; kartu.style.transform = ''; kartu.textContent = urut[i][0]; catatan.textContent = ''; kunci = false;
      }
      function jawab(f) {
        if (kunci || !api.hidup) { return; } kunci = true;
        var p = urut[i], ok = p[1] === f;
        kartu.className = 'kartu-fm ' + (f ? 'kanan' : 'kiri');
        if (ok) {
          runtun++; benar++; var n = 10 + (runtun >= 3 ? Math.min(runtun - 2, 5) * 2 : 0); skor += n; tSkor.textContent = String(skor);
          if (runtun >= 3) { JP.bunyi.kombo(runtun); tRuntun.textContent = ''; tRuntun.appendChild(el('span', { 'class': 'kombo pop', text: 'x' + runtun })); } else { JP.bunyi.benar(); }
          catatan.textContent = '+' + n + (p[1] ? ' · Fakta!' : ' · Benar, itu mitos!');
          i++; api.tunda(tampil, 380);
        } else {
          runtun = 0; salah++; tRuntun.textContent = ''; JP.bunyi.salah(); jeda = true;
          catatan.textContent = ''; catatan.appendChild(el('span', { 'class': 'koreksi' }, [el('b', { text: (p[1] ? 'Ini fakta. ' : 'Ini mitos. ') }), p[2]]));
          i++; api.tunda(function () { jeda = false; tampil(); }, 2600);
        }
      }
      function kunciTombol(e) { if (!api.hidup) { removeEventListener('keydown', kunciTombol); return; } if (e.key === 'ArrowRight' || e.key === 'f') { jawab(true); } else if (e.key === 'ArrowLeft' || e.key === 'm') { jawab(false); } }
      addEventListener('keydown', kunciTombol);
      /* geser kartu */
      var x0 = null, dx = 0;
      kartu.addEventListener('pointerdown', function (e) { if (kunci) { return; } x0 = e.clientX; dx = 0; kartu.setPointerCapture(e.pointerId); kartu.classList.add('seret'); });
      kartu.addEventListener('pointermove', function (e) { if (x0 === null) { return; } dx = e.clientX - x0; kartu.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 18) + 'deg)'; kartu.classList.toggle('arah-kanan', dx > 50); kartu.classList.toggle('arah-kiri', dx < -50); });
      function lepas() { if (x0 === null) { return; } x0 = null; kartu.classList.remove('seret', 'arah-kanan', 'arah-kiri'); if (dx > 80) { jawab(true); } else if (dx < -80) { jawab(false); } else { kartu.style.transform = ''; } }
      kartu.addEventListener('pointerup', lepas); kartu.addEventListener('pointercancel', lepas);
      tampil();
      api.putar(function (dt) {
        if (!jeda) { sisa -= dt; }
        tWaktu.textContent = String(Math.max(0, Math.ceil(sisa))); meter.style.width = Math.max(0, sisa / 60 * 100) + '%';
        if (sisa <= 0) {
          removeEventListener('keydown', kunciTombol);
          api.selesai(skor, { ringkas: benar + ' benar, ' + salah + ' salah', ket: benar + ' jawaban benar dan ' + salah + ' salah.', fakta: 'Sebelum percaya kabar tentang tubuh, cek dulu ke buku atau gurumu.' });
          return false;
        }
      });
    }
  });
})();
