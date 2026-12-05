(function () {
  const { ic, esc, tgl, toast, kosong, skel, donat, hbar } = UI;
  const JENIS = [['rekap_presensi_bulanan', 'Rekap Presensi'], ['keterlambatan', 'Keterlambatan'], ['rekap_cuti_izin', 'Cuti & Izin'], ['rekap_lembur', 'Lembur'], ['rekap_dinas', 'Dinas'], ['rekap_pinjaman', 'Pinjaman'], ['surat_terbit', 'Surat Terbit']];
  KF.registrasi('laporan', function (v) {
    const hi = KF.server ? KF.server.tanggal : new Date().toISOString().slice(0, 10);
    let f = { jenis: 'rekap_presensi_bulanan', dari: hi.slice(0, 8) + '01', ke: hi, unit: '', q: '' }, D = null;
    const jenisOk = JENIS.filter(j => j[0] !== 'rekap_pinjaman' || KF.isRole('HRD', 'Finance', 'Direktur', 'Admin'));
    v.innerHTML = '<div class="row" style="margin-bottom:12px"><h2 class="sp">Laporan</h2></div><div class="card"><div class="f2"><div class="fld"><label>Jenis laporan</label><select id="lj">' + jenisOk.map(j => '<option value="' + j[0] + '">' + j[1] + '</option>').join('') + '</select></div><div class="fld"><label>Dari</label><input type="date" id="ld" value="' + f.dari + '"></div><div class="fld"><label>Sampai</label><input type="date" id="lk" value="' + f.ke + '"></div><div class="fld"><label>Unit</label><select id="lu"><option value="">Semua</option></select></div></div><div class="row"><button class="btn utama" id="lT">Tampilkan</button><span class="sm muted">Maksimal 93 hari per laporan.</span></div></div><div id="hs" style="margin-top:12px"></div>';
    const hasil = () => {
      const w = document.getElementById('hs'); if (!D) return;
      const r = D.ringkas || {}, kol = D.kolom, br = D.baris;
      let h = '<div class="card"><div class="row"><div class="sp"><h3 style="margin:0">' + esc(D.judul) + '</h3><div class="sm muted">' + esc(tgl(D.dari) + ' – ' + tgl(D.ke)) + ' · dibuat ' + esc(D.dibuat) + '</div></div><button class="btn kecil" data-x="csv">' + ic('download') + ' CSV</button><button class="btn kecil" data-x="xls">' + ic('download') + ' Excel</button><button class="btn kecil" data-x="pdf">' + ic('file-text') + ' PDF</button></div>';
      const kk = Object.keys(r); if (kk.length) h += '<div class="grid g4" style="margin-top:12px">' + kk.slice(0, 4).map(k => '<div class="stat"><div class="n">' + esc(r[k]) + '</div><div class="l">' + esc(k.replace(/_/g, ' ')) + '</div></div>').join('') + '</div>';
      if (D.jenis === 'rekap_presensi_bulanan' && br.length) { const s = x => br.reduce((a, b) => a + (+b[x] || 0), 0); h += '<div class="grid g2" style="margin-top:12px"><div>' + donat([{ label: 'Tepat waktu', nilai: s('tepat'), warna: '#16A34A' }, { label: 'Terlambat', nilai: s('terlambat'), warna: '#F97316' }, { label: 'Luar radius', nilai: s('luar_radius'), warna: '#DB2777' }, { label: 'Izin/Cuti', nilai: s('izin') + s('cuti'), warna: '#2563EB' }, { label: 'Dinas', nilai: s('dinas'), warna: '#7C3AED' }, { label: 'Alpa', nilai: s('alpa'), warna: '#DC2626' }], { tengah: s('hadir'), sub: 'hadir' }) + '</div><div>' + hbar(br.slice().sort((a, b) => b.terlambat - a.terlambat).filter(b => b.terlambat).slice(0, 6).map(b => ({ label: b.nama.split(' ')[0], nilai: b.terlambat, warna: '#F97316' }))) + '</div></div>'; }
      h += '</div><div class="card" style="padding:0;margin-top:12px">' + (br.length ? '<div class="tw" style="border:0;max-height:62vh"><table><tr>' + kol.map(c => '<th' + (br.length && typeof br[0][c.k] === 'number' ? ' class="n"' : '') + '>' + esc(c.label) + '</th>').join('') + '</tr>' + br.map(b => '<tr>' + kol.map(c => '<td' + (typeof b[c.k] === 'number' ? ' class="n"' : '') + '>' + esc(b[c.k] === undefined ? '' : b[c.k]) + '</td>').join('') + '</tr>').join('') + '</table></div>' : kosong('bar-chart', 'Tidak ada data pada rentang ini', 'Ubah tanggal atau unit.')) + '</div>';
      w.innerHTML = h;
      UI.$$('[data-x]', w).forEach(b => b.onclick = () => ekspor(b.dataset.x));
    };
    function ekspor(t) {
      const k = D.kolom.map(c => c.label), b = D.baris.map(r => D.kolom.map(c => r[c.k])), nama = D.jenis + '_' + D.dari + '_' + D.ke;
      if (t === 'csv') UI.unduhTeks(nama + '.csv', UI.keCSV(k, b), 'text/csv;charset=utf-8');
      else if (t === 'xls') UI.unduhTeks(nama + '.xls', UI.keXLS(D.judul, k, b), 'application/vnd.ms-excel');
      else UI.cetak(D.judul, '<h2>' + esc(D.perusahaan || '') + ' — ' + esc(D.judul) + '</h2><p>' + esc(tgl(D.dari) + ' – ' + tgl(D.ke)) + '</p><table><tr>' + k.map(x => '<th>' + esc(x) + '</th>').join('') + '</tr>' + b.map(r => '<tr>' + r.map(x => '<td>' + esc(x) + '</td>').join('') + '</tr>').join('') + '</table>');
    }
    const muat = () => {
      f = { jenis: document.getElementById('lj').value, dari: document.getElementById('ld').value, ke: document.getElementById('lk').value, unit: document.getElementById('lu').value };
      document.getElementById('hs').innerHTML = skel(3, 80);
      return api('laporan.get', f, { ttl: 30 }).then(d => { D = d; const u = document.getElementById('lu'); if (u.options.length <= 1) { u.innerHTML = '<option value="">Semua</option>' + d.units.map(x => '<option' + (x === f.unit ? ' selected' : '') + '>' + esc(x) + '</option>').join(''); } hasil(); }).catch(e => { document.getElementById('hs').innerHTML = kosong('alert', 'Gagal memuat laporan', e.message); });
    };
    document.getElementById('lT').onclick = muat; muat();
  });
})();
