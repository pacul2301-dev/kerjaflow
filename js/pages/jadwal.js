(function () {
  const { ic, esc, tgl, toast, kosong, skel } = UI;
  const senin = s => { const d = new Date(s + 'T00:00:00Z'); const w = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - w); return d.toISOString().slice(0, 10); };
  const tambah = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  KF.registrasi('jadwal', function (v) {
    const admin = KF.isRole('HRD', 'Admin');
    const hariIni = KF.server ? KF.server.tanggal : new Date().toISOString().slice(0, 10);
    let awal = senin(hariIni), unit = '', mode = 'minggu', D = null, edit = {}, kuas = null, adaEdit = false;
    v.innerHTML = skel(3, 120);
    const dapat = (id, t) => { const k = id + '|' + t; if (edit[k] !== undefined) return edit[k]; return D.sel[id][t]; };
    const shiftOf = id => (D.shifts.find(s => s.id === id) || null);
    function sel(id, t) {
      let x = dapat(id, t) || '', turunan = x.charAt(0) === '~'; if (turunan) x = x.slice(1);
      const ov = D.overlay[id] && D.overlay[id][t], s = shiftOf(x), diedit = edit[id + '|' + t] !== undefined;
      const lbl = ov ? ov.toUpperCase().slice(0, 4) : x === 'LIBUR' || !x ? 'Libur' : s ? s.nama.slice(0, 6) : x;
      const bg = ov ? '#2563EB' : s ? s.warna : '';
      return '<button class="c ' + (bg ? '' : 'k') + (turunan ? ' t' : '') + '" data-id="' + id + '" data-t="' + t + '" style="' + (bg ? 'background:' + bg : '') + ';' + (diedit ? 'outline:2px solid var(--warn);outline-offset:-2px' : '') + '" ' + (admin ? '' : 'disabled') + ' title="' + esc(ov ? 'Sedang ' + ov : s ? s.nama + ' ' + s.jam_masuk + '–' + s.jam_pulang : 'Libur') + '">' + esc(lbl) + '</button>';
    }
    function tabel() {
      const hr = D.hari;
      let h = '<div class="tw"><table class="jg"><tr><th class="nm" style="text-align:left">Karyawan</th>' + hr.map(t => '<th' + (D.libur[t] ? ' style="color:var(--bad)" title="' + esc(D.libur[t]) + '"' : '') + '>' + esc(UI.hari(t)) + '<br>' + UI.tglPendek(t) + '</th>').join('') + '</tr>';
      D.karyawan.forEach(k => { h += '<tr><td class="nm">' + esc(k.nama) + '<div class="sm muted" style="font-weight:400">' + esc(k.jabatan) + '</div></td>' + hr.map(t => '<td>' + sel(k.id, t) + '</td>').join('') + '</tr>'; });
      h += '</table></div>';
      return h;
    }
    function bulan() {
      const k = D.karyawan.find(x => x.id === (document.getElementById('kb') ? document.getElementById('kb').value : '')) || D.karyawan.find(x => x.id === KF.user.id) || D.karyawan[0];
      if (!k) return '';
      const first = new Date(awal.slice(0, 8) + '01T00:00:00Z'), off = (first.getUTCDay() + 6) % 7;
      let h = '<div class="cal">' + ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(x => '<div class="h">' + x + '</div>').join('') + '<div></div>'.repeat(off);
      D.hari.forEach(t => { let x = (D.sel[k.id] || {})[t] || ''; if (x.charAt(0) === '~') x = x.slice(1); const s = shiftOf(x), ov = D.overlay[k.id] && D.overlay[k.id][t]; h += '<div class="d' + (!s || x === 'LIBUR' ? ' l' : '') + '"><b>' + +t.slice(8) + '</b><span class="sm">' + esc(ov ? ov : s ? s.nama : D.libur[t] || 'Libur') + '</span>' + (s ? '<i style="background:' + s.warna + '"></i>' : '') + '</div>'; });
      return '<div class="card"><div class="row" style="margin-bottom:8px"><b>' + esc(k.nama) + '</b></div>' + h + '</div></div>';
    }
    function gambar() {
      const peri = (D.peringatan || []).filter(p => p.tipe !== 'jeda' || true);
      let h = '<div class="row" style="margin-bottom:12px"><h2 class="sp">Jadwal Shift</h2><div class="seg"><button data-m="minggu" class="' + (mode === 'minggu' ? 'on' : '') + '">Minggu</button><button data-m="bulan" class="' + (mode === 'bulan' ? 'on' : '') + '">Bulan</button></div></div>';
      h += '<div class="row" style="margin-bottom:10px"><button class="btn kecil" id="pv">' + ic('chev-left') + '</button><b id="rng">' + esc(tgl(D.dari)) + ' – ' + esc(tgl(D.ke)) + '</b><button class="btn kecil" id="nx">' + ic('chevron') + '</button><button class="btn kecil hantu" id="hi">Hari ini</button><div class="sp"></div>' + (D.units.length > 1 ? '<select id="un" style="width:auto"><option value="">Semua unit</option>' + D.units.map(u => '<option' + (u === unit ? ' selected' : '') + '>' + esc(u) + '</option>').join('') + '</select>' : '') + (mode === 'bulan' ? '<select id="kb" style="width:auto">' + D.karyawan.map(k => '<option value="' + k.id + '"' + (k.id === KF.user.id ? ' selected' : '') + '>' + esc(k.nama) + '</option>').join('') + '</select>' : '') + '</div>';
      h += '<div class="chips" style="margin-bottom:10px">' + D.shifts.map(s => '<span class="chip' + (kuas === s.id ? ' on' : '') + '" data-k="' + s.id + '" style="' + (kuas === s.id ? '' : 'border-left:4px solid ' + s.warna) + '">' + esc(s.nama) + ' ' + esc(s.jam_masuk) + '</span>').join('') + (admin ? '<span class="chip' + (kuas === 'LIBUR' ? ' on' : '') + '" data-k="LIBUR">Libur</span>' : '') + '</div>';
      if (admin) h += '<p class="sm muted" style="margin-bottom:8px">' + (kuas ? 'Kuas aktif: <b>' + esc(kuas === 'LIBUR' ? 'Libur' : (shiftOf(kuas) || {}).nama) + '</b> — ketuk sel untuk mengisi. ' : 'Pilih shift di atas lalu ketuk sel, atau ketuk sel untuk memilih. ') + 'Sel pudar = mengikuti shift bawaan karyawan.</p>';
      h += mode === 'minggu' ? tabel() : bulan();
      if (admin && mode === 'minggu') h += '<div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn" id="bSalin">' + ic('copy') + ' Salin dari minggu lalu</button><button class="btn" id="bPola">' + ic('refresh') + ' Terapkan pola</button><button class="btn" id="bShift">' + ic('clock') + ' Kelola shift &amp; libur</button><div class="sp"></div><button class="btn utama" id="bSimp" ' + (adaEdit ? '' : 'disabled') + '>' + ic('check') + ' Simpan perubahan' + (adaEdit ? ' (' + Object.keys(edit).length + ')' : '') + '</button></div>';
      if (admin && peri.length) h += '<div class="card" style="margin-top:12px"><h3>' + ic('alert') + ' Peringatan (' + peri.length + ')</h3><div class="list sm" style="max-height:160px;overflow:auto">' + peri.slice(0, 40).map(p => '<div>' + esc(p.nama) + ' · ' + esc(UI.tglPendek(p.tanggal)) + ' — ' + esc(p.pesan) + '</div>').join('') + '</div></div>';
      v.innerHTML = h; pasang();
    }
    function pasang() {
      UI.$$('[data-m]', v).forEach(b => b.onclick = () => { mode = b.dataset.m; awal = mode === 'bulan' ? hariIni.slice(0, 8) + '01' : senin(hariIni); muat(); });
      const geser = n => { if (mode === 'minggu') awal = tambah(awal, 7 * n); else { const d = new Date(awal + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n); awal = d.toISOString().slice(0, 10); } muat(); };
      document.getElementById('pv').onclick = () => geser(-1); document.getElementById('nx').onclick = () => geser(1);
      document.getElementById('hi').onclick = () => { awal = mode === 'bulan' ? hariIni.slice(0, 8) + '01' : senin(hariIni); muat(); };
      const un = document.getElementById('un'); if (un) un.onchange = () => { unit = un.value; muat(); };
      const kb = document.getElementById('kb'); if (kb) kb.onchange = () => { document.querySelector('#view .card').outerHTML = bulan(); };
      UI.$$('[data-k]', v).forEach(c => c.onclick = () => { kuas = kuas === c.dataset.k ? null : c.dataset.k; gambar(); });
      UI.$$('button.c', v).forEach(b => b.onclick = () => {
        if (kuas) { edit[b.dataset.id + '|' + b.dataset.t] = kuas; adaEdit = true; gambar(); return; }
        const dm = document.createElement('div'); dm.className = 'list'; const k = D.karyawan.find(x => x.id === b.dataset.id);
        D.shifts.concat([{ id: 'LIBUR', nama: 'Libur', jam_masuk: '', jam_pulang: '', warna: '#94A3B8' }]).forEach(s => { const e = document.createElement('button'); e.className = 'item'; e.innerHTML = '<div class="ico" style="background:' + s.warna + ';color:#fff">' + ic('clock') + '</div><div><div class="t">' + esc(s.nama) + '</div><div class="s">' + esc(s.jam_masuk ? s.jam_masuk + '–' + s.jam_pulang : 'Tidak bekerja') + '</div></div>'; e.onclick = () => { edit[b.dataset.id + '|' + b.dataset.t] = s.id; adaEdit = true; mm.tutup(); gambar(); }; dm.appendChild(e); });
        const mm = UI.modal({ judul: k.nama + ' · ' + tgl(b.dataset.t), isi: dm, tanpaFokus: true });
      });
      const sm = document.getElementById('bSimp'); if (sm) sm.onclick = () => UI.tombol(sm, async () => { const items = Object.keys(edit).map(k => { const [id, t] = k.split('|'); return { id_karyawan: id, tanggal: t, id_shift: edit[k] }; }); try { const r = await api('jadwal.simpan', { items }); toast('Tersimpan: ' + r.baru + ' baru, ' + r.diubah + ' diubah.'); edit = {}; adaEdit = false; muat(); } catch (e) { toast(e.message, 'bad'); } });
      const bs = document.getElementById('bSalin'); if (bs) bs.onclick = async () => { if (await UI.konfirmasi('Salin jadwal?', 'Jadwal minggu ' + tgl(tambah(awal, -7)) + ' disalin ke minggu ini' + (unit ? ' (unit ' + unit + ')' : '') + '.', 'Salin')) { try { const r = await api('jadwal.salin', { dari_minggu: tambah(awal, -7), ke_minggu: awal, unit: unit || undefined }); toast('Tersalin: ' + (r.baru + r.diubah) + ' sel.'); muat(); } catch (e) { toast(e.message, 'bad'); } } };
      const bp = document.getElementById('bPola'); if (bp) bp.onclick = pola;
      const bsh = document.getElementById('bShift'); if (bsh) bsh.onclick = kelolaShift;
    }
    function pola() {
      const hr = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], op = '<option value="">(biarkan)</option><option value="LIBUR">Libur</option>' + D.shifts.map(s => '<option value="' + s.id + '">' + esc(s.nama) + '</option>').join('');
      const t = document.createElement('div'); t.innerHTML = '<div class="f2"><div class="fld"><label>Dari</label><input type="date" id="pd" value="' + D.dari + '"></div><div class="fld"><label>Sampai</label><input type="date" id="pk" value="' + tambah(D.dari, 27) + '"></div></div><div class="fld"><label>Karyawan</label><select id="pu"><option value="">Semua ' + (unit ? 'unit ' + esc(unit) : 'karyawan aktif') + '</option>' + D.karyawan.map(k => '<option value="' + k.id + '">' + esc(k.nama) + '</option>').join('') + '</select></div>' + hr.map((n, i) => '<div class="fld" style="margin-bottom:6px"><label>' + n + '</label><select data-p="' + i + '">' + op + '</select></div>').join('');
      UI.$$('[data-p]', t).forEach(s => { s.value = (i => i === 0 || i === 6 ? 'LIBUR' : D.shifts[0].id)(+s.dataset.p); });
      UI.modal({ judul: 'Terapkan pola mingguan', isi: t, aksi: [{ label: 'Batal' }, { label: 'Terapkan', kelas: 'utama', fn: async () => { const pl = UI.$$('[data-p]', t).map(s => s.value === '' ? null : s.value); const u = t.querySelector('#pu').value; const r = await api('jadwal.pola', { dari: t.querySelector('#pd').value, ke: t.querySelector('#pk').value, pola: pl, ids: u ? [u] : undefined, unit: unit || undefined }); toast('Pola diterapkan: ' + (r.baru + r.diubah) + ' sel.'); muat(); } }] });
    }
    async function kelolaShift() {
      const d = await api('shift.list', {}, { segar: true }); const t = document.createElement('div');
      const gam = () => { t.innerHTML = '<h3>Shift</h3><div class="list">' + d.shifts.map(s => '<div class="item" style="cursor:default"><div class="ico" style="background:' + s.warna + ';color:#fff">' + ic('clock') + '</div><div class="sp"><div class="t">' + esc(s.nama) + '</div><div class="s">' + esc(s.jam_masuk + '–' + s.jam_pulang) + ' · toleransi ' + s.toleransi + ' mnt' + (s.lintas ? ' · lintas hari' : '') + '</div></div><button class="btn kecil" data-e="' + s.id + '">Ubah</button></div>').join('') + '</div><button class="btn kecil" id="sB" style="margin:8px 0 16px">' + ic('plus') + ' Shift baru</button><h3>Hari libur</h3><div class="list">' + d.libur.map(l => '<div class="item" style="cursor:default"><div class="sp"><div class="t">' + esc(l.nama) + '</div><div class="s">' + esc(tgl(l.tanggal)) + ' · ' + esc(l.tipe) + '</div></div><button class="btn kecil bahaya" data-h="' + esc(l.tanggal) + '">Hapus</button></div>').join('') + '</div><div class="f2" style="margin-top:8px"><input type="date" id="lT"><input id="lN" placeholder="Nama hari libur"></div><button class="btn kecil" id="lB" style="margin-top:6px">Tambah libur</button>';
        UI.$$('[data-e]', t).forEach(b => b.onclick = () => fs(d.shifts.find(s => s.id === b.dataset.e))); t.querySelector('#sB').onclick = () => fs(null);
        UI.$$('[data-h]', t).forEach(b => b.onclick = async () => { try { await api('libur.hapus', { tanggal: b.dataset.h }); d.libur = d.libur.filter(l => l.tanggal !== b.dataset.h); gam(); muat(); } catch (e) { toast(e.message, 'bad'); } });
        t.querySelector('#lB').onclick = async () => { try { await api('libur.simpan', { tanggal: t.querySelector('#lT').value, nama: t.querySelector('#lN').value }); const n = await api('shift.list', {}, { segar: true }); d.libur = n.libur; gam(); muat(); } catch (e) { toast(e.message, 'bad'); } };
      };
      const fs = s => { const f = document.createElement('div'); f.innerHTML = '<div class="fld"><label>Nama shift</label><input id="sn" value="' + esc(s ? s.nama : '') + '"></div><div class="f2"><div class="fld"><label>Jam masuk</label><input type="time" id="sm" value="' + (s ? s.jam_masuk : '08:00') + '"></div><div class="fld"><label>Jam pulang</label><input type="time" id="sp" value="' + (s ? s.jam_pulang : '17:00') + '"></div><div class="fld"><label>Toleransi (menit)</label><input type="number" id="st" min="0" max="120" value="' + (s ? s.toleransi : 10) + '"></div><div class="fld"><label>Warna</label><input type="color" id="sw" value="' + (s ? s.warna : '#2563EB') + '"></div></div><p class="sm muted">Jika jam pulang lebih awal dari jam masuk, shift otomatis lintas hari.</p>'; UI.modal({ judul: s ? 'Ubah shift' : 'Shift baru', isi: f, aksi: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'utama', fn: async () => { await api('shift.simpan', { id: s ? s.id : undefined, nama: f.querySelector('#sn').value, jam_masuk: f.querySelector('#sm').value, jam_pulang: f.querySelector('#sp').value, toleransi: +f.querySelector('#st').value, warna: f.querySelector('#sw').value }); const n = await api('shift.list', {}, { segar: true }); d.shifts = n.shifts; gam(); muat(); } }] }); };
      gam(); UI.modal({ judul: 'Shift & hari libur', isi: t, lebar: '640px', tanpaFokus: true });
    }
    function muat() {
      const dari = mode === 'bulan' ? awal.slice(0, 8) + '01' : awal;
      let ke; if (mode === 'bulan') { const d = new Date(dari + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + 1); d.setUTCDate(0); ke = d.toISOString().slice(0, 10); } else ke = tambah(awal, 6);
      return api.swr('jadwal.rentang', { dari, ke, unit: unit || undefined }, d => { D = d; gambar(); }).catch(e => { v.innerHTML = kosong('alert', 'Gagal memuat jadwal', e.message); });
    }
    muat();
  });
})();
