(function () {
  const { ic, esc, tgl, badge, toast, kosong } = UI;
  const WARNA_STATUS = { 'Tepat Waktu': 'ok', 'Terlambat': 'warn' };
  function jarak(a, b, c, d) { const R = 6371000, r = x => x * Math.PI / 180, dl = r(c - a), dg = r(d - b), h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
  KF.registrasi('presensi', function (v) {
    let stream = null, pos = null, foto = null, watch = 0, hi = null, gpsGalat = '';
    const henti = () => { if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } if (watch) { navigator.geolocation.clearWatch(watch); watch = 0; } };
    const mulaiGPS = () => {
      if (!navigator.geolocation) { gpsGalat = 'Perangkat tidak mendukung GPS.'; return; }
      watch = navigator.geolocation.watchPosition(p => { pos = p.coords; gpsGalat = ''; ubahLokasi(); }, e => { gpsGalat = e.code === 1 ? 'Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan browser.' : 'Lokasi belum terbaca. Pastikan GPS aktif.'; ubahLokasi(); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
    };
    const ubahLokasi = () => {
      const e = document.getElementById('lokInfo'); if (!e || !hi) return;
      if (!pos) { e.innerHTML = '<span class="badge b-warn">' + (gpsGalat || 'Mencari lokasi…') + '</span>'; return; }
      let t = '<span class="badge b-info">Akurasi ±' + Math.round(pos.accuracy) + ' m</span> ';
      if (hi.lokasi_mode === 'terikat' && hi.lokasi.length && !hi.dinas) {
        const ds = hi.lokasi.map(l => ({ l, j: jarak(pos.latitude, pos.longitude, l.lat, l.lng) })).sort((a, b) => a.j - b.j)[0], dalam = ds.j <= ds.l.radius;
        t += '<span class="badge b-' + (dalam ? 'ok' : 'pink') + '">' + (dalam ? 'Dalam radius' : 'Di luar radius') + ' · ' + esc(ds.l.nama) + ' ' + Math.round(ds.j) + ' m</span>';
      } else t += '<span class="badge b-ok">' + (hi.dinas ? 'Dinas: lokasi bebas' : 'Lokasi bebas') + '</span>';
      e.innerHTML = t;
    };
    async function buka(jenis) {
      foto = null; const perlu = hi.sel_mode !== 'nonaktif';
      const body = document.createElement('div');
      body.innerHTML = (perlu ? '<div class="cam" id="cam"><video id="vid" playsinline muted autoplay></video></div><p class="sm muted tc" style="margin-top:6px">' + (hi.sel_mode === 'wajib' ? 'Foto selfie wajib.' : 'Foto selfie opsional.') + '</p>' : '') + '<div id="lokInfo" class="tc" style="margin:10px 0"></div>';
      const m = UI.modal({
        judul: 'Presensi ' + jenis, isi: body, tanpaFokus: true, aksi: [{ label: 'Batal', fn: () => { henti2(); } }, ...(perlu ? [{ label: 'Ambil foto', kelas: 'utama', tetap: true, fn: async (el) => { const vd = el.querySelector('#vid'); if (!vd || !vd.videoWidth) { toast('Kamera belum siap.', 'bad'); return false; } foto = await UI.kompresFoto(vd, 640); el.querySelector('#cam').innerHTML = '<img src="' + foto + '" alt="Foto selfie">'; const bs = el.querySelectorAll('.modal-f .btn'); bs[1].textContent = 'Foto ulang'; bs[1].onclick = () => { foto = null; el.querySelector('#cam').innerHTML = '<video id="vid" playsinline muted autoplay></video>'; nyalaKamera(el); bs[1].textContent = 'Ambil foto'; }; return false; } }] : []),
          { label: 'Kirim presensi', kelas: 'hijau', tetap: true, fn: async (el, tutup) => { if (perlu && hi.sel_mode === 'wajib' && !foto) { toast('Ambil foto selfie dulu.', 'bad'); return false; } if (!pos) { toast(gpsGalat || 'Lokasi belum terbaca, tunggu sebentar.', 'bad'); return false; } const d = await api('presensi.kirim', { jenis: jenis.toLowerCase(), lat: pos.latitude, lng: pos.longitude, akurasi: pos.accuracy, foto: foto || '' }); henti2(); tutup(); hi = d.hariIni; KF.presensi = hi; toast(d.luar ? 'Presensi tersimpan — di luar radius, menunggu tinjauan atasan.' : 'Presensi ' + jenis.toLowerCase() + ' ' + d.jam + ' · ' + d.status, d.luar ? 'info' : 'ok'); gambar(); riwayat(); return false; } }]
      });
      const henti2 = () => { henti(); watch = 0; };
      m.el.querySelector('.modal-f .btn').onclick = () => { henti(); m.tutup(); };
      const tt = m.tutup; m.el.addEventListener('click', e => { if (e.target === m.el) henti(); });
      if (perlu) nyalaKamera(m.el); mulaiGPS(); ubahLokasi();
    }
    async function nyalaKamera(el) { try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1280 } }, audio: false }); const vd = el.querySelector('#vid'); if (vd) { vd.srcObject = stream; await vd.play().catch(() => { }); } } catch (e) { const c = el.querySelector('#cam'); if (c) c.innerHTML = '<div class="empty" style="color:#fff">' + ic('camera', 'big') + '<span>Kamera tidak dapat dibuka. Izinkan akses kamera lalu coba lagi.</span></div>'; } }
    function gambar() {
      const w = document.getElementById('kartuP'); if (!w) return; const r = hi.rekam;
      let h = '<div class="hero"><div class="muted sm">' + esc(UI.hari(hi.tanggal) + ', ' + tgl(hi.tanggal)) + '</div><div class="jam">' + esc(hi.jam) + '</div><div style="margin-top:6px">Shift <b>' + esc(hi.shift ? hi.shift.nama : '-') + '</b> · ' + esc(hi.shift ? hi.shift.jam_masuk + '–' + hi.shift.jam_pulang : '') + '</div></div>';
      h += '<div class="card" style="margin-top:12px">';
      if (r) h += '<div class="row"><div><div class="sm muted">Masuk</div><div class="b" style="font-size:20px">' + esc(r.jam_masuk) + '</div></div><div><div class="sm muted">Pulang</div><div class="b" style="font-size:20px">' + esc(r.jam_pulang || '—') + '</div></div><div class="sp"></div>' + badge(r.status) + '</div>' + (r.menit_terlambat ? '<p class="sm muted" style="margin-top:6px">Terlambat ' + r.menit_terlambat + ' menit</p>' : '');
      else h += '<p class="muted">Belum ada presensi hari ini.</p>';
      h += '<div style="margin-top:14px">';
      if (hi.bisa === 'masuk' || hi.bisa === 'pulang') h += '<button class="btn utama blok" id="bP" style="min-height:52px;font-size:16px">' + ic('fingerprint') + ' Presensi ' + hi.bisa + '</button>';
      else h += '<div class="badge b-' + (hi.libur || hi.dinas ? 'info' : 'ok') + '" style="display:block;text-align:center;padding:10px;white-space:normal">' + esc(hi.blok || (r && r.jam_pulang ? 'Presensi hari ini selesai. Terima kasih!' : 'Presensi tidak tersedia')) + '</div>';
      h += '</div>' + (hi.lokasi_mode === 'terikat' && hi.lokasi.length ? '<p class="sm muted" style="margin-top:10px">' + ic('map-pin') + ' Lokasi diizinkan: ' + hi.lokasi.map(l => esc(l.nama) + ' (' + l.radius + ' m)').join(', ') + '</p>' : '') + '</div>';
      w.innerHTML = h; const b = document.getElementById('bP'); if (b) b.onclick = () => buka(hi.bisa === 'masuk' ? 'Masuk' : 'Pulang');
    }
    function riwayat() {
      api.swr('presensi.riwayat', {}, d => {
        const w = document.getElementById('riwP'); if (!w) return;
        w.innerHTML = d.items.length ? '<div class="list">' + d.items.map(x => { const s = d.shifts[x.id_shift] || {}; return '<div class="item" style="cursor:default"><div class="ico" style="background:' + esc(s.warna || '#2563EB') + '22;color:' + esc(s.warna || '#2563EB') + '">' + ic('clock') + '</div><div><div class="t">' + esc(UI.hari(x.tanggal) + ', ' + UI.tglPendek(x.tanggal)) + '</div><div class="s">' + esc(x.jam_masuk || '—') + ' – ' + esc(x.jam_pulang || '—') + (x.jarak !== '' && x.jarak !== '-' ? ' · ' + esc(x.jarak) + ' m' : '') + '</div></div><div class="sp"></div><div class="tc">' + badge(x.status) + (x.tinjauan === 'menunggu' ? '<div class="sm muted">menunggu tinjauan</div>' : x.tinjauan ? '<div class="sm muted">' + esc(x.tinjauan) + '</div>' : '') + '</div></div>'; }).join('') + '</div>' : kosong('clock', 'Belum ada riwayat', '14 hari terakhir kosong.');
      }).catch(() => { });
    }
    v.innerHTML = '<div id="kartuP">' + UI.skel(2, 120) + '</div><div class="sec-h"><h3>Riwayat 14 hari</h3></div><div id="riwP">' + UI.skel(3, 60) + '</div>';
    KF.muat(v, () => api('presensi.hariIni', {}, { segar: true }).then(d => { hi = d; gambar(); riwayat(); }));
    return henti;
  });
})();
