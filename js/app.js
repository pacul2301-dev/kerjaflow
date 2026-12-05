/* app.js — shell aplikasi: login, boot satu panggilan, router hash, navigasi, tema, PWA, polling adaptif. */
(function () {
  const { ic, esc, $, toast } = UI;
  const KF = window.KF = { user: null, menu: [], setelan: {}, lencana: {}, presensi: null, PAGES: {}, aktif: '', cleanup: null };
  KF.PAGES = {};
  const root = () => $('#root');
  let setelanPublik = {};

  KF.isRole = (...r) => !!KF.user && KF.user.roles.some(x => r.indexOf(x) > -1);
  KF.nav = (h) => { location.hash = '#/' + h; };

  // ---------- login ----------
  function layarLogin(pesan) {
    const p = setelanPublik, cid = p.google_client_id;
    root().innerHTML = '<div class="login"><div class="card"><div class="brand" style="justify-content:center;padding-bottom:6px"><div class="logo">K</div>' + esc(p.app_nama || 'KerjaFlow') + '</div><p class="tc muted" style="margin-bottom:18px">' + esc(p.app_tagline || 'Kerja Lebih Ringan, Tim Lebih Tertata') + '</p>' +
      (pesan ? '<div class="badge b-bad" style="display:block;border-radius:10px;padding:8px 12px;margin-bottom:12px;white-space:normal">' + esc(pesan) + '</div>' : '') +
      (cid ? '<div id="gbtn" style="display:flex;justify-content:center;min-height:44px"></div>' : '<p class="tc muted sm">Login Google belum dikonfigurasi. Gunakan akses darurat di bawah.</p>') +
      '<div class="tc sm muted" style="margin:16px 0 4px">' + (p.darurat_aktif !== false ? '<a href="#" id="tgD">Akses darurat (Admin/IT)</a>' : '') + '</div>' +
      '<form id="fD" style="display:none;margin-top:10px"><div class="fld"><label>Nama pengguna</label><input name="u" autocomplete="username" required></div><div class="fld"><label>Kata sandi</label><input name="p" type="password" autocomplete="current-password" required></div><button class="btn utama blok">Masuk</button></form>' +
      '<p class="tc sm muted" style="margin-top:14px">' + esc(p.perusahaan_nama || '') + ' · v' + esc(p.versi || '') + '</p></div></div>';
    const tg = $('#tgD'); if (tg) tg.onclick = e => { e.preventDefault(); $('#fD').style.display = 'block'; location.hash = '#darurat'; $('#fD input').focus(); };
    if (location.hash === '#darurat') { $('#fD').style.display = 'block'; }
    $('#fD').onsubmit = async e => { e.preventDefault(); const f = e.target, b = $('button', f); await UI.tombol(b, async () => { try { const d = await api('auth.darurat', { user: f.u.value, pass: f.p.value }); api.setSesi(d.token, d.user.id); location.hash = '#/beranda'; await masuk(); } catch (er) { toast(er.message, 'bad'); } }); };
    if (cid) pasangGoogle(cid);
  }
  function pasangGoogle(cid) {
    const init = () => { if (!window.google || !google.accounts) return setTimeout(init, 300); google.accounts.id.initialize({ client_id: cid, callback: async r => { try { const d = await api('auth.google', { credential: r.credential }); api.setSesi(d.token, d.user.id); location.hash = '#/beranda'; await masuk(); } catch (er) { toast(er.message, 'bad'); } }, auto_select: false }); google.accounts.id.renderButton($('#gbtn'), { theme: 'outline', size: 'large', text: 'signin_with', width: 320, locale: 'id' }); };
    if (!document.getElementById('gis')) { const s = document.createElement('script'); s.id = 'gis'; s.src = 'https://accounts.google.com/gsi/client'; s.async = true; document.head.appendChild(s); }
    init();
  }

  // ---------- shell ----------
  function gambarShell() {
    const m = KF.menu, u = KF.user;
    const utama = m.slice(0, 4), lain = m.slice(4);
    const nav = x => '<a class="nav-i" data-id="' + x.id + '" href="#/' + x.id + '">' + ic(x.ikon) + '<span>' + esc(x.label) + '</span>' + (x.id === 'persetujuan' ? '<span class="lencana" id="lc-persetujuan" hidden></span>' : '') + '</a>';
    root().innerHTML = '<div id="app"><aside class="side"><div class="brand">' + (KF.setelan.logo ? '<img src="" id="logoS" alt="">' : '<div class="logo">' + esc((KF.setelan.app_nama || 'K')[0]) + '</div>') + '<span>' + esc(KF.setelan.app_nama || 'KerjaFlow') + '</span></div>' + m.map(nav).join('') +
      '<div class="sp"></div><div class="nav-i" style="cursor:default"><div class="avatar">' + esc(UI.inisial(u.nama)) + '</div><div style="min-width:0"><div class="b" style="overflow:hidden;text-overflow:ellipsis">' + esc(u.nama) + '</div><div class="sm muted">' + esc(u.roles.join(', ')) + '</div></div></div><button class="nav-i" id="btTema">' + ic('moon') + '<span>Tema</span></button><button class="nav-i" id="btKeluar">' + ic('log-out') + '<span>Keluar</span></button></aside>' +
      '<div class="main"><div class="offline" id="off">Anda sedang offline — data terakhir ditampilkan, aksi simpan butuh internet.</div><header class="top"><button class="icon-btn only-m" id="btMenu" aria-label="Menu lainnya">' + ic('menu') + '</button><h1 id="jdl"></h1><button class="icon-btn" id="btTema2" aria-label="Ganti tema">' + ic('moon') + '</button><div class="avatar" title="' + esc(u.nama) + '">' + esc(UI.inisial(u.nama)) + '</div></header><main id="view" tabindex="-1"></main></div>' +
      '<nav class="bnav" aria-label="Navigasi utama">' + utama.map(x => '<button data-id="' + x.id + '">' + ic(x.ikon) + '<span>' + esc(x.label.replace('Jadwal Shift', 'Jadwal')) + '</span>' + (x.id === 'persetujuan' ? '<span class="lencana" id="lc-persetujuan-b" hidden></span>' : '') + '</button>').join('') + (lain.length ? '<button data-id="__lain">' + ic('more') + '<span>Lainnya</span></button>' : '') + '</nav></div>';
    $('#btKeluar').onclick = keluar; $('#btTema').onclick = $('#btTema2').onclick = ganti;
    $('#btMenu').onclick = () => lainnya();
    UI.$$('.bnav button').forEach(b => b.onclick = () => { if (b.dataset.id === '__lain') lainnya(); else KF.nav(b.dataset.id); });
    UI.$$('[data-id]').forEach(a => { const pre = () => prefetch(a.dataset.id); a.addEventListener('pointerenter', pre, { passive: true }); a.addEventListener('touchstart', pre, { passive: true }); });
    if (KF.setelan.logo) api('aset.logo', {}).then(d => { const i = $('#logoS'); if (i && d && d.isi) i.src = 'data:' + d.mime + ';base64,' + d.isi; }).catch(() => { });
    isiLencana();
  }
  function lainnya() {
    const lain = KF.menu.slice(4);
    const bd = document.createElement('div'); bd.className = 'list';
    KF.menu.forEach(x => { const b = document.createElement('button'); b.className = 'item'; b.innerHTML = '<div class="ico">' + ic(x.ikon) + '</div><div class="t">' + esc(x.label) + '</div><div class="sp"></div>' + ic('chevron'); b.onclick = () => { mm.tutup(); KF.nav(x.id); }; bd.appendChild(b); });
    const o = document.createElement('button'); o.className = 'item'; o.innerHTML = '<div class="ico">' + ic('log-out') + '</div><div class="t">Keluar</div>'; o.onclick = () => { mm.tutup(); keluar(); }; bd.appendChild(o);
    const mm = UI.modal({ judul: 'Menu', isi: bd, tanpaFokus: true });
  }
  function isiLencana() {
    const n = (KF.lencana && KF.lencana.persetujuan) || 0;
    ['lc-persetujuan', 'lc-persetujuan-b'].forEach(i => { const e = document.getElementById(i); if (e) { e.hidden = !n; e.textContent = n > 99 ? '99+' : n; } });
  }
  KF.setLencana = n => { KF.lencana.persetujuan = n; isiLencana(); };
  function ganti() { const k = document.documentElement.dataset.tema === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.tema = k; try { localStorage.setItem('kf_tema', k); } catch (e) { } }
  async function keluar() { try { await api('auth.keluar', {}); } catch (e) { } api.keluarLokal(); KF.user = null; location.hash = '#/'; layarLogin(); }

  // ---------- router ----------
  const PREFETCH = {
    beranda: () => api('dashboard.get', {}), presensi: () => api('presensi.hariIni', {}), pengajuan: () => { api('pengajuan.list', {}); api('pengajuan.aturan', {}); }, persetujuan: () => api('approval.inbox', {}),
    jadwal: () => { api('shift.list', {}); }, karyawan: () => api('karyawan.list', {}), surat: () => api('surat.template', {}), pengumuman: () => api('pengumuman.aktif', {})
  };
  function prefetch(id) { const f = PREFETCH[id]; if (f && KF.menu.some(m => m.id === id)) try { f(); } catch (e) { } }
  KF.prefetch = prefetch;
  function rute() {
    if (!KF.user) return;
    const h = location.hash.replace(/^#\/?/, '') || 'beranda', [id, ...sisa] = h.split('/');
    const ada = KF.menu.find(m => m.id === id) || (id === 'profil' ? { id: 'profil', label: 'Profil Saya' } : null);
    const tujuan = ada ? id : 'beranda';
    if (!ada) { history.replaceState(null, '', '#/beranda'); }
    if (KF.cleanup) { try { KF.cleanup(); } catch (e) { } KF.cleanup = null; }
    KF.aktif = tujuan;
    UI.$$('.nav-i[data-id]').forEach(a => a.classList.toggle('on', a.dataset.id === tujuan));
    UI.$$('.bnav button').forEach(b => b.classList.toggle('on', b.dataset.id === tujuan || (b.dataset.id === '__lain' && !KF.menu.slice(0, 4).some(m => m.id === tujuan))));
    const m = KF.menu.find(x => x.id === tujuan); $('#jdl').textContent = m ? m.label : 'Profil Saya'; document.title = (m ? m.label : 'Profil') + ' — ' + (KF.setelan.app_nama || 'KerjaFlow');
    const v = $('#view'); v.innerHTML = ''; v.scrollTop = 0; window.scrollTo(0, 0);
    const P = KF.PAGES[tujuan]; if (!P) { v.innerHTML = UI.kosong('alert', 'Halaman belum tersedia'); return; }
    try { const c = P(v, sisa.join('/')); Promise.resolve(c).then(f => { if (typeof f === 'function' && KF.aktif === tujuan) KF.cleanup = f; }).catch(e => galatHalaman(v, e)); } catch (e) { galatHalaman(v, e); }
  }
  function galatHalaman(v, e) { console.error(e); v.innerHTML = UI.kosong('alert', 'Gagal memuat halaman', e.message || '', '<button class="btn utama" onclick="location.reload()">Muat ulang</button>'); }
  KF.muat = (v, fn) => fn().catch(e => { v.innerHTML = UI.kosong('alert', 'Gagal memuat data', e.message, '<button class="btn utama" id="ulang">Coba lagi</button>'); const b = $('#ulang', v); if (b) b.onclick = rute; });

  // ---------- boot ----------
  async function masuk() {
    const d = await api('boot', {}, { segar: true });
    KF.user = d.user; KF.menu = d.menu; KF.setelan = d.setelan || {}; KF.lencana = d.lencana || {}; KF.presensi = d.presensi; KF.server = d.server;
    if (KF.setelan.warna_utama) document.documentElement.style.setProperty('--primary', KF.setelan.warna_utama);
    gambarShell(); rute(); pasangPolling(); pasangInstall();
  }
  let pollT = 0, aktifAt = Date.now();
  function pasangPolling() {
    ['pointerdown', 'keydown', 'scroll'].forEach(e => window.addEventListener(e, () => { aktifAt = Date.now(); }, { passive: true }));
    const tik = async () => {
      clearTimeout(pollT);
      const diam = Date.now() - aktifAt > 120000, tampak = document.visibilityState === 'visible';
      if (tampak && KF.user && KF.isRole('Atasan', 'HRD', 'Finance', 'Direktur', 'Admin') && navigator.onLine) { try { const d = await api('approval.inbox', { status: 'menunggu', per: 1 }, { ttl: 0, segar: true }); KF.setLencana(d.hitung ? d.hitung.menunggu : d.total || 0); } catch (e) { } }
      pollT = setTimeout(tik, !tampak ? 120000 : diam ? 90000 : 30000);
    };
    pollT = setTimeout(tik, 15000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') tik(); });
  }
  let evInstall = null;
  function pasangInstall() {
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); evInstall = e; try { if (localStorage.getItem('kf_inst_no')) return; } catch (x) { } const d = document.createElement('div'); d.className = 'install'; d.innerHTML = '<div style="flex:1"><b>Pasang aplikasi di HP</b><div class="sm" style="opacity:.8">Buka cepat dari layar utama, tanpa browser.</div></div><button class="btn kecil utama" id="inY">Pasang</button><button class="btn kecil hantu" id="inN" style="color:inherit">Nanti</button>'; document.body.appendChild(d); $('#inY').onclick = async () => { evInstall.prompt(); await evInstall.userChoice; d.remove(); }; $('#inN').onclick = () => { try { localStorage.setItem('kf_inst_no', '1'); } catch (x) { } d.remove(); }; });
    const ios = /iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone;
    if (ios) { try { if (!localStorage.getItem('kf_ios_no')) { const d = document.createElement('div'); d.className = 'install'; d.innerHTML = '<div style="flex:1"><b>Pasang di iPhone</b><div class="sm" style="opacity:.8">Ketuk Bagikan lalu "Tambah ke Layar Utama".</div></div><button class="btn kecil hantu" id="iN" style="color:inherit">Tutup</button>'; document.body.appendChild(d); $('#iN').onclick = () => { localStorage.setItem('kf_ios_no', '1'); d.remove(); }; } } catch (x) { } }
  }

  KF.mulai = async function () {
    window.addEventListener('hashchange', rute);
    window.addEventListener('kf:auth', () => { KF.user = null; layarLogin('Sesi berakhir. Silakan masuk kembali.'); });
    const off = () => { const e = $('#off'); if (e) e.classList.toggle('on', !navigator.onLine); }; window.addEventListener('online', off); window.addEventListener('offline', off);
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => { });
    try { setelanPublik = await api('publik', {}); } catch (e) { setelanPublik = {}; if (e.kode === 'CONFIG') { root().innerHTML = '<div class="login"><div class="card"><h2>Konfigurasi belum lengkap</h2><p class="muted" style="margin-top:8px">' + esc(e.message) + '</p></div></div>'; return; } }
    if (setelanPublik.warna_utama) document.documentElement.style.setProperty('--primary', setelanPublik.warna_utama);
    if (api.muatSesi()) { try { await masuk(); return; } catch (e) { api.keluarLokal(); layarLogin(e.kode === 'AUTH' ? '' : e.message); return; } }
    layarLogin();
  };
  KF.registrasi = (id, fn) => { KF.PAGES[id] = fn; };
})();
