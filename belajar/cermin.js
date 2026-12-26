/* Cermin Tubuh: organ 3D diletakkan di badan orang yang berdiri di depan kamera, lalu siswa menunjuk letak organnya.
   Gambar kamera hanya diolah di perangkat ini: tidak direkam, tidak disimpan, dan tidak dikirim. */
(function () {
  'use strict';
  var G = window.JP_3D, D = window.JP_DATA; if (!G || !D) { return; }
  var app = document.getElementById('app'), gl = document.getElementById('gl');
  function el(t, a, k) { var e = document.createElement(t); for (var n in (a || {})) { if (n === 'text') { e.textContent = a[n]; } else if (n === 'on') { e.addEventListener('click', a[n]); } else if (a[n] !== null) { e.setAttribute(n, a[n]); } } (k || []).forEach(function (x) { if (x) { e.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); } }); return e; }

  /* titik patokan model 3D: tengah bahu, tengah pinggul, dan perbandingan lebar bahu dengan panjang badan */
  var Y_BAHU = 5.1, Y_PINGGUL = -1.0, PANJANG = Y_BAHU - Y_PINGGUL, LEBAR = 4.4;
  /* pusat tiap organ di depan badan (koordinat model) dan jarak tunjuk yang masih dianggap tepat */
  var LETAK = {
    mulut: { x: 0, y: 7.05, r: 1.0, tanya: 'Di mana mulutmu?', benar: 'Betul! Pencernaan dimulai dari mulut.' },
    kerongkongan: { x: 0, y: 4.7, r: 1.15, tanya: 'Di mana kerongkonganmu?', benar: 'Betul! Kerongkongan ada di tengah dada.' },
    hati: { x: -1.05, y: 3.1, r: 1.3, tanya: 'Di mana hatimu?', benar: 'Betul! Hati ada di perut kanan atas.' },
    lambung: { x: 1.2, y: 2.5, r: 1.3, tanya: 'Di mana lambungmu?', benar: 'Betul! Lambung ada di perut kiri atas.' },
    ususHalus: { x: 0.1, y: 0.2, r: 1.35, tanya: 'Di mana usus halusmu?', benar: 'Betul! Usus halus ada di tengah perut bawah.' }
  };
  var ARAH = { mulut: 'Mulut ada di wajahmu.', kerongkongan: 'Coba tunjuk tengah dadamu.', hati: 'Coba tunjuk perut bagian atas, sebelah kanan.', lambung: 'Coba tunjuk perut bagian atas, sebelah kiri.', ususHalus: 'Coba tunjuk perut di sekitar pusar.' };
  /* letak nama organ, digeser ke tepi supaya tidak saling menutupi */
  var NAMA = { kerongkongan: [0.1, 4.7, 0], hati: [-1.75, 3.55, 0], lambung: [2.0, 2.75, 0], ususHalus: [0.35, -0.55, 0], ususBesar: [-2.05, 1.0, 0] }, LABEL = Object.keys(NAMA);
  var TAHAN = 1.1, SALAH = 1.7;

  var C = window.JP_CERMIN = { aktif: false }, pose = null, arus = null, video = null, ulang = 0, cermin = true, hadap = 'user';
  var kam = new THREE.OrthographicCamera(0, 1, 1, 0, 0.1, 4000); kam.position.z = 2000;
  var jendela = null, simpan = null, titik = null, kini = null, tujuan = null, akhirLihat = 0, W = 1, H = 1, label = {}, main = null;

  /* ---------- tampilan ---------- */
  var isi = el('div', { 'class': 'cm-isi' }), jari = el('div', { 'class': 'cm-jari', 'aria-hidden': 'true', hidden: '' }), pesan = el('p', { 'class': 'cm-pesan', role: 'status', hidden: '' });
  var labelBox = el('div', { 'class': 'cm-label', 'aria-hidden': 'true' }), lapis = el('section', { id: 'cermin', 'aria-label': 'Cermin Tubuh', hidden: '' }, [labelBox, jari, pesan, isi]);
  app.appendChild(lapis);
  LABEL.concat('mulut').forEach(function (id) { label[id] = el('span', { hidden: '', text: D.BY[id].n }); label[id].style.setProperty('--c', D.BY[id].col); labelBox.appendChild(label[id]); });
  function tombol(t, f, u) { return el('button', { type: 'button', 'class': 'btn' + (u ? ' primary' : ''), text: t, on: f }); }
  function pasang(kelas, anak) { isi.className = 'cm-isi ' + kelas; isi.textContent = ''; anak.forEach(function (x) { if (x) { isi.appendChild(x); } }); var b = isi.querySelector('.btn.primary'); if (b) { b.focus({ preventScroll: true }); } }
  function kabar(t) { if (pesan.textContent !== t) { pesan.textContent = t; } pesan.hidden = !t; }

  function awal() {
    kabar('');
    pasang('tengah', [el('div', { 'class': 'cm-kartu' }, [
      el('h2', { text: 'Cermin Tubuh' }),
      el('p', { 'class': 'cm-lead', text: 'Organ pencernaan akan muncul di badanmu dan ikut bergerak bersamamu.' }),
      el('ol', {}, [
        el('li', { text: 'Taruh laptop atau HP di meja, atau minta temanmu memegangnya.' }),
        el('li', { text: 'Berdiri sekitar dua langkah dari kamera, sampai kepala dan pinggangmu kelihatan.' }),
        el('li', { text: 'Tunjuk letak organmu saat ditanya, lalu tahan sebentar.' })
      ]),
      el('p', { 'class': 'cm-aman', text: 'Gambar kamera hanya diolah di perangkat ini. Tidak direkam, tidak disimpan, dan tidak dikirim ke siapa pun.' }),
      el('div', { 'class': 'acts' }, [tombol('Nyalakan kamera', nyala, true), tombol('Kembali', C.tutup)])
    ])]);
  }
  function gagal(judul, teks, ulangi) {
    lepas(); kabar(''); app.classList.remove('cm-nyala');
    pasang('tengah', [el('div', { 'class': 'cm-kartu' }, [el('h2', { text: judul }), el('p', { 'class': 'cm-lead', text: teks }), el('div', { 'class': 'acts' }, [ulangi ? tombol('Coba lagi', nyala, true) : null, tombol('Kembali', C.tutup, !ulangi)])])]);
  }

  /* ---------- kamera dan pelacak ---------- */
  function lepas() { ulang++; if (arus) { arus.getTracks().forEach(function (t) { t.stop(); }); arus = null; } if (video) { video.remove(); video = null; } titik = kini = tujuan = null; }
  function bukaKamera() {
    return navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: hadap, width: { ideal: 1280 }, height: { ideal: 720 } } });
  }
  function siapkanPose() {
    if (pose) { return Promise.resolve(pose); }
    var P = new URL('../assets/pustaka/pose/', location.href).href;
    return import(P + 'vision_bundle.js').then(function (M) {
      function buat(d) { return M.PoseLandmarker.createFromOptions({ wasmLoaderPath: P + 'vision_wasm_internal.js', wasmBinaryPath: P + 'vision_wasm_internal.wasm' }, { baseOptions: { modelAssetPath: P + 'pose_lite.task', delegate: d }, runningMode: 'VIDEO', numPoses: 1 }); }
      return buat('GPU').catch(function () { return buat('CPU'); });
    }).then(function (p) { pose = p; return p; });
  }
  function nyala() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { gagal('Kamera tidak bisa dibuka di sini', 'Buka web ini langsung di Chrome, Edge, atau Safari, bukan dari dalam aplikasi chat.'); return; }
    lepas(); var ini = ulang;
    pasang('tengah', [el('div', { 'class': 'cm-kartu cm-tunggu', role: 'status' }, [el('div', { 'class': 'cm-putar', 'aria-hidden': 'true' }), el('h2', { text: 'Menyiapkan cermin…' }), el('p', { 'class': 'cm-lead', text: 'Kalau muncul pertanyaan, pilih Izinkan kamera. Pemakaian pertama mengunduh sekitar 9 MB.' }), el('div', { 'class': 'acts' }, [tombol('Batal', C.tutup)])])]);
    bukaKamera().then(function (s) {
      if (ini !== ulang) { s.getTracks().forEach(function (t) { t.stop(); }); return null; }
      arus = s;
      var set = s.getVideoTracks()[0].getSettings ? s.getVideoTracks()[0].getSettings() : {}; cermin = set.facingMode ? set.facingMode !== 'environment' : hadap === 'user';
      video = el('video', { id: 'cmVideo', playsinline: '', muted: '', autoplay: '', 'aria-hidden': 'true' }); video.muted = true; video.srcObject = s; video.classList.toggle('balik', cermin);
      app.insertBefore(video, gl);
      return video.play().then(siapkanPose).then(function () { if (ini === ulang) { app.classList.add('cm-nyala'); bebas(); lacak(ini); } });
    }).catch(function (e) {
      if (ini !== ulang) { return; }
      var n = e && e.name;
      if (n === 'NotAllowedError' || n === 'SecurityError') { gagal('Kamera belum diizinkan', 'Ketuk ikon di samping alamat web, izinkan kamera, lalu coba lagi.', true); }
      else if (n === 'NotFoundError' || n === 'OverconstrainedError') { gagal('Kamera tidak ditemukan', 'Kamu tetap bisa mengenal letak organ lewat Jelajah Tubuh.'); }
      else if (n === 'NotReadableError') { gagal('Kamera sedang dipakai', 'Tutup aplikasi lain yang memakai kamera, lalu coba lagi.', true); }
      else { gagal('Cermin belum bisa dibuka', 'Periksa sambungan internetmu, lalu coba lagi.', true); }
    });
  }
  /* pelacak dijalankan secukupnya, supaya gambar tetap lancar di HP */
  function lacak(ini) {
    if (ini !== ulang || !C.aktif) { return; }
    var t0 = performance.now(), jeda = 50;
    if (!document.hidden && video && video.readyState >= 2) {
      try { var h = pose.detectForVideo(video, t0); titik = h.landmarks && h.landmarks[0] ? h.landmarks[0] : null; dunia = h.worldLandmarks && h.worldLandmarks[0]; if (titik) { akhirLihat = t0; hitung(); } } catch (e) { /* bingkai ini dilewati */ }
      jeda = Math.min(220, Math.max(30, (performance.now() - t0) * 0.9));
    }
    setTimeout(function () { lacak(ini); }, jeda);
  }
  var dunia = null;
  /* titik kamera (0 sampai 1) ke piksel layar, mengikuti object-fit: cover */
  function layar(p) { var vw = video.videoWidth || 1280, vh = video.videoHeight || 720, s = Math.max(W / vw, H / vh), x = (p.x * vw - vw / 2) * s + W / 2, y = (p.y * vh - vh / 2) * s + H / 2; return { x: cermin ? W - x : x, y: y }; }
  function jelas(p) { return p && (p.visibility === undefined || p.visibility > 0.5) && p.x > -0.05 && p.x < 1.05 && p.y > -0.05 && p.y < 1.05; }
  function hitung() {
    var a = titik[11], b = titik[12], c = titik[23], d = titik[24]; /* 11 bahu kiri, 12 bahu kanan, 23 dan 24 pinggul */
    if (!jelas(a) || !jelas(b)) { tujuan = null; return; }
    var A = layar(a), B = layar(b), sx = (A.x + B.x) / 2, sy = (A.y + B.y) / 2, lebar = Math.hypot(A.x - B.x, A.y - B.y), putar = 0, bawah = jelas(c) && jelas(d);
    if (dunia) { putar = Math.max(-0.9, Math.min(0.9, Math.atan2(dunia[11].z - dunia[12].z, Math.abs(dunia[11].x - dunia[12].x) + 0.001))); }
    var dx = 0, dy = lebar / Math.max(0.55, Math.cos(putar)) * PANJANG / LEBAR;
    if (bawah) { var P1 = layar(c), P2 = layar(d); dx = (P1.x + P2.x) / 2 - sx; dy = (P1.y + P2.y) / 2 - sy; }
    var pj = Math.hypot(dx, dy); if (pj < 20) { return; }
    var m1 = titik[9], m2 = titik[10], mu = jelas(m1) && jelas(m2) ? layar({ x: (m1.x + m2.x) / 2, y: (m1.y + m2.y) / 2 }) : null;
    var lbr = lebar / Math.max(0.55, Math.cos(putar)) / LEBAR, s = pj / PANJANG;
    tujuan = { x: sx, y: sy, s: s, l: Math.max(0.82, Math.min(1.25, lbr / s)), miring: Math.atan2(dx, dy), putar: putar, mx: mu ? mu.x : null, my: mu ? mu.y : null, bawah: bawah };
  }
  /* piksel layar ke koordinat depan badan */
  function keBadan(p) { var q = kini, dx = p.x - q.x, dy = p.y - q.y, c = Math.cos(q.miring), s = Math.sin(q.miring), u = dx * c - dy * s, v = dx * s + dy * c; return { x: u / (q.s * q.l) * (cermin ? -1 : 1), y: Y_BAHU - v / q.s }; }

  /* ---------- gambar setiap bingkai ---------- */
  var tmp = new THREE.Vector3();
  C.gambar = function (dt) {
    W = gl.clientWidth || innerWidth; H = gl.clientHeight || innerHeight;
    kam.right = W; kam.top = H; kam.updateProjectionMatrix();
    var ada = tujuan && performance.now() - akhirLihat < 900, k = 1 - Math.exp(-14 * dt), w = G.world;
    if (ada) {
      if (!kini) { kini = Object.assign({}, tujuan); }
      ['x', 'y', 's', 'l', 'miring'].forEach(function (n) { kini[n] += (tujuan[n] - kini[n]) * k; }); kini.putar += (tujuan.putar - kini.putar) * k * 0.6; kini.bawah = tujuan.bawah;
      if (tujuan.mx !== null) { kini.mx = kini.mx == null ? tujuan.mx : kini.mx + (tujuan.mx - kini.mx) * k; kini.my = kini.my == null ? tujuan.my : kini.my + (tujuan.my - kini.my) * k; }
    } else if (performance.now() - akhirLihat > 900) { kini = null; }
    w.visible = !!kini;
    if (kini) {
      w.rotation.set(0, cermin ? -kini.putar : kini.putar, kini.miring, 'ZYX');
      w.scale.set(kini.s * kini.l * (cermin ? -1 : 1), kini.s, kini.s);
      tmp.set(0, Y_BAHU * kini.s, 0).applyEuler(w.rotation); w.position.set(kini.x - tmp.x, H - kini.y - tmp.y, 0);
      w.updateMatrixWorld(true);
    }
    D.ORGANS.forEach(function (o) {
      var g = G.organ[o.id], mau = o.id === 'mulut' || o.id === 'anus' ? 0 : main && main.soal ? (main.dapat.indexOf(o.id) >= 0 ? 1 : 0) : 1;
      g.op += (mau - g.op) * (1 - Math.exp(-7 * dt)); g.group.visible = g.op > 0.02;
      g.mats.forEach(function (m) { m.opacity = g.op * 0.95; if (!m.transparent) { m.transparent = true; m.needsUpdate = true; } m.depthWrite = g.op > 0.6; m.emissive.set(o.col).convertSRGBToLinear(); m.emissiveIntensity = main && main.baru === o.id ? 0.35 : 0.1; });
    });
    if (jendela) { jendela.material.opacity = main && main.soal && !main.dapat.length ? 0.3 : 0.68; }
    G.boneMat.opacity = 0.2; G.bones.visible = true;
    LABEL.concat('mulut').forEach(function (id) {
      var L = label[id], tampil = kini && (main && main.soal ? main.dapat.indexOf(id) >= 0 : id !== 'mulut');
      if (!tampil) { L.hidden = true; return; }
      var x, y;
      if (id === 'mulut') { if (kini.mx == null) { L.hidden = true; return; } x = kini.mx; y = kini.my; }
      else { var a = NAMA[id]; tmp.set(a[0], a[1], a[2]).applyMatrix4(w.matrixWorld); x = tmp.x; y = H - tmp.y; }
      L.hidden = x < 0 || x > W || y < 0 || y > H; L.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
    });
    if (video) { petunjuk(); if (main && main.soal) { cekTunjuk(dt); } else { jari.hidden = true; } }
    G.renderer.render(G.scene, kam);
  };
  function petunjuk() {
    if (!app.classList.contains('cm-nyala')) { return; }
    kabar(!kini ? 'Berdiri di depan kamera, ya. Aku belum melihatmu.' : !kini.bawah ? 'Mundur sedikit sampai pinggangmu kelihatan.' : '');
  }

  /* ---------- tantangan menunjuk organ ---------- */
  function cekTunjuk(dt) {
    if (!kini || !titik || main.jeda) { jari.hidden = true; return; }
    var id = main.soal, terdekat = null, pilih = null;
    [19, 20].forEach(function (n) {
      if (!jelas(titik[n])) { return; }
      var p = layar(titik[n]), b = keBadan(p);
      Object.keys(LETAK).forEach(function (o) {
        var t = LETAK[o], mx = t.x, my = t.y; if (o === 'mulut' && kini.mx != null) { var q = keBadan({ x: kini.mx, y: kini.my }); mx = q.x; my = q.y; }
        var j = Math.hypot(b.x - mx, b.y - my) / t.r;
        if (j < 1 && (!terdekat || o === id && terdekat.o !== id || j < terdekat.j && terdekat.o !== id)) { terdekat = { o: o, j: j, p: p }; }
      });
      if (!pilih || p.y < pilih.y) { pilih = p; }
    });
    if (!pilih) { jari.hidden = true; main.tahan = Math.max(0, main.tahan - dt * 2); return; }
    var P = terdekat ? terdekat.p : pilih, benar = terdekat && terdekat.o === id;
    if (benar) { main.tahan += dt; main.lain = 0; } else { main.tahan = Math.max(0, main.tahan - dt * 2); main.lain = terdekat ? main.lain + dt : 0; }
    jari.hidden = false; jari.style.transform = 'translate(' + P.x.toFixed(1) + 'px,' + P.y.toFixed(1) + 'px)'; jari.style.setProperty('--p', Math.min(1, main.tahan / TAHAN).toFixed(3));
    if (main.tahan >= TAHAN) { dapat(); }
    else if (main.lain > SALAH) { main.lain = -1.5; main.meleset = true; G.sfx('no'); main.ket.textContent = 'Itu letak ' + (terdekat.o === 'ususHalus' ? 'usus halus' : D.BY[terdekat.o].n.toLowerCase()) + '. ' + ARAH[id]; main.ket.className = 'cm-ket salah'; }
  }
  function dapat() {
    var id = main.soal; main.jeda = true; main.dapat.push(id); main.baru = id; if (!main.meleset) { main.langsung++; }
    G.sfx('ok'); main.ket.textContent = LETAK[id].benar; main.ket.className = 'cm-ket benar'; G.ucap(LETAK[id].benar);
    var ini = main; setTimeout(function () { if (main !== ini || !C.aktif) { return; } main.baru = null; main.no++; if (main.no < main.urut.length) { soal(); } else { selesai(); } }, 3200);
  }
  function soal() {
    var id = main.urut[main.no]; main.soal = id; main.tahan = 0; main.lain = 0; main.meleset = false; main.jeda = false;
    main.ket = el('p', { 'class': 'cm-ket', role: 'status', text: 'Tunjuk dengan jarimu, lalu tahan sebentar.' });
    pasang('atas tanya', [el('div', { 'class': 'cm-soal' }, [el('span', { 'class': 'cm-no', text: (main.no + 1) + ' dari ' + main.urut.length }), el('h2', { text: LETAK[id].tanya }), main.ket]), el('div', { 'class': 'cm-bar' }, [tombol('Lewati', function () { main.meleset = true; main.jeda = true; main.dapat.push(id); main.baru = id; main.ket.textContent = ARAH[id]; var ini = main; setTimeout(function () { if (main === ini && C.aktif) { main.baru = null; main.no++; if (main.no < main.urut.length) { soal(); } else { selesai(); } } }, 2600); }), tombol('Berhenti', bebas)])]);
    G.ucap(LETAK[id].tanya);
  }
  function mulai() {
    var u = Object.keys(LETAK); for (var i = u.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = u[i]; u[i] = u[j]; u[j] = t; }
    main = { urut: u, no: 0, dapat: [], langsung: 0, tahan: 0, lain: 0 }; G.sfx('pick'); soal();
  }
  function selesai() {
    var n = main.langsung, m = main.urut.length; main = null; G.sfx('ok');
    pasang('bawah', [el('div', { 'class': 'cm-kartu cm-hasil' }, [el('h2', { text: n === m ? 'Hebat, semua tepat!' : 'Selesai!' }), el('p', { 'class': 'cm-lead', text: 'Kamu menunjuk ' + n + ' dari ' + m + ' organ dengan tepat pada percobaan pertama.' }), el('div', { 'class': 'acts' }, [tombol('Main lagi', mulai, true), tombol('Lihat organku', bebas), tombol('Kembali', C.tutup)])])]);
  }
  function bebas() {
    main = null; G.henti(); var ganti = tombol('Ganti kamera', function () { hadap = hadap === 'user' ? 'environment' : 'user'; app.classList.remove('cm-nyala'); nyala(); }); ganti.hidden = true;
    pasang('atas', [el('div', { 'class': 'cm-bar' }, [tombol('Mulai tantangan', mulai, true), ganti, tombol('Kembali', C.tutup)])]);
    if (navigator.mediaDevices.enumerateDevices) { navigator.mediaDevices.enumerateDevices().then(function (d) { ganti.hidden = d.filter(function (x) { return x.kind === 'videoinput'; }).length < 2; }); }
  }

  /* ---------- masuk dan keluar ---------- */
  C.buka = function () {
    if (C.aktif) { return; }
    C.aktif = true; main = null; G.henti();
    var w = G.world; simpan = { pr: G.renderer.getPixelRatio(), kam: G.camera.position.clone(), kq: G.camera.quaternion.clone(), hias: G.hias.map(function (o) { return o.visible; }), shell: G.shell.visible, intro: G.introGroup.visible, w: w.visible };
    G.hias.concat(G.bones.children.slice(-3)).forEach(function (o) { o.visible = false; }); G.shell.visible = false; /* tiga terakhir: tulang panggul */ G.introGroup.visible = false; w.visible = false;
    G.camera.position.set(0, 0, 10); G.camera.quaternion.set(0, 0, 0, 1); G.renderer.setPixelRatio(Math.min(simpan.pr, 1.5)); G.resize();
    if (!jendela) {
      var c = document.createElement('canvas'); c.width = 64; c.height = 128; var g = c.getContext('2d'); g.scale(1, 2); var r = g.createRadialGradient(32, 32, 8, 32, 32, 32); r.addColorStop(0, 'rgba(10,20,44,1)'); r.addColorStop(0.62, 'rgba(10,20,44,.8)'); r.addColorStop(1, 'rgba(10,20,44,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
      var tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding;
      jendela = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 9.4), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); jendela.position.set(0, 1.6, -1.6); jendela.renderOrder = -5; w.add(jendela);
    }
    jendela.visible = true; app.classList.add('cermin'); lapis.hidden = false; awal();
  };
  C.tutup = function () {
    if (!C.aktif) { return; }
    lepas(); main = null; G.henti(); C.aktif = false; kabar(''); jari.hidden = true; lapis.hidden = true; app.classList.remove('cermin', 'cm-nyala');
    var w = G.world; w.position.set(0, 0, 0); w.rotation.set(0, 0, 0, 'XYZ'); w.scale.set(1, 1, 1); jendela.visible = false;
    G.hias.forEach(function (o, i) { o.visible = simpan.hias[i]; }); G.bones.children.slice(-3).forEach(function (o) { o.visible = true; }); G.shell.visible = simpan.shell; G.introGroup.visible = simpan.intro; w.visible = simpan.w;
    G.camera.position.copy(simpan.kam); G.camera.quaternion.copy(simpan.kq); G.renderer.setPixelRatio(simpan.pr); G.resize();
    if (location.hash === '#cermin') { history.replaceState(null, '', location.pathname + location.search); }
    G.pulang(); var b = document.getElementById('cerminBtn'); if (b) { b.focus({ preventScroll: true }); }
  };
  document.addEventListener('keydown', function (e) { if (C.aktif && e.key === 'Escape') { C.tutup(); } });
})();
