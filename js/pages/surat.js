(function () {
  const { ic, esc, tgl, badge, toast, kosong, skel } = UI;
  const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const tglPanjang = s => /^\d{4}-\d\d-\d\d$/.test(s || '') ? +s.slice(8) + ' ' + BLN[+s.slice(5, 7) - 1] + ' ' + s.slice(0, 4) : (s || '');
  KF.registrasi('surat', function (v) {
    let T = null, tab = 'buat', opsi = [], jenis = '', idKar = '', data = {}, ttd = '', kar = null;
    const hariIni = KF.server ? KF.server.tanggal : new Date().toISOString().slice(0, 10);
    v.innerHTML = skel(3, 100);
    const tpl = () => T.templates.find(t => t.jenis === jenis);
    function vars() {
      const t = tpl(), k = kar || {}, p = T.penandatangan.find(x => x.id === ttd) || {}, kop = T.kop;
      const o = { nama_perusahaan: kop.nama_perusahaan, alamat_perusahaan: kop.alamat_perusahaan, telp_perusahaan: kop.telp_perusahaan, email_perusahaan: kop.email_perusahaan, kota: kop.kota, judul: t.judul, nomor: T.nomor[jenis] || '…', tgl_terbit: tglPanjang(hariIni), nama: k.nama || '…', nik: k.nik_internal || '…', jabatan: k.jabatan || '…', unit: k.unit || '', nama_penandatangan: p.nama || '…', jabatan_penandatangan: p.jabatan || '', tgl_masuk: tglPanjang(k.tgl_masuk) };
      Object.keys(data).forEach(x => { o[x] = /^\d{4}-\d\d-\d\d$/.test(data[x]) ? tglPanjang(data[x]) : data[x]; });
      return o;
    }
    const isi = (html, o) => html.replace(/\{\{(\w+)\}\}/g, (m, k) => k === 'logo_html' ? '' : (o[k] !== undefined && o[k] !== '' ? esc(o[k]) : '<span style="background:#FEF3C7">[' + k + ']</span>'));
    function pratinjau() { const t = tpl(); if (!t) return; document.getElementById('paper').innerHTML = '<style>' + T.css.replace(/body\{[^}]*\}/, '') + '</style>' + isi(T.kop_html + t.isi + T.ttd_html, vars()); }
    function gambarBuat() {
      const t = tpl(), w = document.getElementById('tb');
      w.innerHTML = '<div class="surat-wrap"><div class="card" style="margin:0"><div class="fld"><label>Jenis surat</label><select id="sj">' + T.templates.map(x => '<option value="' + x.jenis + '"' + (x.jenis === jenis ? ' selected' : '') + '>' + esc(x.nama) + '</option>').join('') + '</select></div><div class="fld"><label>Untuk karyawan</label><select id="sk"><option value="">Pilih karyawan…</option>' + opsi.map(k => '<option value="' + k.id + '"' + (k.id === idKar ? ' selected' : '') + '>' + esc(k.nama) + ' — ' + esc(k.jabatan) + '</option>').join('') + '</select></div>' +
        t.fields.filter(f => !f.auto || true).map(f => '<div class="fld"><label>' + esc(f.label) + (f.auto ? ' <small>(otomatis bila kosong)</small>' : '') + '</label>' + (f.tipe === 'select' && f.opsi ? '<select data-f="' + f.key + '">' + f.opsi.map(o => '<option' + (data[f.key] === o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>' : f.tipe === 'textarea' ? '<textarea data-f="' + f.key + '">' + esc(data[f.key] || '') + '</textarea>' : '<input data-f="' + f.key + '" type="' + (f.tipe === 'date' ? 'date' : f.tipe === 'number' ? 'number' : 'text') + '" value="' + esc(data[f.key] || '') + '">') + '</div>').join('') +
        '<div class="fld"><label>Penandatangan</label><select id="sd">' + T.penandatangan.map(p => '<option value="' + p.id + '"' + (p.id === ttd ? ' selected' : '') + '>' + esc(p.nama) + ' — ' + esc(p.jabatan) + '</option>').join('') + '</select></div><div class="fld"><label>Kirim ke karyawan setelah terbit</label><select id="sx"><option value="">Jangan kirim</option><option value="wa">WhatsApp</option><option value="email">Email</option><option value="keduanya">WhatsApp + Email</option></select></div><button class="btn utama blok" id="sT">' + ic('file-text') + ' Terbitkan surat</button><p class="sm muted" style="margin-top:8px">Nomor surat dibuat otomatis berurutan saat diterbitkan. Praktinjau di samping tampil langsung.</p></div><div><div class="paper" id="paper"></div></div></div>';
      document.getElementById('sj').onchange = e => { jenis = e.target.value; data = {}; gambarBuat(); };
      document.getElementById('sk').onchange = async e => { idKar = e.target.value; kar = null; if (idKar) { try { kar = await api('karyawan.get', { id: idKar }); } catch (x) { } } pratinjau(); };
      document.getElementById('sd').onchange = e => { ttd = e.target.value; pratinjau(); };
      UI.$$('[data-f]', w).forEach(i => i.oninput = i.onchange = () => { data[i.dataset.f] = i.value; pratinjau(); });
      document.getElementById('sT').onclick = e => UI.tombol(e.currentTarget, async () => {
        if (!idKar) { toast('Pilih karyawan dulu.', 'bad'); return; }
        try { const k = document.getElementById('sx').value; const r = await api('surat.terbit', { jenis, id_karyawan: idKar, data: Object.assign({}, data, { penandatangan: ttd }), kirim: k || undefined }); toast('Surat terbit: ' + r.nomor, 'ok'); T.nomor = (await api('surat.template', {}, { segar: true })).nomor; tab = 'arsip'; gambar(); } catch (x) { toast(x.message, 'bad'); }
      });
      pratinjau();
    }
    function gambarArsip() {
      const w = document.getElementById('tb'); w.innerHTML = skel(3, 60); let q = '';
      const muat = () => api.swr('surat.list', { q: q || undefined }, d => {
        w.innerHTML = '<div class="row" style="margin-bottom:10px"><input id="qs" placeholder="Cari nomor / nama…" value="' + esc(q) + '" style="max-width:300px"></div>' + (d.items.length ? '<div class="tw"><table><tr><th>Nomor</th><th>Jenis</th><th>Karyawan</th><th>Tanggal</th><th>Status</th><th></th></tr>' + d.items.map(s => '<tr><td class="mono">' + esc(s.nomor) + '</td><td>' + esc(s.jenis_nama || s.jenis) + '</td><td>' + esc(s.nama) + '</td><td>' + esc(tgl(s.tgl_terbit)) + '</td><td>' + badge(s.status) + '</td><td><div class="row" style="flex-wrap:nowrap">' + (s.status === 'Terbit' ? '<button class="btn kecil" data-p="' + s.id + '">' + ic('download') + ' PDF</button><button class="btn kecil" data-k="' + s.id + '">' + ic('send') + '</button>' : '') + (KF.isRole('HRD', 'Admin') && s.status === 'Terbit' ? '<button class="btn kecil bahaya" data-b="' + s.id + '">Batal</button>' : '') + '</div></td></tr>').join('') + '</table></div>' : kosong('file-text', 'Belum ada surat', 'Surat yang diterbitkan tersimpan di sini.'));
        const qs = document.getElementById('qs'); qs.oninput = UI.debounce(() => { q = qs.value.trim(); muat(); }, 350); if (q) { qs.focus(); qs.setSelectionRange(q.length, q.length); }
        UI.$$('[data-p]', w).forEach(b => b.onclick = () => UI.tombol(b, async () => { try { const f = await api('surat.pdf', { id_surat: b.dataset.p }); UI.unduhB64(f.nama, f.isi, f.mime); } catch (e) { toast(e.message, 'bad'); } }));
        UI.$$('[data-k]', w).forEach(b => b.onclick = () => { const t = document.createElement('div'); t.innerHTML = '<div class="fld"><label>Kirim lewat</label><select id="kk"><option value="wa">WhatsApp</option><option value="email">Email</option><option value="keduanya">Keduanya</option></select></div>'; UI.modal({ judul: 'Kirim surat', isi: t, aksi: [{ label: 'Batal' }, { label: 'Kirim', kelas: 'utama', fn: async () => { await api('surat.kirim', { id_surat: b.dataset.k, kanal: t.querySelector('#kk').value }); toast('Pengiriman dijadwalkan.'); } }] }); });
        UI.$$('[data-b]', w).forEach(b => b.onclick = () => { const t = document.createElement('div'); t.innerHTML = '<div class="fld"><label>Alasan pembatalan</label><input id="al" maxlength="200"></div>'; UI.modal({ judul: 'Batalkan surat', isi: t, aksi: [{ label: 'Kembali' }, { label: 'Batalkan surat', kelas: 'bahaya', fn: async () => { await api('surat.batal', { id_surat: b.dataset.b, alasan: t.querySelector('#al').value }); toast('Surat dibatalkan.'); muat(); } }] }); });
      }).catch(e => { w.innerHTML = kosong('alert', 'Gagal memuat', e.message); });
      muat();
    }
    function gambar() {
      v.innerHTML = '<div class="row" style="margin-bottom:12px"><h2 class="sp">Generator Surat</h2><div class="seg"><button data-t="buat" class="' + (tab === 'buat' ? 'on' : '') + '">Buat surat</button><button data-t="arsip" class="' + (tab === 'arsip' ? 'on' : '') + '">Arsip</button></div></div><div id="tb"></div>';
      UI.$$('[data-t]', v).forEach(b => b.onclick = () => { tab = b.dataset.t; gambar(); });
      tab === 'buat' ? gambarBuat() : gambarArsip();
    }
    KF.muat(v, async () => { [T, opsi] = await Promise.all([api('surat.template', {}), api('karyawan.opsi', {}).then(o => o.map(x => ({ id: x.id_karyawan || x.id, nama: x.nama, jabatan: x.jabatan })))]); if (!T.templates.length) { v.innerHTML = kosong('file-text', 'Belum ada templat surat aktif'); return; } jenis = T.templates[0].jenis; const d = T.penandatangan.find(p => p.default) || T.penandatangan[0]; ttd = d ? d.id : ''; gambar(); });
  });
})();
