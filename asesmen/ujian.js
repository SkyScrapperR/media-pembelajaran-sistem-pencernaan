/* Ujian Akhir Penjelajah: asesmen sumatif 15 butir, skor maksimum 100, pembahasan di akhir */
(function () {
  'use strict';
  var el = JP.el, S = JP_SOAL, app = document.getElementById('app');
  var soal, i, jawab, peta;
  JP.audio.halaman('tenang', 'fokus');
  document.body.classList.add('w-pos', 'w7');
  function bingkai(isi, lebar) { app.textContent = ''; app.appendChild(el('div', { 'class': 'wrap', style: lebar ? 'width:min(920px,100%)' : '' }, [JP.kepala('asesmen')].concat(isi))); window.scrollTo(0, 0); }
  /* jawaban disimpan di perangkat selama ujian berjalan, supaya tidak hilang saat halaman termuat ulang; berlaku 6 jam */
  var DRAF = 'jp-ujian-draf';
  function simpanDraf() { try { localStorage.setItem(DRAF, JSON.stringify({ nama: JP.data.nama, waktu: Date.now(), i: i, jawab: jawab, acak: soal.map(function (s) { return { id: s.q.id, urut: s.urut, kanan: s.kanan, keping: s.keping }; }) })); } catch (e) { /* abaikan */ } }
  function hapusDraf() { try { localStorage.removeItem(DRAF); } catch (e) { /* abaikan */ } }
  function bacaDraf() {
    try {
      var x = JSON.parse(localStorage.getItem(DRAF));
      if (!x || x.nama !== JP.data.nama || Date.now() - x.waktu > 216e5 || x.jawab.length !== S.UJIAN.length || x.acak.some(function (a, k) { return a.id !== S.UJIAN[k].id; })) { return null; }
      return x;
    } catch (e) { return null; }
  }
  function lanjutkan(x) { soal = x.acak.map(function (a, k) { return { q: S.UJIAN[k], urut: a.urut, kanan: a.kanan, keping: a.keping }; }); jawab = x.jawab; i = x.i; peta = JP_jalur(soal.length); tampil(); }
  function awal() {
    var draf = bacaDraf(), no = JP.posBerikut(), jml = 0;
    for (var n = 1; n <= 6; n++) { if (JP.data.pos[n] && JP.data.pos[n].bintang > 0) { jml++; } }
    bingkai([el('section', { 'class': 'panel stack', style: 'align-items:center;text-align:center' }, [
      el('div', { 'class': 'bob' }, JP.nasi(96, 'tawa')),
      el('p', { 'class': 'kicker', text: 'Langkah 5 dari 5' }),
      el('h1', { text: 'Ujian Akhir Penjelajah' }),
      no && !draf ? el('div', { 'class': 'fb stack', style: 'gap:8px;width:100%' }, [el('b', { text: 'Pos Pemeriksaan belum selesai (' + jml + ' dari 6).' }), el('span', { text: 'Sebaiknya selesaikan dulu supaya kamu lebih siap.' }), el('a', { 'class': 'btn primary', style: 'justify-content:center', href: 'pos.html?pos=' + no, text: 'Kerjakan Pos ' + no + ' dulu' })]) : null,
      draf ? el('div', { 'class': 'fb good stack', style: 'gap:8px;width:100%' }, [el('b', { text: 'Ujianmu tadi belum selesai.' }), el('span', { text: 'Jawabanmu masih tersimpan.' }), el('button', { 'class': 'btn primary', type: 'button', style: 'justify-content:center', text: 'Lanjutkan dari soal ' + (draf.i + 1), onclick: function () { JP.bunyi.ketuk(); lanjutkan(draf); } })]) : null,
      el('p', { 'class': 'lead', text: 'Temani Si Nasi menempuh seluruh saluran pencernaan. Setiap soal yang kamu jawab membuatnya maju satu langkah. Ada 15 soal dengan nilai tertinggi 100. Pembahasan muncul setelah semua soal selesai.' }),
      el('ul', { 'class': 'small muted', style: 'text-align:left;margin:0;padding-left:20px' }, [
        el('li', { text: 'Bentuk soal: pilihan ganda, pilih lebih dari satu, menjodohkan, mengurutkan, dan isian singkat.' }),
        el('li', { text: 'Kamu boleh kembali ke soal sebelumnya sebelum menekan Selesai.' }),
        el('li', { text: 'Raih nilai ' + S.KKTP + ' ke atas untuk mendapat sertifikat.' })
      ]),
      el('button', { 'class': 'btn' + (no || draf ? '' : ' primary'), type: 'button', text: draf ? 'Mulai dari awal' : no ? 'Tetap mulai ujian' : 'Mulai ujian', onclick: function () { if (draf && !confirm('Jawaban yang tersimpan akan dihapus. Mulai dari awal?')) { return; } JP.bunyi.ketuk(); mulai(); setTimeout(function () { JP_pandu.mulai('ujian', PANDU); }, 500); } })
    ])]);
  }
  function mulai() {
    soal = S.UJIAN.map(function (q) {
      var s = { q: q };
      if (q.opsi) { s.urut = JP.acak(q.opsi.map(function (_, k) { return k; })); }
      if (q.tipe === 'jodoh') { s.kanan = JP.acak(q.pasangan.map(function (_, k) { return k; })); }
      if (q.tipe === 'urut') { s.keping = JP.acak(q.urutan); }
      return s;
    });
    jawab = soal.map(function (s) { var t = s.q.tipe; return t === 'pg' ? null : t === 'pgk' ? [] : t === 'jodoh' ? {} : t === 'urut' ? [] : ''; });
    i = 0; peta = JP_jalur(soal.length); tampil();
  }
  function terisi(k) { var q = soal[k].q, a = jawab[k]; return q.tipe === 'pg' ? a !== null : q.tipe === 'pgk' ? a.length > 0 : q.tipe === 'jodoh' ? Object.keys(a).length === q.pasangan.length : q.tipe === 'urut' ? a.length === q.urutan.length : a.trim() !== ''; }
  var RENDER = {
    pg: function (s, segar) {
      return el('div', { 'class': 'stack', style: 'gap:8px' }, s.urut.map(function (k, n) {
        return el('button', { 'class': 'opt' + (jawab[i] === k ? ' pick' : ''), type: 'button', 'aria-pressed': jawab[i] === k ? 'true' : 'false', onclick: function () { JP.bunyi.ketuk(); jawab[i] = k; segar(); } }, [el('span', { 'class': 'key', text: 'ABCD'[n] }), el('span', { text: s.q.opsi[k] })]);
      }));
    },
    pgk: function (s, segar) {
      return el('div', { 'class': 'stack', style: 'gap:8px' }, [el('p', { 'class': 'small muted', text: 'Boleh memilih lebih dari satu.' })].concat(s.urut.map(function (k) {
        var on = jawab[i].indexOf(k) >= 0;
        return el('button', { 'class': 'opt' + (on ? ' pick' : ''), type: 'button', role: 'checkbox', 'aria-checked': on ? 'true' : 'false', onclick: function () { JP.bunyi.ketuk(); if (on) { jawab[i].splice(jawab[i].indexOf(k), 1); } else { jawab[i].push(k); } segar(); } }, [el('span', { 'class': 'key', style: 'border-radius:8px', text: on ? '✓' : '' }), el('span', { text: s.q.opsi[k] })]);
      })));
    },
    jodoh: function (s, segar) {
      var a = jawab[i], pas = s.q.pasangan;
      return el('div', { 'class': 'stack', style: 'gap:8px' }, [el('p', { 'class': 'small muted', text: 'Ketuk satu organ, lalu ketuk prosesnya. Ketuk lagi untuk mengganti pasangan.' }),
        el('div', { style: 'display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:10px' }, [
          el('div', { 'class': 'stack', style: 'gap:8px' }, pas.map(function (p, k) { return el('button', { 'class': 'chip' + (s.pilih === k ? ' pick' : ''), type: 'button', style: 'width:100%;border-radius:14px;text-align:left;min-height:52px', onclick: function () { JP.bunyi.ketuk(); s.pilih = k; segar(); } }, [p[0], a[k] !== undefined ? el('span', { 'class': 'badge', style: 'margin-left:6px', text: String(s.kanan.indexOf(a[k]) + 1) }) : null]); })),
          el('div', { 'class': 'stack', style: 'gap:8px' }, s.kanan.map(function (k, n) {
            var dipakai = Object.keys(a).filter(function (x) { return a[x] === k; })[0];
            return el('button', { 'class': 'chip' + (dipakai !== undefined ? ' pick' : ''), type: 'button', style: 'width:100%;border-radius:14px;text-align:left;min-height:52px;padding:6px 14px', onclick: function () {
              if (s.pilih === undefined || s.pilih === null) { return; } JP.bunyi.ketuk();
              if (dipakai !== undefined) { delete a[dipakai]; } a[s.pilih] = k; s.pilih = null; segar();
            } }, [el('span', { 'class': 'badge', style: 'margin-right:6px', text: String(n + 1) }), pas[k][1]]);
          }))
        ])]);
    },
    urut: function (s, segar) {
      var a = jawab[i];
      return el('div', { 'class': 'stack', style: 'gap:8px' }, [el('p', { 'class': 'small muted', text: 'Ketuk nama organ sesuai urutan. Ketuk kotak yang sudah terisi untuk membatalkannya.' }),
        el('ol', { 'class': 'kotak-urut' }, s.q.urutan.map(function (_, k) {
          return el('li', {}, el('button', { 'class': 'slot' + (a[k] ? ' fill' : k === a.length ? ' next' : ''), type: 'button', style: 'width:100%;background:' + (a[k] ? '' : 'transparent'), disabled: !a[k], 'aria-label': a[k] ? 'Batalkan ' + a[k] : 'Posisi ' + (k + 1) + ' kosong', onclick: function () { a.splice(k); segar(); } }, [el('span', { 'class': 'n', text: String(k + 1) }), a[k] || '']));
        })),
        el('div', { 'class': 'chips' }, s.keping.map(function (nm) { return el('button', { 'class': 'chip', type: 'button', disabled: a.indexOf(nm) >= 0, text: nm, onclick: function () { JP.bunyi.ketuk(); a.push(nm); segar(); } }); }))]);
    },
    isian: function (s, segar, tombol) {
      var inp = el('input', { type: 'text', maxlength: 30, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Ketik jawabanmu', 'aria-label': 'Jawaban', value: jawab[i] });
      inp.addEventListener('input', function () { jawab[i] = inp.value; tombol(); simpanDraf(); });
      return el('div', {}, inp);
    }
  };
  function tampil() {
    document.body.classList.add('fokus');
    var s = soal[i], q = s.q;
    var maju = el('button', { 'class': 'btn primary', type: 'button', onclick: function () { JP.audio.henti(); if (i + 1 < soal.length) { JP.bunyi.naik(i); i++; tampil(); } else { var kosong = soal.filter(function (_, k) { return !terisi(k); }).length; if (!kosong || confirm('Masih ada ' + kosong + ' soal yang belum lengkap. Selesaikan ujian sekarang?')) { nilai(); } } } });
    var isi = el('div', {});
    function tombol() { maju.textContent = i + 1 < soal.length ? (terisi(i) ? 'Lanjut' : 'Lewati dulu') : 'Selesai'; }
    function segar() { isi.textContent = ''; isi.appendChild(RENDER[q.tipe](s, segar, tombol)); tombol(); simpanDraf(); }
    peta.style.maxWidth = '170px';
    bingkai([
      el('div', { 'class': 'hud' }, [el('span', { text: 'Soal ' + (i + 1) + ' dari ' + soal.length }), el('span', { 'class': 'badge', text: 'Skor soal ini: ' + q.skor })]),
      el('div', { 'class': 'meter' }, el('i', { style: 'width:' + (i / soal.length * 100) + '%;background:var(--sun)' })),
      el('div', { style: 'display:flex;gap:16px;align-items:flex-start' }, [
        el('section', { 'class': 'panel stack', style: 'flex:1;min-width:0' }, [el('div', { 'class': 'row soal-kepala' }, [el('h2', { style: 'font-size:20px;line-height:1.3', text: q.q }), JP.audio.tombolBaca('ujian-' + q.id, S.teksBaca(q), 'Dengarkan soal')]), isi,
          el('div', { 'class': 'row', style: 'justify-content:space-between' }, [el('button', { 'class': 'btn', type: 'button', disabled: i === 0, text: 'Sebelumnya', onclick: function () { JP.audio.henti(); JP.bunyi.balik(); i--; tampil(); } }), maju])]),
        el('aside', { 'class': 'petaSisi', style: 'flex:0 0 170px', 'aria-hidden': 'true' }, peta)
      ])
    ], true);
    segar();
    /* peta kemajuan hanya di layar lebar; di HP cukup batang kemajuan */
    if (window.matchMedia('(max-width: 640px)').matches) { peta.parentNode.style.display = 'none'; } else { try { peta.atur(i); } catch (e) { peta.parentNode.style.display = 'none'; } }
  }
  function jarak(a, b) { var m = [], x, y; for (x = 0; x <= a.length; x++) { m[x] = [x]; } for (y = 0; y <= b.length; y++) { m[0][y] = y; } for (x = 1; x <= a.length; x++) { for (y = 1; y <= b.length; y++) { m[x][y] = Math.min(m[x - 1][y] + 1, m[x][y - 1] + 1, m[x - 1][y - 1] + (a[x - 1] === b[y - 1] ? 0 : 1)); } } return m[a.length][b.length]; }
  function skorSoal(k) {
    var q = soal[k].q, a = jawab[k], n = 0;
    if (q.tipe === 'pg') { return a === q.kunci ? q.skor : 0; }
    if (q.tipe === 'pgk') { if (!a.length) { return 0; } q.opsi.forEach(function (_, o) { if ((q.kunci.indexOf(o) >= 0) === (a.indexOf(o) >= 0)) { n += 2; } }); return n; }
    if (q.tipe === 'jodoh') { q.pasangan.forEach(function (_, o) { if (a[o] === o) { n += 2; } }); return n; }
    if (q.tipe === 'urut') { q.urutan.forEach(function (nm, o) { if (a[o] === nm) { n++; } }); return n === q.urutan.length ? q.skor : n; }
    var t = a.toLowerCase().replace(/gerak(an)?/g, '').replace(/[^a-z]/g, '');
    return t === q.kunci ? q.skor : (t && jarak(t, q.kunci) <= 2 ? 6 : 0);
  }
  function teksJawab(k) {
    var q = soal[k].q, a = jawab[k];
    if (q.tipe === 'pg') { return a === null ? '(kosong)' : q.opsi[a]; }
    if (q.tipe === 'pgk') { return a.length ? a.slice().sort().map(function (o) { return q.opsi[o]; }).join('; ') : '(kosong)'; }
    if (q.tipe === 'jodoh') { return q.pasangan.map(function (p, o) { return p[0] + ' → ' + (a[o] !== undefined ? q.pasangan[a[o]][1] : '(kosong)'); }).join('; '); }
    if (q.tipe === 'urut') { return a.length ? a.join(', ') : '(kosong)'; }
    return a.trim() || '(kosong)';
  }
  function teksKunci(q) {
    if (q.tipe === 'pg') { return q.opsi[q.kunci]; }
    if (q.tipe === 'pgk') { return q.kunci.map(function (o) { return q.opsi[o]; }).join('; '); }
    if (q.tipe === 'jodoh') { return q.pasangan.map(function (p) { return p[0] + ' → ' + p[1]; }).join('; '); }
    if (q.tipe === 'urut') { return q.urutan.join(', '); }
    return q.kunci;
  }
  /* perbandingan jawaban benar di Cek Bekal dengan nilai ujian yang baru selesai */
  function perkembangan(total) {
    var dg = JP.data.diag; if (!dg || !dg.items || !dg.items.length) { return null; }
    var awalan = Math.round(dg.items.filter(function (x) { return x.benar; }).length / dg.items.length * 100), beda = total - awalan;
    function brs(t, n, k) { return el('div', { 'class': 'brs' }, [el('span', { text: t }), el('div', { 'class': 'jalur' }, el('i', { 'class': k, style: 'width:' + n + '%' })), el('span', { text: String(n) })]); }
    return el('section', { 'class': 'panel stack perkembangan' }, [
      el('h2', { text: 'Perkembanganmu' }),
      el('div', { 'class': 'batang' }, [brs('Cek Bekal, sebelum belajar', awalan, 'awal'), brs('Ujian Akhir, sesudah belajar', total, null)]),
      el('p', { text: beda > 0 ? 'Naik ' + beda + ' angka sejak Cek Bekal. Usahamu kelihatan!' : 'Soal ujian memang lebih banyak dan lebih menantang. Pelajari lagi bagian yang lemah di bawah, lalu coba lagi.' }),
      el('p', { 'class': 'small muted', text: 'Angka Cek Bekal dihitung dari persentase jawabanmu yang benar.' })
    ]);
  }
  function nilai() {
    hapusDraf(); document.body.classList.remove('fokus');
    var skor = soal.map(function (_, k) { return skorSoal(k); }), total = skor.reduce(function (a, b) { return a + b; }, 0);
    var perTP = S.TP.map(function (_, t) { var d = 0, m = 0; soal.forEach(function (s, k) { if (s.q.tp === t + 1) { d += skor[k]; m += s.q.skor; } }); return { dapat: d, maks: m }; });
    var lama = JP.data.ujian, tuntas = total >= S.KKTP, b = total >= 90 ? 3 : total >= S.KKTP ? 2 : total >= 60 ? 1 : 0;
    JP.data.ujian = { nilai: Math.max(total, lama ? lama.nilai : 0), terakhir: total, waktu: new Date().toISOString(), perTP: perTP, butir: soal.map(function (x, k) { return { id: x.q.id, tp: x.q.tp, dapat: skor[k], maks: x.q.skor }; }), coba: (lama ? lama.coba || 1 : 0) + 1 }; JP.simpan();
    JP.catat('Sumatif', S.predikat(total), total);
    /* angka nilai berputar naik dengan gulungan drum, lalu perayaan */
    var angka = el('p', { 'class': 'angka-besar', text: '0' });
    JP.bunyi.drumroll(1.5);
    var t0 = performance.now();
    (function hitung(t) {
      var k = Math.min(1, (t - t0) / 1500), e = 1 - Math.pow(1 - k, 3); angka.textContent = String(Math.round(total * e));
      if (k < 1) { requestAnimationFrame(hitung); return; }
      JP.bunyi.cring();
      if (tuntas) { JP.bunyi.menang(); JP.konfeti(160); JP.audio.rayakan('juara'); setTimeout(JP.bunyi.lencana, 700); } else { JP.bunyi.salah(); }
      JP.audio.nasi(tuntas ? 'lulus' : 'belum'); JP.cekNaik();
    })(t0);
    var tgl = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    bingkai([
      el('section', { 'class': 'panel stack pop', style: 'align-items:center;text-align:center' }, [
        el('div', { 'class': 'bob' }, JP.nasi(110, tuntas ? 'bangga' : 'sedih')),
        el('p', { 'class': 'kicker', text: 'Nilai Ujian Akhir' }),
        angka,
        JP.bintangMuncul(b),
        el('div', { 'class': 'row', style: 'justify-content:center' }, [el('span', { 'class': 'badge ' + (tuntas ? 'good' : 'sun'), text: S.predikat(total) }), el('span', { 'class': 'badge', text: tuntas ? 'Tuntas' : 'Belum tuntas (batas ' + S.KKTP + ')' })]),
        el('p', { 'class': 'lead', text: tuntas ? 'Selamat! Si Nasi sampai di ujung perjalanan berkat kamu.' : 'Jangan menyerah. Lihat bagian yang masih lemah di bawah, pelajari lagi, lalu ulangi ujiannya.' }),
        el('div', { 'class': 'row noprint', style: 'justify-content:center' }, [
          tuntas ? el('a', { 'class': 'btn primary', href: 'arena.html', text: 'Main di Arena Si Nasi' }) : el('a', { 'class': 'btn primary', href: '../belajar/', text: 'Belajar lagi' }),
          el('a', { 'class': 'btn', href: '../#menu', text: 'Lihat alur belajar' }),
          el('button', { 'class': 'btn', type: 'button', text: 'Ulangi ujian', onclick: function () { JP.audio.selesaiRayakan(); mulai(); } })
        ])
      ]),
      tuntas ? el('section', { 'class': 'sertifikat' }, [
        JP.medali('A', '', false, '#c98a2b'),
        el('p', { 'class': 'kicker', text: 'Sertifikat Penjelajah Pencernaan' }),
        el('p', { 'class': 'muted', text: 'diberikan kepada' }),
        JP.data.nama ? el('h2', { text: JP.data.nama }) : el('input', { 'class': 'nama-sertifikat', type: 'text', maxlength: 40, placeholder: 'Tulis namamu di sini', 'aria-label': 'Nama di sertifikat', autocomplete: 'off' }),
        el('p', { text: 'yang telah menuntaskan Ujian Akhir Penjelajah materi sistem pencernaan manusia dengan nilai ' + total + ' (' + S.predikat(total).toLowerCase() + ').' }),
        el('p', { 'class': 'small muted', text: tgl }),
        el('button', { 'class': 'btn small noprint', type: 'button', text: 'Cetak sertifikat', onclick: function () { /* hanya sertifikat yang tercetak, bukan soal dan jawabannya */ var hal = el('style', { text: '@page { size: A4 landscape; margin: 12mm; }' }); document.head.appendChild(hal); document.body.classList.add('cetak-sertifikat'); addEventListener('afterprint', function () { document.body.classList.remove('cetak-sertifikat'); hal.remove(); }, { once: true }); window.print(); } })
      ]) : null,
      perkembangan(total),
      el('section', { 'class': 'panel stack' }, [
        el('h2', { text: 'Capaian per tujuan pembelajaran' }),
        el('div', { 'class': 'stack' }, perTP.map(function (p, t) {
          var pr = p.maks ? Math.round(p.dapat / p.maks * 100) : 0;
          return el('div', { 'class': 'stack', style: 'gap:4px' }, [el('div', { 'class': 'row small', style: 'justify-content:space-between;flex-wrap:nowrap;align-items:flex-start' }, [el('span', { text: (t + 1) + '. ' + S.TP[t] }), el('b', { style: 'flex:none', text: p.dapat + '/' + p.maks })]),
            el('div', { 'class': 'meter' }, el('i', { style: 'width:' + pr + '%;background:' + (pr >= S.KKTP ? 'var(--good)' : 'var(--sun)') })),
              pr < S.KKTP ? el('div', { 'class': 'row noprint latih' }, S.POS.filter(function (o) { return o.tp === t + 1; }).map(function (o) { return el('a', { href: 'pos.html?pos=' + o.no, 'aria-label': 'Latih di Pos ' + o.no + ', ' + o.judul, text: 'Latih di Pos ' + o.no + ' →' }); })) : null]);
        }))
      ]),
      el('section', { 'class': 'panel stack' }, [
        el('h2', { text: 'Pembahasan' }),
        (function () {
        var butir = soal.map(function (s, k) {
          var penuh = skor[k] === s.q.skor;
          return el('li', { 'class': 'fb stack ' + (penuh ? 'good' : skor[k] > 0 ? '' : 'bad'), style: 'gap:4px' }, [
            el('div', { 'class': 'row', style: 'justify-content:space-between;flex-wrap:nowrap;align-items:flex-start' }, [el('b', { text: (k + 1) + '. ' + s.q.q }), el('span', { 'class': 'badge ' + (penuh ? 'good' : skor[k] > 0 ? 'sun' : 'bad'), style: 'flex:none', text: skor[k] + '/' + s.q.skor })]),
            el('span', { 'class': 'small', text: 'Jawabanmu: ' + teksJawab(k) }),
            penuh ? null : el('span', { 'class': 'small', text: 'Jawaban benar: ' + teksKunci(s.q) }),
            el('span', { 'class': 'small muted', text: s.q.bahas })
          ]);
        }), betul = butir.filter(function (_, k) { return skor[k] === soal[k].q.skor; }), salah = butir.filter(function (_, k) { return skor[k] !== soal[k].q.skor; });
        function daftar(x) { return el('ol', { 'class': 'stack', style: 'margin:0;padding:0;list-style:none' }, x); }
        return el('div', { 'class': 'stack' }, [
          salah.length ? el('p', { 'class': 'muted', text: salah.length + ' soal yang belum penuh. Baca pembahasannya, ya.' }) : el('p', { 'class': 'muted', text: 'Semua soal benar. Hebat!' }),
          salah.length ? daftar(salah) : null,
          betul.length ? el('details', { 'class': 'lipat' }, [el('summary', { text: 'Lihat ' + betul.length + ' soal yang sudah benar' }), daftar(betul)]) : null
        ]);
        })()
      ])
    ]);
  }
  awal();
  var PANDU = [
    { sel: '.panel h2', judul: 'Soal ujian', teks: 'Baca baik-baik. Jawabanmu baru dibahas setelah semua soal selesai.' },
    { sel: '.baca', judul: 'Bisa didengarkan', teks: 'Ketuk tombol ini kalau ingin soalnya dibacakan.', bulat: true },
    { sel: '.panel > .row:last-child', judul: 'Maju dan mundur', teks: 'Lanjut ke soal berikutnya, atau kembali ke soal sebelumnya untuk mengubah jawaban.' },
    { sel: '.petaSisi', judul: 'Perjalanan Si Nasi', teks: 'Setiap soal yang kamu lewati membuatku maju satu langkah di saluran pencernaan.' },
    { sel: '.hud', judul: 'Nomor dan skor', teks: 'Di sini terlihat soal ke berapa dan berapa skor soal ini. Semangat!' }
  ];
  JP.bantu = function () { if (document.querySelector('.petaSisi')) { JP_pandu.mulai('ujian', PANDU, { paksa: true }); } else { JP.toast('Panduan muncul saat ujian dimulai.'); } };
})();
