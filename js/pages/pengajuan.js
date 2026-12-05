(function () {
  const { ic, esc, tgl, badge, toast, kosong, skel, rp } = UI;
  const JENIS = { cuti: ['Cuti', 'calendar'], izin: ['Izin', 'clock'], sakit: ['Sakit', 'activity'], lembur: ['Lembur', 'briefcase'], dinas: ['Dinas', 'plane'], pinjaman: ['Pinjaman', 'wallet'] };
  KF.JENIS = JENIS;
  const rentang = (a, b) => a === b ? tgl(a) : tgl(a) + ' – ' + tgl(b);
  const detailBaris = (j, d) => {
    const r = []; const p = (k, v) => { if (v !== undefined && v !== '' && v !== null) r.push([k, v]); };
    if (j === 'cuti') p('Hari kerja', d.hari_kerja);
    if (j === 'sakit') p('Keluhan', d.keluhan);
    if (j === 'lembur') { p('Jam', d.jam_mulai + ' – ' + d.jam_selesai + ' (' + d.jam + ' jam)'); p('Pekerjaan', d.pekerjaan); }
    if (j === 'dinas') { p('Tujuan', d.tujuan); p('Jenis', d.jenis_dinas); p('Transportasi', d.transportasi); p('Uang saku', d.uang_saku ? rp(d.uang_saku) : ''); p('Estimasi biaya', d.estimasi_biaya ? rp(d.estimasi_biaya) : ''); }
    if (j === 'pinjaman') { p('Nominal', rp(d.nominal)); p('Tenor', d.tenor + ' bulan'); p('Cicilan', rp(d.cicilan) + '/bulan'); p('Tujuan', d.tujuan); }
    return r;
  };
  KF.detailBaris = detailBaris; KF.rentangTgl = rentang;

  KF.registrasi('pengajuan', function (v, arg) {
    if (arg === 'baru' || /^ubah\//.test(arg)) return form(v, arg === 'baru' ? '' : arg.replace('ubah/', ''));
    if (arg) return detail(v, arg);
    return daftar(v);
  });

  function daftar(v) {
    let st = '', page = 1;
    const muat = () => {
      const w = document.getElementById('dl'); if (!w) return;
      api.swr('pengajuan.list', { status: st || undefined, page: page }, d => {
        const h = d.hitung || {}, tot = Object.values(h).reduce((a, b) => a + b, 0);
        document.getElementById('ch').innerHTML = [['', 'Semua (' + tot + ')'], ['Menunggu', 'Menunggu (' + (h.Menunggu || 0) + ')'], ['Revisi', 'Revisi (' + (h.Revisi || 0) + ')'], ['Disetujui', 'Disetujui (' + (h.Disetujui || 0) + ')'], ['Ditolak', 'Ditolak (' + (h.Ditolak || 0) + ')'], ['Draft', 'Draft (' + (h.Draft || 0) + ')']].map(c => '<button class="chip' + (c[0] === st ? ' on' : '') + '" data-s="' + c[0] + '">' + c[1] + '</button>').join('');
        UI.$$('#ch .chip').forEach(b => b.onclick = () => { st = b.dataset.s; page = 1; muat(); });
        w.innerHTML = d.items.length ? '<div class="list">' + d.items.map(x => '<a class="item" href="#/pengajuan/' + x.id + '"><div class="ico">' + ic((JENIS[x.jenis] || [0, 'file-text'])[1]) + '</div><div style="min-width:0"><div class="t">' + esc((JENIS[x.jenis] || [x.jenis])[0]) + ' <span class="muted sm mono">' + esc(x.id) + '</span></div><div class="s">' + esc(x.jenis === 'pinjaman' ? tgl(x.mulai) : rentang(x.mulai, x.selesai)) + (x.dinas ? ' · ' + esc(x.dinas) : '') + '</div></div><div class="sp"></div><div class="tc">' + badge(x.status) + (x.status === 'Menunggu' ? '<div class="sm muted">tahap ' + x.tahap + '/' + x.total_tahap + '</div>' : '') + '</div></a>').join('') + '</div>' + (d.total > d.per ? '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn kecil" id="pv" ' + (page <= 1 ? 'disabled' : '') + '>‹</button><span class="sm muted">Hal ' + page + ' / ' + Math.ceil(d.total / d.per) + '</span><button class="btn kecil" id="nx" ' + (page * d.per >= d.total ? 'disabled' : '') + '>›</button></div>' : '') : kosong('file-plus', 'Belum ada pengajuan', 'Ajukan cuti, izin, sakit, lembur, dinas, atau pinjaman.', '<a class="btn utama" href="#/pengajuan/baru">Buat pengajuan</a>');
        const pv = document.getElementById('pv'), nx = document.getElementById('nx'); if (pv) pv.onclick = () => { page--; muat(); }; if (nx) nx.onclick = () => { page++; muat(); };
      }).catch(e => { w.innerHTML = kosong('alert', 'Gagal memuat', e.message); });
    };
    v.innerHTML = '<div class="row" style="margin-bottom:12px"><div class="sp"><h2>Pengajuan Saya</h2></div><a class="btn utama" href="#/pengajuan/baru">' + ic('plus') + ' Ajukan</a></div><div class="chips" id="ch"></div><div id="dl" style="margin-top:12px">' + skel(4, 70) + '</div>';
    muat(); api('pengajuan.aturan', {});
  }

  async function detail(v, id) {
    v.innerHTML = skel(3, 100);
    const render = d => {
      const j = JENIS[d.jenis] || [d.jenis];
      let h = '<a href="#/pengajuan" class="sm">‹ Kembali</a><div class="row" style="margin:8px 0 12px"><h2 class="sp">' + esc(j[0]) + ' <span class="muted sm mono">' + esc(d.id) + '</span></h2>' + badge(d.status) + '</div>';
      h += '<div class="card"><div class="row"><div class="avatar">' + esc(UI.inisial(d.pemohon.nama)) + '</div><div><div class="b">' + esc(d.pemohon.nama) + '</div><div class="sm muted">' + esc(d.pemohon.jabatan + ' · ' + d.pemohon.unit) + '</div></div></div><hr style="border:0;border-top:1px solid var(--line);margin:12px 0"><div class="grid g2" style="gap:8px">' +
        [['Tanggal', d.jenis === 'pinjaman' ? tgl(d.mulai) : rentang(d.mulai, d.selesai)]].concat(detailBaris(d.jenis, d.detail || {})).concat(d.alasan ? [['Alasan', d.alasan]] : []).map(r => '<div><div class="sm muted">' + esc(r[0]) + '</div><div class="b">' + esc(r[1]) + '</div></div>').join('') + '</div></div>';
      if (d.penugasan && d.penugasan.length) h += '<div class="card"><h3>Penugasan dinas</h3><div class="tw"><table><tr><th>Karyawan</th><th>No. surat</th></tr>' + d.penugasan.map(p => '<tr><td>' + esc(p.nama || p.id_karyawan) + '</td><td class="mono">' + esc(p.no_surat || '-') + '</td></tr>').join('') + '</table></div></div>';
      if (d.lampiran && d.lampiran.length) h += '<div class="card"><h3>Lampiran</h3><div class="list">' + d.lampiran.map(l => '<button class="item" data-l="' + l.id + '">' + ic('file-text') + '<div><div class="t">' + esc(l.nama) + '</div><div class="s">' + l.kb + ' KB</div></div><div class="sp"></div>' + ic('download') + '</button>').join('') + '</div></div>';
      h += '<div class="card"><h3>Alur persetujuan</h3><div class="tl">' + d.alur.map(s => '<div class="tl-i ' + (s.status === 'selesai' ? 'ok' : s.status === 'ditolak' ? 'bad' : s.status === 'berjalan' ? 'now' : '') + '"><div class="b">' + esc(s.label) + '</div><div class="sm muted">' + esc(s.nama || '') + '</div>' + (s.oleh ? '<div class="sm">' + (s.status === 'selesai' ? 'Disetujui' : s.status === 'ditolak' ? 'Ditolak' : 'Diminta revisi') + ' oleh ' + esc(s.oleh) + ' · ' + esc(s.waktu) + '</div>' : s.status === 'berjalan' ? '<div class="sm" style="color:var(--warn)">Menunggu keputusan</div>' : '') + (s.catatan ? '<div class="sm muted">“' + esc(s.catatan) + '”</div>' : '') + '</div>').join('') + '</div></div>';
      h += '<div class="card"><h3>Riwayat</h3><div class="list">' + d.log.slice().reverse().map(l => '<div class="sm"><b>' + esc(l.nama) + '</b> — ' + esc({ kirim: 'mengirim pengajuan', setuju: 'menyetujui', tolak: 'menolak', revisi: 'meminta revisi', batal: 'membatalkan', simpan: 'menyimpan draft' }[l.aksi] || l.aksi) + ' <span class="muted">· ' + esc(l.t) + '</span>' + (l.catatan ? '<div class="muted">“' + esc(l.catatan) + '”</div>' : '') + '</div>').join('') + '</div></div>';
      const b = d.bisa || {};
      if (b.aksi || b.ubah || b.batal) h += '<div class="row" style="margin-top:14px;position:sticky;bottom:calc(var(--nav-h) + 8px)">' + (b.aksi ? '<button class="btn hijau sp" id="aS">Setujui</button><button class="btn" id="aR">Revisi</button><button class="btn bahaya" id="aT">Tolak</button>' : '') + (b.ubah ? '<a class="btn utama sp" href="#/pengajuan/ubah/' + d.id + '">Ubah &amp; kirim ulang</a>' : '') + (b.batal ? '<button class="btn bahaya" id="aB">Batalkan</button>' : '') + '</div>';
      v.innerHTML = h;
      UI.$$('[data-l]', v).forEach(bt => bt.onclick = () => UI.tombol(bt, async () => { try { const f = await api('pengajuan.lampiran', { id_lampiran: bt.dataset.l }); UI.unduhB64(f.nama, f.isi, f.mime); } catch (e) { toast(e.message, 'bad'); } }));
      const proses = (aksi, wajibCat) => () => { const t = document.createElement('div'); t.innerHTML = '<div class="fld"><label>Catatan' + (wajibCat ? ' (wajib)' : ' (opsional)') + '</label><textarea id="cat" maxlength="300"></textarea></div>'; UI.modal({ judul: { setuju: 'Setujui pengajuan', tolak: 'Tolak pengajuan', revisi: 'Minta revisi' }[aksi], isi: t, aksi: [{ label: 'Batal' }, { label: 'Kirim', kelas: aksi === 'setuju' ? 'hijau' : aksi === 'tolak' ? 'bahaya' : 'utama', fn: async () => { const c = t.querySelector('#cat').value.trim(); if (wajibCat && !c) { toast('Catatan wajib diisi.', 'bad'); return false; } await api('approval.aksi', { id_pengajuan: d.id, aksi, catatan: c }); toast('Keputusan tersimpan.'); const x = await api('pengajuan.get', { id: id }, { segar: true }); render(x); KF.setLencana(Math.max(0, (KF.lencana.persetujuan || 1) - 1)); } }] }); };
      const bs = document.getElementById('aS'); if (bs) { bs.onclick = proses('setuju', false); document.getElementById('aR').onclick = proses('revisi', true); document.getElementById('aT').onclick = proses('tolak', true); }
      const bb = document.getElementById('aB'); if (bb) bb.onclick = async () => { if (await UI.konfirmasi('Batalkan pengajuan?', 'Pengajuan tidak akan diproses lagi.', 'Batalkan', true)) { try { await api('pengajuan.batal', { id_pengajuan: d.id }); toast('Pengajuan dibatalkan.'); location.hash = '#/pengajuan'; } catch (e) { toast(e.message, 'bad'); } } };
    };
    KF.muat(v, () => api.swr('pengajuan.get', { id: id }, render));
  }

  async function form(v, idUbah) {
    v.innerHTML = skel(3, 90);
    let A, lama = null;
    try { A = await api('pengajuan.aturan', {}); if (idUbah) lama = await api('pengajuan.get', { id: idUbah }, { segar: true }); } catch (e) { v.innerHTML = kosong('alert', 'Gagal memuat', e.message); return; }
    let jenis = lama ? lama.jenis : 'cuti', berkas = [], hapusL = [], dinasIds = lama && lama.detail && lama.detail.karyawan_ids ? lama.detail.karyawan_ids.slice() : [], opsi = null;
    const dt = lama ? lama.detail || {} : {};
    const aturan = () => A.aturan.find(a => a.jenis === jenis) || { lampiran: 'opsional', tipe: ['pdf', 'jpg', 'png'], maks_mb: 5, syarat: '' };
    const hariKerja = (a, b) => { let n = 0; for (let t = new Date(a + 'T00:00:00Z'); t <= new Date(b + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + 1)) { const s = t.toISOString().slice(0, 10); if (A.hari_kerja.indexOf(t.getUTCDay()) > -1 && A.libur.indexOf(s) < 0) n++; } return n; };
    const hariIni = KF.server ? KF.server.tanggal : new Date().toISOString().slice(0, 10);
    function gambar() {
      const ar = aturan(), q = A.kuota;
      let f = '<a href="#/pengajuan" class="sm">‹ Kembali</a><h2 style="margin:8px 0 12px">' + (idUbah ? 'Ubah pengajuan' : 'Ajukan') + '</h2>';
      if (!idUbah) f += '<div class="chips" style="margin-bottom:12px">' + Object.keys(JENIS).map(k => '<button class="chip' + (k === jenis ? ' on' : '') + '" data-j="' + k + '">' + JENIS[k][0] + '</button>').join('') + '</div>';
      if (lama && lama.status === 'Revisi') { const l = lama.log.filter(x => x.aksi === 'revisi').pop(); if (l) f += '<div class="card" style="border-color:var(--pink)"><b>Catatan revisi:</b> ' + esc(l.catatan) + '</div>'; }
      f += '<form id="fp" class="card" novalidate>';
      if (jenis === 'cuti') f += '<div class="badge b-info" style="display:block;white-space:normal;margin-bottom:12px">Sisa kuota cuti ' + q.tahun + ': <b>' + q.sisa + ' hari</b> (menunggu ' + q.menunggu + ')</div>';
      if (jenis !== 'pinjaman') f += '<div class="f2"><div class="fld"><label>' + (jenis === 'lembur' ? 'Tanggal' : 'Tanggal mulai') + '</label><input type="date" name="mulai" value="' + (lama ? lama.mulai : hariIni) + '" ' + (jenis === 'sakit' || jenis === 'izin' ? '' : 'min="' + hariIni + '"') + ' required></div>' + (jenis !== 'lembur' ? '<div class="fld"><label>Tanggal selesai</label><input type="date" name="selesai" value="' + (lama ? lama.selesai : hariIni) + '" required></div>' : '') + '</div>';
      if (jenis === 'cuti') f += '<p class="sm muted" id="hk" style="margin:-6px 0 10px"></p>';
      if (jenis === 'lembur') f += '<div class="f2"><div class="fld"><label>Jam mulai</label><input type="time" name="jm" value="' + esc(dt.jam_mulai || '17:00') + '" required></div><div class="fld"><label>Jam selesai</label><input type="time" name="js" value="' + esc(dt.jam_selesai || '20:00') + '" required></div></div><div class="fld"><label>Pekerjaan</label><textarea name="pekerjaan" maxlength="300" required>' + esc(dt.pekerjaan || '') + '</textarea></div>';
      if (jenis === 'sakit') f += '<div class="fld"><label>Keluhan</label><input name="keluhan" maxlength="300" value="' + esc(dt.keluhan || '') + '" required></div>';
      if (jenis === 'dinas') f += '<div class="f2"><div class="fld"><label>Tujuan dinas</label><input name="tujuan" maxlength="120" value="' + esc(dt.tujuan || '') + '" required></div><div class="fld"><label>Jenis dinas</label><select name="jd"><option' + (dt.jenis_dinas === 'Dalam Kota' ? ' selected' : '') + '>Dalam Kota</option><option' + (dt.jenis_dinas === 'Luar Kota' ? ' selected' : '') + '>Luar Kota</option></select></div><div class="fld"><label>Transportasi</label><input name="trans" maxlength="60" value="' + esc(dt.transportasi || '') + '"></div><div class="fld"><label>Uang saku / orang (Rp)</label><input type="number" name="saku" min="0" value="' + (dt.uang_saku || '') + '"></div><div class="fld"><label>Estimasi biaya (Rp)</label><input type="number" name="biaya" min="0" value="' + (dt.estimasi_biaya || '') + '"></div></div><div class="fld"><label>Karyawan yang ditugaskan</label><div id="dn" class="row"></div><select id="dnP"><option value="">+ Tambah karyawan…</option></select></div>';
      if (jenis === 'pinjaman') f += '<div class="f2"><div class="fld"><label>Nominal (Rp)</label><input type="number" name="nominal" min="100000" step="50000" value="' + (dt.nominal || '') + '" required></div><div class="fld"><label>Tenor (bulan)</label><input type="number" name="tenor" min="1" max="60" value="' + (dt.tenor || 6) + '" required></div></div><div class="fld"><label>Tujuan pinjaman</label><input name="tujuan" maxlength="200" value="' + esc(dt.tujuan || '') + '" required></div><div class="card" id="sim" style="background:var(--surface2);box-shadow:none;margin-bottom:12px"></div>';
      if (['cuti', 'izin', 'dinas', 'lembur'].indexOf(jenis) > -1 || true) f += '<div class="fld"><label>Alasan / keterangan' + (jenis === 'cuti' || jenis === 'izin' ? ' (wajib)' : '') + '</label><textarea name="alasan" maxlength="500">' + esc(lama ? lama.alasan : '') + '</textarea></div>';
      const lw = ar.lampiran === 'wajib' ? 'wajib' : ar.lampiran === 'wajib_jika' ? 'wajib: ' + (ar.syarat || 'sesuai syarat') : 'opsional';
      f += '<div class="fld"><label>Lampiran (' + esc(lw) + ')</label>' + (lama && lama.lampiran.length ? '<div class="list" style="margin-bottom:6px">' + lama.lampiran.filter(l => hapusL.indexOf(l.id) < 0).map(l => '<div class="item" style="cursor:default">' + ic('file-text') + '<div class="sp t">' + esc(l.nama) + '</div><button type="button" class="btn kecil bahaya" data-hl="' + l.id + '">Hapus</button></div>').join('') + '</div>' : '') + '<input type="file" id="fl" accept="' + ar.tipe.map(t => '.' + t).join(',') + '" multiple><small>' + ar.tipe.join(', ').toUpperCase() + ' · maks ' + ar.maks_mb + ' MB per berkas</small><div id="fls" class="sm"></div></div>';
      f += '<div class="row"><button type="button" class="btn" id="bD">Simpan draft</button><button class="btn utama sp" id="bK">' + ic('send') + ' Kirim pengajuan</button></div></form>';
      v.innerHTML = f; pasang();
    }
    function pasang() {
      UI.$$('[data-j]', v).forEach(b => b.onclick = () => { jenis = b.dataset.j; berkas = []; gambar(); });
      UI.$$('[data-hl]', v).forEach(b => b.onclick = () => { hapusL.push(b.dataset.hl); gambar(); });
      const F = document.getElementById('fp');
      const upd = () => { const hk = document.getElementById('hk'); if (hk && F.mulai && F.selesai) { const n = hariKerja(F.mulai.value, F.selesai.value); hk.innerHTML = F.selesai.value < F.mulai.value ? '<span style="color:var(--bad)">Tanggal selesai sebelum tanggal mulai.</span>' : 'Dihitung <b>' + n + ' hari kerja</b> (akhir pekan &amp; libur nasional tidak dihitung)' + (n > A.kuota.sisa ? ' <span style="color:var(--bad)">— melebihi sisa kuota</span>' : ''); } };
      if (F.mulai) { F.mulai.onchange = () => { if (F.selesai && F.selesai.value < F.mulai.value) F.selesai.value = F.mulai.value; upd(); }; if (F.selesai) F.selesai.onchange = upd; upd(); }
      const sim = document.getElementById('sim'); if (sim) { const hit = UI.debounce(async () => { const n = +F.nominal.value, t = +F.tenor.value; if (n < 100000 || t < 1) { sim.innerHTML = '<span class="muted sm">Isi nominal dan tenor untuk melihat simulasi cicilan.</span>'; return; } try { const s = await api('pengajuan.simulasi', { nominal: n, tenor: t }); sim.innerHTML = '<div class="row"><div><div class="sm muted">Cicilan / bulan</div><div class="b" style="font-size:20px">' + rp(s.cicilan) + '</div></div><div class="sp"></div><div><div class="sm muted">Total bayar</div><div class="b">' + rp(s.total) + '</div></div></div><div class="sm muted">Bunga ' + s.bunga_pa + '% per tahun</div>'; } catch (e) { } }, 300); F.nominal.oninput = F.tenor.oninput = hit; hit(); }
      if (jenis === 'dinas') {
        const gam = () => { document.getElementById('dn').innerHTML = dinasIds.map(i => { const k = (opsi || []).find(x => x.id === i); return '<span class="chip on" data-rm="' + i + '">' + esc(k ? k.nama : i) + ' ✕</span>'; }).join(''); UI.$$('[data-rm]', v).forEach(c => c.onclick = () => { dinasIds = dinasIds.filter(x => x !== c.dataset.rm); gam(); isiOpsi(); }); };
        const isiOpsi = () => { const s = document.getElementById('dnP'); s.innerHTML = '<option value="">+ Tambah karyawan…</option>' + (opsi || []).filter(k => dinasIds.indexOf(k.id) < 0).map(k => '<option value="' + k.id + '">' + esc(k.nama) + ' — ' + esc(k.jabatan) + '</option>').join(''); s.onchange = () => { if (s.value) { dinasIds.push(s.value); gam(); isiOpsi(); } }; };
        const go = o => { opsi = o.map(x => ({ id: x.id_karyawan || x.id, nama: x.nama, jabatan: x.jabatan })); if (!dinasIds.length) dinasIds = [KF.user.id]; gam(); isiOpsi(); };
        api('karyawan.opsi', {}).then(go).catch(() => { });
      }
      const fl = document.getElementById('fl'); fl.onchange = async () => { const ar = aturan(); berkas = []; const info = []; for (const f of fl.files) { const ext = f.name.split('.').pop().toLowerCase(); if (ar.tipe.indexOf(ext === 'jpeg' ? 'jpg' : ext) < 0 && ar.tipe.indexOf(ext) < 0) { toast('Tipe ' + ext + ' tidak diizinkan.', 'bad'); continue; } if (f.size > ar.maks_mb * 1048576) { toast(f.name + ' melebihi ' + ar.maks_mb + ' MB.', 'bad'); continue; } let isi; if (/^image\//.test(f.type) && f.size > 700000) { const u = await UI.kompresFoto(f, 1600, 0.8); isi = u.split(',')[1]; } else isi = await UI.bacaB64(f); berkas.push({ nama: f.name, isi }); info.push(esc(f.name)); } document.getElementById('fls').innerHTML = info.length ? info.join(', ') : ''; };
      const kumpul = kirim => {
        const g = n => F[n] ? F[n].value.trim() : '';
        const o = { jenis, kirim, id_pengajuan: idUbah || undefined, alasan: g('alasan'), lampiran: berkas, hapus_lampiran: hapusL, detail: {} };
        if (jenis !== 'pinjaman') { o.tgl_mulai = g('mulai'); o.tgl_selesai = jenis === 'lembur' ? g('mulai') : g('selesai'); }
        if (jenis === 'lembur') o.detail = { jam_mulai: g('jm'), jam_selesai: g('js'), pekerjaan: g('pekerjaan') };
        if (jenis === 'sakit') o.detail = { keluhan: g('keluhan') };
        if (jenis === 'dinas') o.detail = { tujuan: g('tujuan'), jenis_dinas: g('jd'), transportasi: g('trans'), uang_saku: +g('saku') || 0, estimasi_biaya: +g('biaya') || 0, karyawan_ids: dinasIds };
        if (jenis === 'pinjaman') o.detail = { nominal: +g('nominal'), tenor: +g('tenor'), tujuan: g('tujuan') };
        return o;
      };
      const kirim = (kirimFlag, btn) => UI.tombol(btn, async () => { try { const r = await api('pengajuan.simpan', kumpul(kirimFlag)); toast(kirimFlag ? 'Pengajuan terkirim ke ' + (r.total_tahap || 1) + ' tahap persetujuan.' : 'Draft tersimpan.'); location.hash = '#/pengajuan/' + r.id_pengajuan; } catch (e) { toast(e.message, 'bad'); } });
      F.onsubmit = e => { e.preventDefault(); kirim(true, document.getElementById('bK')); };
      document.getElementById('bD').onclick = () => kirim(false, document.getElementById('bD'));
    }
    gambar();
  }
})();
