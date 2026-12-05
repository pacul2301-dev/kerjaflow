(function () {
  const $ = U.$;
  KF.pages.login = {
    render(root) {
      let pub = null; try { pub = JSON.parse(KF.ls('publik') || 'null'); } catch (e) { }
      const gambar = p => {
        const nm = p.app_nama || 'KerjaFlow'; KF.warna(p.warna_utama);
        root.innerHTML = '<div class="login"><div class="kartu col" style="gap:18px"><div class="c"><span class="logo" style="width:56px;height:56px;margin:0 auto 12px;font-size:24px;border-radius:16px">' + U.esc(nm[0]) + '</span><h1>' + U.esc(nm) + '</h1><p class="mut" style="margin-top:6px">' + U.esc(p.app_tagline || '') + '</p></div>' +
          '<div id="gbtn" class="c">' + (p.google_client_id ? '<div class="skel" style="height:44px"></div>' : '') + '</div>' +
          (p.google_client_id ? '' : '<div class="banner info">' + U.ik('info') + '<span>Masuk dengan Google belum diaktifkan. Gunakan akses darurat Admin di bawah.</span></div>') +
          '<div class="c"><button class="btn gh sm" id="tgD">' + U.ik('shield') + ' Akses darurat Admin</button></div>' +
          '<form id="fD" class="col hide" autocomplete="off"><label class="fl"><span>Nama pengguna</span><input id="dU" autocomplete="username" required></label><label class="fl"><span>Kata sandi</span><input id="dP" type="password" autocomplete="current-password" required></label><button class="btn pri blk lg" type="submit">Masuk</button></form>' +
          '<p class="sm mut c">' + U.esc(p.perusahaan_nama || '') + ' · v' + U.esc(p.versi || '') + '</p></div></div>';
        const f = $('#fD', root), tg = $('#tgD', root);
        tg.onclick = () => { f.classList.toggle('hide'); if (!f.classList.contains('hide')) $('#dU', root).focus(); };
        if (location.hash === '#darurat' || !p.google_client_id) { f.classList.remove('hide'); }
        f.onsubmit = async e => { e.preventDefault(); const b = $('button[type=submit]', f); await U.sibuk(b, async () => { try { const r = await API.call('auth.darurat', { user: $('#dU', root).value, pass: $('#dP', root).value }, { tulis: true }); KF.masuk(r.token, r.user); } catch (er) { U.toast(er.message, 'bad'); } }); };
        if (p.google_client_id) KF.pages.login.google(root, p.google_client_id);
      };
      if (pub) gambar(pub);
      API.baca('publik', {}).then(p => { KF.lss('publik', JSON.stringify(p)); if (!pub) gambar(p); }).catch(e => { if (!pub) root.innerHTML = '<div class="login"><div class="kartu">' + U.kosong('alert', 'Tidak dapat terhubung ke server', 'Periksa alamat GAS_URL di js/config.js dan koneksi internet.', '<button class="btn pri" onclick="location.reload()">Coba lagi</button>') + '</div></div>'; });
    },
    google(root, cid) {
      const pasang = () => {
        window.google.accounts.id.initialize({ client_id: cid, callback: async r => { try { const d = await API.call('auth.google', { credential: r.credential }, { tulis: true }); KF.masuk(d.token, d.user); } catch (e) { U.toast(e.message, 'bad'); } } });
        const g = $('#gbtn', root); if (g) { g.innerHTML = ''; window.google.accounts.id.renderButton(g, { theme: 'outline', size: 'large', width: 320, text: 'signin_with', locale: 'id' }); }
      };
      if (window.google && window.google.accounts) return pasang();
      const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = pasang; s.onerror = () => { const g = $('#gbtn', root); if (g) g.innerHTML = '<div class="banner bad">' + U.ik('alert') + '<span>Tidak dapat memuat Google Sign-In. Periksa koneksi.</span></div>'; }; document.head.appendChild(s);
    }
  };
})();
