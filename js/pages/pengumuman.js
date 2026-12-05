(function () {
  const { ic, esc, tgl, badge, toast, kosong, skel } = UI;
  KF.registrasi('pengumuman', function (v) {
    const kelola = KF.isRole('HRD', 'Admin');
    let tab = 'lihat';
    function lihat() {
      const w = document.getElementById('tb'); w.innerHTML = skel(3, 80);
      api.swr('pengumuman.aktif', {}, d => { w.innerHTML = d.items.length ? '<div class="list">' + d.items.map(a => '<div class="card" style="margin:0"><div class="row"><b class="sp">' + esc(a.judul) + '</b>' + (a.tipe === 'terbatas' ? badge('Khusus', 'info') : '') + '</div><div class="sm muted" style="margin:2px 0 8px">' + esc(a.oleh) + ' · ' + esc(tgl(a.tgl_tayang)) + (a.tgl_berakhir ? ' s/d ' + esc(tgl(a.tgl_berakhir)) : '') + '</div><div style="white-space:pre-wrap">' + esc(a.isi) + '</div></div>').join('') + '</div>' : kosong('megaphone', 'Belum ada pengumuman', 'Pengumuman perusahaan akan tampil di sini.'); }).catch(e => { w.innerHTML = kosong('alert', 'Gagal memuat', e.message); });
    }
    async function atur() {
      const w = document.getElementById('tb'); w.innerHTML = skel(3, 80);
      let d; try { d = await api('pengumuman.kelola', {}, { segar: true }); } catch (e) { w.innerHTML = kosong('alert', 'Gagal memuat', e.message); return; }
      w.innerHTML = '<button class="btn utama" id="pB" style="margin-bottom:12px">' + ic('plus') + ' Pengumuman baru</button>' + (d.items.length ? '<div class="list">' + d.items.map(a => '<div class="card" style="margin:0"><div class="row"><b class="sp">' + esc(a.judul) + '</b>' + badge(a.tayang ? 'Tayang' : a.aktif === 'Ya' ? 'Terjadwal' : 'Nonaktif', a.tayang ? 'ok' : 'mute') + '</div><div class="sm muted">' + esc(tgl(a.tgl_tayang) + (a.tgl_berakhir ? ' – ' + tgl(a.tgl_berakhir) : '')) + ' · ' + (a.tipe === 'terbatas' ? 'Sasaran: ' + esc(a.target) : 'Semua karyawan') + '</div><div class="sm" style="margin:6px 0">' + esc(String(a.isi).slice(0, 140)) + '</div><div class="row"><button class="btn kecil" data-e="' + a.id + '">Ubah</button><button class="btn kecil bahaya" data-d="' + a.id + '">Hapus</button></div></div>').join('') + '</div>' : kosong('megaphone', 'Belum ada pengumuman'));
      document.getElementById('pB').onclick = () => form(d, null);
      UI.$$('[data-e]', w).forEach(b => b.onclick = () => form(d, d.items.find(x => x.id === b.dataset.e)));
      UI.$$('[data-d]', w).forEach(b => b.onclick = async () => { if (await UI.konfirmasi('Hapus pengumuman?', 'Pengumuman tidak tampil lagi.', 'Hapus', true)) { try { await api('pengumuman.hapus', { id_pengumuman: b.dataset.d }); toast('Dihapus.'); atur(); } catch (e) { toast(e.message, 'bad'); } } });
    }
    function form(d, a) {
      const hi = KF.server ? KF.server.tanggal : '';
      const tg = {}; if (a && a.tipe === 'terbatas') String(a.target).split(';').forEach(p => { const [j, val] = p.split(':'); tg[j] = (val || '').split(','); });
      const t = document.createElement('div');
      t.innerHTML = '<div class="fld"><label>Judul</label><input id="aj" maxlength="120" value="' + esc(a ? a.judul : '') + '"></div><div class="fld"><label>Isi</label><textarea id="ai" maxlength="1500" rows="5">' + esc(a ? a.isi : '') + '</textarea></div><div class="f2"><div class="fld"><label>Tanggal tayang</label><input type="date" id="at" value="' + esc(a ? a.tgl_tayang : hi) + '"></div><div class="fld"><label>Berakhir (opsional)</label><input type="date" id="ab" value="' + esc(a ? a.tgl_berakhir : '') + '"></div></div><div class="fld"><label>Sasaran</label><select id="as"><option value="umum">Semua karyawan</option><option value="terbatas"' + (a && a.tipe === 'terbatas' ? ' selected' : '') + '>Terbatas…</option></select></div><div id="tg" style="display:none"><div class="fld"><label>Unit</label><div class="row">' + d.unit.map(u => '<label class="chk"><input type="checkbox" data-u="' + esc(u) + '"' + ((tg.unit || []).indexOf(u) > -1 ? ' checked' : '') + '>' + esc(u) + '</label>').join('') + '</div></div><div class="fld"><label>Karyawan tertentu</label><select id="ak" multiple size="5">' + d.karyawan.map(k => '<option value="' + k.id + '"' + ((tg.id || []).indexOf(k.id) > -1 ? ' selected' : '') + '>' + esc(k.nama) + ' (' + esc(k.unit) + ')</option>').join('') + '</select></div></div>' + (a ? '' : '<label class="chk"><input type="checkbox" id="an" checked> Kirim notifikasi ke sasaran</label>') + (a ? '<label class="chk" style="margin-top:8px"><input type="checkbox" id="aa"' + (a.aktif === 'Ya' ? ' checked' : '') + '> Aktif</label>' : '');
      const sh = () => { t.querySelector('#tg').style.display = t.querySelector('#as').value === 'terbatas' ? 'block' : 'none'; }; t.querySelector('#as').onchange = sh; sh();
      UI.modal({ judul: a ? 'Ubah pengumuman' : 'Pengumuman baru', isi: t, lebar: '620px', aksi: [{ label: 'Batal' }, { label: 'Simpan', kelas: 'utama', fn: async () => {
        const tp = t.querySelector('#as').value, r = await api('pengumuman.simpan', { id_pengumuman: a ? a.id : undefined, judul: t.querySelector('#aj').value, isi: t.querySelector('#ai').value, tgl_tayang: t.querySelector('#at').value, tgl_berakhir: t.querySelector('#ab').value, target_tipe: tp, target_unit: UI.$$('[data-u]:checked', t).map(x => x.dataset.u), target_id: Array.from(t.querySelector('#ak').selectedOptions).map(o => o.value), notif: a ? false : t.querySelector('#an').checked, aktif: a ? (t.querySelector('#aa').checked ? 'Ya' : 'Tidak') : undefined });
        toast('Pengumuman tersimpan' + (r && r.terkirim ? ' · notifikasi ke ' + r.terkirim + ' penerima' : '') + '.'); atur();
      } }] });
    }
    function gambar() { v.innerHTML = '<div class="row" style="margin-bottom:12px"><h2 class="sp">Pengumuman</h2>' + (kelola ? '<div class="seg"><button data-t="lihat" class="' + (tab === 'lihat' ? 'on' : '') + '">Lihat</button><button data-t="atur" class="' + (tab === 'atur' ? 'on' : '') + '">Kelola</button></div>' : '') + '</div><div id="tb"></div>'; UI.$$('[data-t]', v).forEach(b => b.onclick = () => { tab = b.dataset.t; gambar(); }); tab === 'lihat' ? lihat() : atur(); }
    gambar();
  });
})();
