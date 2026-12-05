/* sw.js — cache-first untuk berkas statis, stale-while-revalidate untuk font; permintaan ke GAS TIDAK pernah di-cache. */
const VERSI = 'kf-v1.0.0';
const STATIS = ['./', './index.html', './css/style.css', './manifest.json', './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './js/config.js', './js/api.js', './js/ui.js', './js/app.js', './js/pages/beranda.js', './js/pages/presensi.js', './js/pages/pengajuan.js', './js/pages/persetujuan.js', './js/pages/jadwal.js', './js/pages/surat.js', './js/pages/karyawan.js', './js/pages/laporan.js', './js/pages/pengumuman.js', './js/pages/pengaturan.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSI).then(c => c.addAll(STATIS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.hostname.endsWith('script.google.com') || u.hostname.endsWith('googleusercontent.com') || u.hostname.endsWith('accounts.google.com')) return;
  if (u.origin === location.origin) {
    // jaringan dulu untuk config.js agar perubahan GAS_URL langsung berlaku; lainnya cache dulu + perbarui di latar
    if (u.pathname.endsWith('/js/config.js')) { e.respondWith(fetch(r).catch(() => caches.match(r))); return; }
    e.respondWith(caches.match(r, { ignoreSearch: true }).then(c => { const f = fetch(r).then(n => { if (n.ok) caches.open(VERSI).then(x => x.put(r, n.clone())); return n; }).catch(() => c); return c || f; }));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(VERSI).then(c => c.match(r).then(h => { const f = fetch(r).then(n => { c.put(r, n.clone()); return n; }).catch(() => h); return h || f; })));
});
