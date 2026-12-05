/* ui.js — ikon SVG, pembantu DOM, toast, modal, grafik SVG buatan sendiri, ekspor, kompresi foto. */
(function () {
  const IC = {
    home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', fingerprint: 'M12 11v4m-4-2c0-2.2 1.8-4 4-4s4 1.8 4 4v3m-8 3c.7-1.6 1-3.3 1-5m7 5c.2-1 .3-2 .3-3M6 8a8 8 0 0112 0M5 20c1-2 1.5-4 1.5-6.5', 'file-plus': 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M12 11v6M9 14h6',
    'check-square': 'M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9', calendar: 'M4 7a2 2 0 012-2h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2zM8 3v4M16 3v4M4 11h16', 'file-text': 'M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8zM14 3v5h5M9 13h6M9 17h6',
    users: 'M16 20v-1a4 4 0 00-4-4H7a4 4 0 00-4 4v1M9.5 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM21 20v-1a4 4 0 00-3-3.9M16 4.1a3.5 3.5 0 010 6.8', 'bar-chart': 'M4 20V10M10 20V4M16 20v-8M22 20H2', megaphone: 'M3 11v2a1 1 0 001 1h2l5 4V6L6 10H4a1 1 0 00-1 1zM15 8a5 5 0 010 8M18 5a9 9 0 010 14',
    settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z',
    x: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l4.5 4.5L19 7', camera: 'M4 8a2 2 0 012-2h2l1.5-2h5L16 6h2a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2zM12 17a4 4 0 100-8 4 4 0 000 8z', 'map-pin': 'M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
    clock: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', chevron: 'M9 6l6 6-6 6', 'chev-left': 'M15 6l-6 6 6 6', search: 'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-4.3-4.3', download: 'M12 4v11m0 0l-4-4m4 4l4-4M5 20h14', upload: 'M12 20V9m0 0l-4 4m4-4l4 4M5 4h14',
    bell: 'M6 9a6 6 0 1112 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 004 0', 'log-out': 'M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 17l-5-5 5-5M5 12h11', moon: 'M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z', sun: 'M12 16a4 4 0 100-8 4 4 0 000 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    plane: 'M10.5 13.5L3 11l1.5-1.5 7.5 1 4-4a2 2 0 012.8 2.8l-4 4 1 7.5L18 22l-2.5-7.5-5 5-1.5-1.5 2.5-5z', refresh: 'M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    send: 'M21 3L10 14M21 3l-7 18-4-8-8-4z', filter: 'M3 5h18l-7 8v6l-4 2v-8z', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', key: 'M14 10a4 4 0 11-3.5 6L3 16v-3h3v-3h3l1.5-1.5A4 4 0 0114 10zM17 8h.01', menu: 'M4 6h16M4 12h16M4 18h16', alert: 'M12 4l10 17H2zM12 10v5M12 18h.01', info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 8h.01',
    plus: 'M12 5v14M5 12h14', copy: 'M9 9h10v10H9zM5 15V5h10', link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1', mail: 'M3 6h18v12H3zM3 7l9 6 9-6', phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z', more: 'M5 12h.01M12 12h.01M19 12h.01', wallet: 'M3 7a2 2 0 012-2h13v4M3 7v11a2 2 0 002 2h15V9H5a2 2 0 01-2-2zM16 14h.01', briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16', activity: 'M3 12h4l3-8 4 16 3-8h4', archive: 'M3 5h18v4H3zM5 9v10h14V9M10 13h4', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3'
  };
  const ic = (n, c) => '<svg class="ic ' + (c || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (IC[n] || IC.info) + '"/></svg>';
  const esc = s => String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'], HR = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const tgl = s => { if (!s || !/^\d{4}-\d\d-\d\d/.test(s)) return s || '-'; return +s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4); };
  const tglPendek = s => (s && /^\d{4}-\d\d-\d\d/.test(s)) ? +s.slice(8, 10) + ' ' + BLN[+s.slice(5, 7) - 1] : (s || '-');
  const hari = s => HR[new Date(s + 'T00:00:00Z').getUTCDay()];
  const rp = n => 'Rp' + Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const inisial = n => String(n || '?').split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
  const WARNA = { 'Tepat Waktu': 'ok', 'Terlambat': 'warn', 'Di Luar Radius': 'pink', 'Alpa': 'bad', 'Izin': 'info', 'Cuti': 'info', 'Dinas': 'night', 'Libur': 'mute', 'Sakit': 'info', 'Menunggu': 'warn', 'Disetujui': 'ok', 'Ditolak': 'bad', 'Revisi': 'pink', 'Draft': 'mute', 'Dibatalkan': 'mute', 'Terbit': 'ok', 'Batal': 'bad', 'Aktif': 'ok', 'Nonaktif': 'mute', 'Cuti Panjang': 'info', 'Belum Presensi': 'mute', 'Terkirim': 'ok', 'Gagal': 'bad', 'Antri': 'warn' };
  const badge = (t, w) => '<span class="badge b-' + (w || WARNA[t] || 'mute') + '">' + esc(t) + '</span>';

  function toast(msg, tipe) {
    let w = $('#toasts'); if (!w) { w = document.createElement('div'); w.id = 'toasts'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); }
    const t = document.createElement('div'); t.className = 'toast ' + (tipe || 'ok'); t.innerHTML = ic(tipe === 'bad' ? 'alert' : tipe === 'info' ? 'info' : 'check') + '<span>' + esc(msg) + '</span>';
    w.appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, tipe === 'bad' ? 5000 : 2800);
  }
  function modal(o) { // {judul, isi (html|node), aksi:[{label, kelas, fn}], lebar}
    const m = document.createElement('div'); m.className = 'modal-bg'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="modal" style="' + (o.lebar ? 'max-width:' + o.lebar : '') + '"><div class="modal-h"><h3>' + esc(o.judul || '') + '</h3><button class="icon-btn" data-x aria-label="Tutup">' + ic('x') + '</button></div><div class="modal-b"></div><div class="modal-f"></div></div>';
    const b = $('.modal-b', m); if (typeof o.isi === 'string') b.innerHTML = o.isi; else if (o.isi) b.appendChild(o.isi);
    const f = $('.modal-f', m);
    const tutup = () => { m.classList.add('out'); setTimeout(() => m.remove(), 150); document.removeEventListener('keydown', esk); };
    const esk = e => { if (e.key === 'Escape') tutup(); }; document.addEventListener('keydown', esk);
    (o.aksi || []).forEach(a => { const bt = document.createElement('button'); bt.className = 'btn ' + (a.kelas || ''); bt.textContent = a.label; bt.onclick = async () => { if (a.fn) { bt.disabled = true; try { const r = await a.fn(m, tutup); if (r !== false && !a.tetap) tutup(); } catch (e) { toast(e.message, 'bad'); } bt.disabled = false; } else tutup(); }; f.appendChild(bt); });
    if (!(o.aksi || []).length) f.remove();
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-x]')) tutup(); });
    document.body.appendChild(m); const fi = $('input,select,textarea', b); if (fi && !o.tanpaFokus) setTimeout(() => fi.focus(), 50);
    return { el: m, tutup };
  }
  const konfirmasi = (judul, pesan, label, bahaya) => new Promise(res => { modal({ judul, isi: '<p>' + esc(pesan) + '</p>', aksi: [{ label: 'Batal', fn: () => { res(false); } }, { label: label || 'Ya', kelas: bahaya ? 'bahaya' : 'utama', fn: () => { res(true); } }] }); });
  const kosong = (ikon, judul, sub, aksi) => '<div class="empty">' + ic(ikon || 'archive', 'big') + '<b>' + esc(judul) + '</b><span>' + esc(sub || '') + '</span>' + (aksi || '') + '</div>';
  const skel = (n, tinggi) => Array.from({ length: n || 3 }, () => '<div class="skel" style="height:' + (tinggi || 64) + 'px"></div>').join('');
  async function tombol(btn, fn) { const t = btn.innerHTML; btn.disabled = true; btn.classList.add('load'); try { return await fn(); } finally { btn.disabled = false; btn.classList.remove('load'); btn.innerHTML = t; } }
  const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms || 250); }; };

  // ---------- berkas & foto ----------
  const bacaB64 = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = () => rej(new Error('Berkas tidak dapat dibaca.')); r.readAsDataURL(f); });
  function kompresFoto(src, maks, mutu) { // src: HTMLVideoElement | HTMLImageElement | File → dataURL JPEG ±100KB
    return new Promise(async (res, rej) => {
      try {
        let el = src;
        if (src instanceof Blob) { el = new Image(); el.src = URL.createObjectURL(src); await el.decode(); }
        const w = el.videoWidth || el.naturalWidth, h = el.videoHeight || el.naturalHeight, k = Math.min(1, (maks || 640) / Math.max(w, h));
        const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
        c.getContext('2d').drawImage(el, 0, 0, c.width, c.height);
        let q = mutu || 0.72, u = c.toDataURL('image/jpeg', q);
        while (u.length > 150000 && q > 0.35) { q -= 0.1; u = c.toDataURL('image/jpeg', q); }
        res(u);
      } catch (e) { rej(e); }
    });
  }
  function unduhTeks(nama, isi, mime) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([isi], { type: mime || 'text/plain' })); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }
  function unduhB64(nama, b64, mime) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([u], { type: mime })); a.download = nama; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  const csvSel = v => { v = v === undefined || v === null ? '' : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const keCSV = (kolom, baris) => '﻿' + [kolom.map(csvSel).join(',')].concat(baris.map(r => r.map(csvSel).join(','))).join('\r\n');
  const keXLS = (judul, kolom, baris) => '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>' + esc(judul).slice(0, 30) + '</x:Name></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]--></head><body><table border="1"><tr>' + kolom.map(k => '<th style="background:#E5EEFF">' + esc(k) + '</th>').join('') + '</tr>' + baris.map(r => '<tr>' + r.map(v => '<td style="mso-number-format:\'@\'">' + esc(v) + '</td>').join('') + '</tr>').join('') + '</table></body></html>';
  function cetak(judul, html) { const w = window.open('', '_blank'); if (!w) { toast('Izinkan pop-up untuk mencetak.', 'bad'); return; } w.document.write('<!doctype html><meta charset="utf-8"><title>' + esc(judul) + '</title><style>body{font-family:Arial,sans-serif;font-size:11px;margin:18px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:4px 6px;text-align:left}th{background:#eee}h2{margin:0 0 10px}</style>' + html); w.document.close(); setTimeout(() => w.print(), 300); }

  // ---------- grafik SVG ----------
  const PAL = ['#2563EB', '#16A34A', '#F97316', '#7C3AED', '#DC2626', '#0891B2', '#64748B'];
  function donat(data, o) { // data [{label, nilai, warna}]
    o = o || {}; const tot = data.reduce((a, d) => a + d.nilai, 0), R = 54, C = 2 * Math.PI * R; let off = 0;
    const arcs = tot ? data.filter(d => d.nilai > 0).map(d => { const l = d.nilai / tot * C, s = '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="' + d.warna + '" stroke-width="18" stroke-dasharray="' + l + ' ' + (C - l) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 70 70)"><title>' + esc(d.label) + ': ' + d.nilai + '</title></circle>'; off += l; return s; }).join('') : '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="var(--line)" stroke-width="18"/>';
    return '<div class="donat"><svg viewBox="0 0 140 140" role="img" aria-label="' + esc(o.judul || 'Diagram') + '">' + arcs + '<text x="70" y="68" text-anchor="middle" class="d-big">' + esc(o.tengah !== undefined ? o.tengah : tot) + '</text><text x="70" y="86" text-anchor="middle" class="d-sm">' + esc(o.sub || 'total') + '</text></svg><ul class="legend">' + data.map(d => '<li><i style="background:' + d.warna + '"></i>' + esc(d.label) + ' <b>' + d.nilai + '</b></li>').join('') + '</ul></div>';
  }
  function batang(data, o) { // data [{label, nilai, warna?, nilai2?}] vertikal
    o = o || {}; const mx = Math.max(1, ...data.map(d => d.nilai)), W = Math.max(280, data.length * 44), H = 150, bw = Math.min(28, (W - 20) / data.length - 8);
    return '<div class="chart-scroll"><svg viewBox="0 0 ' + W + ' ' + (H + 30) + '" style="min-width:' + Math.min(W, 560) + 'px" role="img" aria-label="' + esc(o.judul || 'Grafik batang') + '">' +
      [0, .5, 1].map(f => '<line x1="0" x2="' + W + '" y1="' + (H - f * (H - 14)) + '" y2="' + (H - f * (H - 14)) + '" stroke="var(--line)"/>').join('') +
      data.map((d, i) => { const x = 10 + i * (W - 20) / data.length + ((W - 20) / data.length - bw) / 2, h = d.nilai / mx * (H - 14); return '<g><rect x="' + x + '" y="' + (H - h) + '" width="' + bw + '" height="' + h + '" rx="4" fill="' + (d.warna || o.warna || PAL[0]) + '"><title>' + esc(d.label) + ': ' + d.nilai + '</title></rect>' + (d.nilai ? '<text x="' + (x + bw / 2) + '" y="' + (H - h - 4) + '" text-anchor="middle" class="c-v">' + d.nilai + '</text>' : '') + '<text x="' + (x + bw / 2) + '" y="' + (H + 16) + '" text-anchor="middle" class="c-l">' + esc(d.label) + '</text></g>'; }).join('') + '</svg></div>';
  }
  function garis(data, o) { // data [{label, nilai}]
    o = o || {}; const n = data.length; if (!n) return ''; const mx = o.maks || Math.max(1, ...data.map(d => d.nilai)), W = 320, H = 130, px = i => 14 + (n === 1 ? (W - 28) / 2 : i * (W - 28) / (n - 1)), py = v => H - 8 - v / mx * (H - 24);
    const pts = data.map((d, i) => px(i) + ',' + py(d.nilai)).join(' ');
    return '<svg viewBox="0 0 ' + W + ' ' + (H + 22) + '" role="img" aria-label="' + esc(o.judul || 'Grafik garis') + '"><polyline points="' + px(0) + ',' + (H - 8) + ' ' + pts + ' ' + px(n - 1) + ',' + (H - 8) + '" fill="' + (o.warna || PAL[0]) + '" opacity=".1" stroke="none"/><polyline points="' + pts + '" fill="none" stroke="' + (o.warna || PAL[0]) + '" stroke-width="2.4" stroke-linejoin="round"/>' +
      data.map((d, i) => '<circle cx="' + px(i) + '" cy="' + py(d.nilai) + '" r="3.4" fill="' + (o.warna || PAL[0]) + '"><title>' + esc(d.label) + ': ' + d.nilai + (o.satuan || '') + '</title></circle>' + ((n <= 8 || i % Math.ceil(n / 8) === 0) ? '<text x="' + px(i) + '" y="' + (H + 14) + '" text-anchor="middle" class="c-l">' + esc(d.label) + '</text>' : '')).join('') + '</svg>';
  }
  function hbar(data, o) { // horizontal [{label, nilai}]
    const mx = Math.max(1, ...data.map(d => d.nilai)); return '<div class="hbars">' + data.map(d => '<div class="hb"><span class="hb-l">' + esc(d.label) + '</span><div class="hb-t"><div class="hb-f" style="width:' + (d.nilai / mx * 100) + '%;background:' + (d.warna || (o && o.warna) || PAL[0]) + '"></div></div><b>' + d.nilai + (o && o.satuan || '') + '</b></div>').join('') + '</div>';
  }
  window.UI = { ic, esc, $, $$, tgl, tglPendek, hari, rp, inisial, badge, toast, modal, konfirmasi, kosong, skel, tombol, debounce, bacaB64, kompresFoto, unduhTeks, unduhB64, keCSV, keXLS, cetak, donat, batang, garis, hbar, PAL, BLN, HR, WARNA };
})();
