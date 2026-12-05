/* api.js — klien REST GAS: POST text/plain (bebas preflight), cache SWR, dedup in-flight, batcher baca, polling adaptif. */
(function () {
  const BACA = /^(boot|publik|dashboard\.get|laporan\.get|log\.list|notif\.status|rahasia\.status|blast\.list)$|\.(list|get|hariIni|riwayat|aturan|inbox|rentang|tim|opsi|template|aktif|kelola|lokasi|status|pratinjau|simulasi)$/;
  const TTL = { 'boot': 300, 'karyawan.opsi': 600, 'shift.list': 300, 'pengajuan.aturan': 300, 'surat.template': 600, 'pengaturan.get': 120 };
  const S = { token: '', uid: '', cache: new Map(), inflight: new Map(), epoch: 0, antri: [], timer: 0, ms: 0 };
  const url = () => (window.KF_CONFIG || {}).GAS_URL || '';
  const ls = { g(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, s(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }, d(k) { try { localStorage.removeItem(k); } catch (e) { } } };

  function Galat(m, kode) { const e = new Error(m); e.kode = kode || 'ERR'; return e; }
  async function kirim(body) {
    if (!url()) throw Galat('Alamat server belum diisi. Isi GAS_URL pada js/config.js.', 'CONFIG');
    const t0 = performance.now();
    let r;
    try { r = await fetch(url(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body), redirect: 'follow' }); }
    catch (e) { throw Galat('Tidak dapat terhubung ke server. Periksa koneksi internet.', 'NET'); }
    let j; try { j = await r.json(); } catch (e) { throw Galat('Respons server tidak dapat dibaca.', 'NET'); }
    S.ms = Math.round(performance.now() - t0); j._rtt = S.ms;
    return j;
  }
  function tangani(j) {
    if (j && j.success) return j.data;
    const e = Galat((j && j.message) || 'Terjadi kesalahan.', (j && j.code) || 'ERR');
    if (e.kode === 'AUTH' && S.token) { api.keluarLokal(); window.dispatchEvent(new CustomEvent('kf:auth')); }
    throw e;
  }
  // batcher: panggilan baca pada tick yang sama digabung menjadi satu permintaan
  async function bilas() {
    const q = S.antri.splice(0, 12); S.timer = 0;
    if (S.antri.length) S.timer = setTimeout(bilas, 0);
    if (!q.length) return;
    if (q.length === 1) { try { q[0].res(tangani(await kirim({ action: q[0].action, token: S.token, data: q[0].data }))); } catch (e) { q[0].rej(e); } return; }
    try {
      const j = await kirim({ action: 'batch', token: S.token, calls: q.map(c => ({ action: c.action, data: c.data })) });
      if (!j.success) tangani(j);
      j.data.forEach((r, i) => { if (r.success) q[i].res(r.data); else { const e = Galat(r.message, r.code); if (e.kode === 'AUTH') { api.keluarLokal(); window.dispatchEvent(new CustomEvent('kf:auth')); } q[i].rej(e); } });
    } catch (e) { q.forEach(c => c.rej(e)); }
  }
  function lewatBatch(action, data) {
    return new Promise((res, rej) => { S.antri.push({ action, data, res, rej }); if (!S.timer) S.timer = setTimeout(bilas, 0); });
  }

  async function api(action, data, o) {
    o = o || {}; data = data || {};
    const baca = BACA.test(action);
    if (!baca) {
      S.epoch++; // tulis → bersihkan cache baca (kecuali boot) agar data berikutnya segar
      for (const k of Array.from(S.cache.keys())) if (!k.startsWith('boot|')) S.cache.delete(k);
      const d = tangani(await kirim({ action, token: S.token, data }));
      return d;
    }
    const k = action + '|' + JSON.stringify(data);
    const ttl = (o.ttl !== undefined ? o.ttl : (TTL[action] || 20)) * 1000;
    const c = S.cache.get(k);
    if (c && !o.segar && Date.now() - c.t < ttl) return c.d;
    if (S.inflight.has(k)) return S.inflight.get(k);
    const ep = S.epoch;
    const p = lewatBatch(action, data).then(d => { if (ep === S.epoch) S.cache.set(k, { d, t: Date.now() }); S.inflight.delete(k); return d; }, e => { S.inflight.delete(k); throw e; });
    S.inflight.set(k, p);
    return p;
  }
  /** SWR: panggil onData(cache) segera bila ada, lalu onData(segar). Mengembalikan promise data segar. */
  api.swr = function (action, data, onData) {
    const k = action + '|' + JSON.stringify(data || {});
    let lama = S.cache.get(k); let dari = 'cache';
    if (!lama) { const raw = ls.g('kf_swr_' + S.uid + '_' + k); if (raw) { try { lama = { d: JSON.parse(raw) }; dari = 'disk'; } catch (e) { } } }
    if (lama) onData(lama.d, true);
    return api(action, data, { segar: true }).then(d => { onData(d, false); ls.s('kf_swr_' + S.uid + '_' + k, JSON.stringify(d).slice(0, 200000)); return d; }).catch(e => { if (!lama) throw e; return lama.d; });
  };
  api.setSesi = function (token, uid) { S.token = token; S.uid = uid || ''; ls.s('kf_token', token); ls.s('kf_uid', uid || ''); };
  api.muatSesi = function () { S.token = ls.g('kf_token') || ''; S.uid = ls.g('kf_uid') || ''; return !!S.token; };
  api.keluarLokal = function () { S.token = ''; S.cache.clear(); ls.d('kf_token'); };
  api.bersih = function () { S.cache.clear(); };
  api.rtt = () => S.ms;
  api.ada = () => !!S.token;
  api.url = url;
  window.api = api;
})();
