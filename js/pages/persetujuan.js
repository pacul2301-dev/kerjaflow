(function () {
  const { ic, esc, tgl, badge, toast, kosong, skel } = UI;
  KF.registrasi('persetujuan', function (v) {
    let st = 'menunggu', q = '', page = 1;
    v.innerHTML = '<div class="row" style="margin-bottom:12px"><h2 class="sp">Persetujuan</h2><div class="seg" id="sg"></div></div><div class="row" style="margin-bottom:10px"><input id="cari" placeholder="Cari nama pemohon…" style="max-width:320px"></div><div id="dl">' + skel(4, 80) + '</div>';
    const muat = () => {
      const w = document.getElementById('dl');
      api.swr('approval.inbox', { status: st, page, q: q || undefined }, d => {
        document.getElementById('sg').innerHTML = [['menunggu', 'Menunggu (' + (d.hitung.menunggu || 0) + ')'], ['disetujui', 'Disetujui'], ['ditolak', 'Ditolak/Revisi']].map(x => '<button data-s="' + x[0] + '" class="' + (x[0] === st ? 'on' : '') + '">' + x[1] + '</button>').join('');
        UI.$$('#sg button').forEach(b => b.onclick = () => { st = b.dataset.s; page = 1; muat(); });
        if (st === 'menunggu') KF.setLencana(d.hitung.menunggu || 0);
        w.innerHTML = d.items.length ? '<div class="list">' + d.items.map(x => '<div class="card" style="padding:12px;margin:0"><a href="#/pengajuan/' + x.id + '" class="row" style="text-decoration:none;color:inherit;flex-wrap:nowrap"><div class="avatar">' + esc(UI.inisial(x.nama)) + '</div><div style="min-width:0" class="sp"><div class="t b">' + esc(x.nama) + ' <span class="muted sm">· ' + esc((KF.JENIS[x.jenis] || [x.jenis])[0]) + '</span></div><div class="s sm muted">' + esc(x.jenis === 'pinjaman' ? tgl(x.mulai) : KF.rentangTgl(x.mulai, x.selesai)) + ' · tahap ' + x.tahap + '/' + x.total_tahap + '</div><div class="sm" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(x.ringkas || x.alasan || '') + '</div></div>' + badge(x.status) + '</a>' + (st === 'menunggu' ? '<div class="row" style="margin-top:10px"><button class="btn hijau kecil sp" data-a="setuju" data-id="' + x.id + '">Setujui</button><button class="btn kecil" data-a="revisi" data-id="' + x.id + '">Revisi</button><button class="btn bahaya kecil" data-a="tolak" data-id="' + x.id + '">Tolak</button></div>' : '') + '</div>').join('') + '</div>' + (d.total > d.per ? '<div class="row" style="justify-content:center;margin-top:12px"><button class="btn kecil" id="pv" ' + (page <= 1 ? 'disabled' : '') + '>‹</button><span class="sm muted">Hal ' + page + '/' + Math.ceil(d.total / d.per) + '</span><button class="btn kecil" id="nx" ' + (page * d.per >= d.total ? 'disabled' : '') + '>›</button></div>' : '') : kosong('check-square', st === 'menunggu' ? 'Tidak ada yang menunggu' : 'Belum ada data', 'Semua pengajuan sudah diproses.');
        const pv = document.getElementById('pv'), nx = document.getElementById('nx'); if (pv) pv.onclick = () => { page--; muat(); }; if (nx) nx.onclick = () => { page++; muat(); };
        UI.$$('[data-a]', w).forEach(b => b.onclick = () => aksi(b.dataset.id, b.dataset.a, b));
      }).catch(e => { w.innerHTML = kosong('alert', 'Gagal memuat', e.message); });
    };
    function aksi(id, a, tombolEl) {
      const wajib = a !== 'setuju', t = document.createElement('div');
      t.innerHTML = '<div class="fld"><label>Catatan' + (wajib ? ' (wajib)' : ' (opsional)') + '</label><textarea id="cat" maxlength="300"></textarea></div>';
      UI.modal({ judul: { setuju: 'Setujui', tolak: 'Tolak', revisi: 'Minta revisi' }[a], isi: t, aksi: [{ label: 'Batal' }, { label: 'Kirim', kelas: a === 'setuju' ? 'hijau' : a === 'tolak' ? 'bahaya' : 'utama', fn: async () => {
        const c = t.querySelector('#cat').value.trim(); if (wajib && !c) { toast('Catatan wajib diisi.', 'bad'); return false; }
        const kartu = tombolEl.closest('.card'); kartu.style.opacity = '.4'; // optimistik
        try { await api('approval.aksi', { id_pengajuan: id, aksi: a, catatan: c }); toast('Keputusan tersimpan.'); kartu.remove(); KF.setLencana(Math.max(0, (KF.lencana.persetujuan || 1) - 1)); muat(); }
        catch (e) { kartu.style.opacity = ''; toast(e.message, 'bad'); if (e.kode === 'STALE') muat(); return false; }
      } }] });
    }
    document.getElementById('cari').oninput = UI.debounce(e => { q = e.target.value.trim(); page = 1; muat(); }, 350);
    muat();
  });
})();
