/* Halaman Portal Admin: kerangka (navbar hidup), dashboard, brankas, peta arsitektur, klien & lisensi,
   pembayaran, kelola admin, audit, pengaturan, profil. */
'use strict';

// ============================================================
// KERANGKA APLIKASI
// ============================================================
var MENU = [
  { id: 'dashboard', label: 'Dashboard', ik: 'dashboard', atas: 1 },
  { id: 'kredensial', label: 'Brankas Kredensial', pendek: 'Kredensial', ik: 'kunci', sup: 1, atas: 1 },
  { id: 'klien', label: 'Klien & Lisensi', pendek: 'Klien', ik: 'klien', atas: 1, badge: 'lisensi' },
  { id: 'arsitektur', label: 'Peta Arsitektur', ik: 'peta', sup: 1, atas: 1 },
  { id: 'pembayaran', label: 'Pembayaran', ik: 'bayar', badge: 'bayar' },
  { id: 'admin', label: 'Kelola Admin', ik: 'admin', sup: 1 },
  { id: 'audit', label: 'Log Audit', ik: 'audit', sup: 1 },
  { id: 'pengaturan', label: 'Pengaturan', ik: 'atur', sup: 1 },
  { id: 'profil', label: 'Profil Saya', ik: 'profil' }
];
var Aplikasi = {
  pasang: null, aksi: {},
  menu: function () { var s = Sesi.adalahSuper(); return MENU.filter(function (m) { return !m.sup || s; }); },
  menuBawah: function () { return Sesi.adalahSuper() ? ['dashboard', 'kredensial', 'klien'] : ['dashboard', 'klien', 'pembayaran']; },
  halamanAwal: function () { return Sesi.token() ? 'dashboard' : Sesi.tokenKlien() ? 'portal' : 'masuk'; },
  bolehAkses: function (def) {
    var a = def.akses || 'staf';
    if (a === 'publik') return true;
    if (a === 'klien') { if (!Sesi.tokenKlien()) { location.replace('#/portal'); return false; } return true; }
    if (!Sesi.token()) { location.replace(Sesi.tokenKlien() ? '#/portal' : '#/masuk'); return false; }
    if (!Sesi.boot) { this.muatBoot().then(function () { Router.tampilkan(); }); return false; }
    if (a === 'super' && !Sesi.adalahSuper()) { location.replace('#/dashboard'); return false; }
    return true;
  },
  muatBoot: function () {
    var isi = $('#isi'); if (isi) isi.innerHTML = kerangka().__raw; else document.getElementById('app').innerHTML = '<div class="tata"><main id="isi">' + kerangka().__raw + '</main></div>';
    return Q('auth.boot', {}, { paksa: true }).then(function (b) { Sesi.terapkanBoot(b); Aplikasi.prefetchPeran(); }, function (e) { if (e.code !== 'AUTH_REQUIRED') { galat(e); setTimeout(function () { Aplikasi.muatBoot().then(function () { Router.tampilkan(); }); }, 4000); } throw e; });
  },
  prefetchPeran: function () { var daf = []; this.menuBawah().concat(Sesi.adalahSuper() ? ['arsitektur', 'pembayaran'] : []).forEach(function (id) { var d = Halaman[id]; if (d && d.muat) daf = daf.concat(d.muat({}, [])); }); Data.prefetch(daf); },
  lepasShell: function () { var app = document.getElementById('app'); if (!app.dataset.shell) return; app.dataset.shell = ''; app.innerHTML = '<main id="isi"></main>'; },
  pastikanShell: function (aktif) {
    var app = document.getElementById('app'), b = Sesi.boot;
    document.body.classList.remove('di-masuk'); Efek.partikel();
    if (app.dataset.shell !== Sesi.uid() + b.me.peran) {
      app.dataset.shell = Sesi.uid() + b.me.peran;
      var menu = this.menu(), bawah = this.menuBawah();
      var ciut = false; try { ciut = localStorage.getItem('apm_ciut') === '1'; } catch (e) { }
      app.innerHTML = h`<header class="bilah" id="bilah">
          <a class="logo" href="#/dashboard"><span class="titik"></span>APM <span class="aksen">CONTROL</span></a>
          <nav class="menu-atas" aria-label="Menu utama">${menu.filter(function (m) { return m.atas; }).map(function (m) { return h`<a href="#/${m.id}" data-m="${m.id}">${m.label}</a>`; })}<span class="garis-aktif"></span></nav>
          <div class="bilah-kanan">
            <div class="cari-global"><div class="ikon-medan">${ikon('cari', 'k')}<input class="medan" id="cariGlobal" placeholder="Cari cepat (Ctrl K)" autocomplete="off" aria-label="Cari"></div><div class="hasil-cari kaca pekat" id="hasilCari" hidden></div></div>
            <button class="tombol-bulat" data-aksi="notif" aria-label="Notifikasi">${ikon('lonceng')}<span id="lencanaNotif"></span></button>
            <a class="avatar" href="#/profil" aria-label="Profil" id="avatarBilah"></a>
          </div><span class="progres" id="progres"></span></header>
        <div class="tata ${ciut ? 'ciut' : ''}" id="tata">
          <aside class="samping kaca" aria-label="Navigasi"><div class="judul-samping"><span class="alis">Navigasi</span><button class="tombol-bulat" style="width:34px;height:34px" data-aksi="ciutkan" aria-label="Ciutkan">${ikon('sidebar', 'k')}</button></div>
            ${menu.map(function (m) { return h`<a href="#/${m.id}" data-m="${m.id}" title="${m.label}">${ikon(m.ik)}<span class="teks-samping">${m.label}</span>${m.badge ? h`<span class="lencana-angka" data-badge="${m.badge}" hidden></span>` : ''}</a>`; })}
            <div class="pisah"></div><a href="#/masuk" data-aksi="keluar">${ikon('keluar')}<span class="teks-samping">Keluar</span></a></aside>
          <main id="isi"></main></div>
        <nav class="menu-bawah" id="menuBawah" aria-label="Menu"><span class="cairan"></span>
          ${bawah.map(function (id) { var m = MENU.filter(function (x) { return x.id === id; })[0]; return h`<a href="#/${id}" data-m="${id}" aria-label="${m.label}">${ikon(m.ik)}<span class="label">${m.pendek || m.label}</span>${m.badge ? h`<span class="lencana-angka" data-badge="${m.badge}" hidden></span>` : ''}</a>`; })}
          <button data-aksi="lainnya" data-m="lainnya" aria-label="Lainnya">${ikon('lainnya')}<span class="label">Lainnya</span></button></nav>`.__raw;
      this.pasangPerilakuBilah();
    }
    this.gambarAvatar(); this.gambarBadge();
    $$('[data-m]', app).forEach(function (a) { if (a.dataset.m === aktif || (aktif === 'lisensi' && a.dataset.m === 'klien')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var diBawah = this.menuBawah().indexOf(aktif === 'lisensi' ? 'klien' : aktif) > -1;
    var lain = $('[data-m="lainnya"]', app); if (lain && !diBawah) lain.setAttribute('aria-current', 'page');
    requestAnimationFrame(function () { Aplikasi.geserIndikator(); });
  },
  geserIndikator: function () {
    var nav = $('.menu-atas'), g = nav && $('.garis-aktif', nav), a = nav && $('[aria-current]', nav);
    if (g) { if (a) { g.style.opacity = 1; g.style.left = a.offsetLeft + 14 + 'px'; g.style.width = a.offsetWidth - 28 + 'px'; } else g.style.opacity = 0; }
    var mb = $('#menuBawah'), c = mb && $('.cairan', mb), ab = mb && $('[aria-current]', mb);
    if (c && ab) { c.style.left = ab.offsetLeft + 'px'; c.style.width = ab.offsetWidth + 'px'; }
  },
  pasangPerilakuBilah: function () {
    var bilah = $('#bilah'), prog = $('#progres'), mb = $('#menuBawah'), yLama = 0, raf = 0;
    var nav = $('.menu-atas');
    if (nav) { nav.addEventListener('pointerover', function (e) { var a = e.target.closest('a'); var g = $('.garis-aktif', nav); if (a && g) { g.style.opacity = 1; g.style.left = a.offsetLeft + 14 + 'px'; g.style.width = a.offsetWidth - 28 + 'px'; } }); nav.addEventListener('pointerleave', function () { Aplikasi.geserIndikator(); }); }
    bilah.addEventListener('pointermove', function (e) { bilah.style.setProperty('--sx', (e.clientX - bilah.getBoundingClientRect().left) + 'px'); });
    bilah.addEventListener('pointerleave', function () { bilah.style.setProperty('--sx', '-300px'); });
    var gulir = function () {
      if (raf) return; raf = requestAnimationFrame(function () {
        raf = 0; var y = scrollY, maks = document.documentElement.scrollHeight - innerHeight;
        bilah.classList.toggle('kecil', y > 24);
        prog.style.transform = 'scaleX(' + (maks > 0 ? Math.min(1, y / maks) : 0) + ')';
        var ketik = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
        if (mb && !ketik) mb.classList.toggle('sembunyi', y > yLama + 4 && y > 120);
        if (y < yLama - 4) mb && mb.classList.remove('sembunyi');
        yLama = y;
      });
    };
    addEventListener('scroll', gulir, { passive: true });
    addEventListener('resize', debounce(function () { Aplikasi.geserIndikator(); }, 100));
    this.pasangCariGlobal();
  },
  gambarAvatar: function () { var a = $('#avatarBilah'), b = Sesi.boot; if (!a || !b) return; a.innerHTML = b.avatar ? '<img alt="" src="' + esc(b.avatar) + '">' : esc(inisial(b.me.nama)); },
  gambarBadge: function () {
    var b = Sesi.boot; if (!b) return;
    $$('[data-badge]').forEach(function (el) { var n = b.badge[el.dataset.badge] || 0; el.hidden = !n; el.textContent = n > 99 ? '99+' : n; });
    var ln = $('#lencanaNotif'); if (ln) ln.innerHTML = b.notif_belum ? '<span class="lencana-angka">' + (b.notif_belum > 9 ? '9+' : b.notif_belum) + '</span>' : '';
  },
  segarkanBadge: debounce(function (paksa) { if (!Sesi.token()) return; Q('auth.boot', {}, { paksa: !!paksa }).then(function (b) { if (b) { Sesi.terapkanBoot(b); Aplikasi.gambarBadge(); Aplikasi.gambarAvatar(); } }).catch(function () { }); }, 400),
  pasangCariGlobal: function () {
    var inp = $('#cariGlobal'), out = $('#hasilCari'); if (!inp) return;
    addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); inp.focus(); } });
    inp.addEventListener('focus', function () { Data.prefetch([['klien.list', {}]].concat(Sesi.adalahSuper() ? [['brankas.list', {}], ['arsi.list', {}]] : []), true); });
    inp.addEventListener('blur', function () { setTimeout(function () { out.hidden = true; }, 200); });
    inp.addEventListener('input', debounce(function () {
      var q = inp.value.trim().toLowerCase(); if (q.length < 2) { out.hidden = true; return; }
      var sup = Sesi.adalahSuper();
      Promise.all([Q('klien.list'), sup ? Q('brankas.list') : null, sup ? Q('arsi.list') : null]).then(function (r) {
        var hasil = [], cocok = function (s) { return String(s || '').toLowerCase().indexOf(q) > -1; };
        r[0].lisensi.forEach(function (l) { if (cocok(l.klien) || cocok(l.email) || cocok(l.kunci)) hasil.push(['#/lisensi/' + l.id, l.klien, l.app + ' · ' + l.kunci]); });
        if (r[1]) { r[1].email.forEach(function (e) { if (cocok(e.email)) hasil.push(['#/kredensial?cari=' + encodeURIComponent(e.email), e.email, 'Email induk']); }); r[1].layanan.forEach(function (l) { if (cocok(l.nama)) hasil.push(['#/kredensial?cari=' + encodeURIComponent(l.nama), l.nama, 'Layanan']); }); }
        if (r[2]) r[2].aplikasi.forEach(function (a) { if (cocok(a.nama)) hasil.push(['#/arsitektur', a.nama, 'Aplikasi']); });
        out.innerHTML = hasil.length ? hasil.slice(0, 8).map(function (x) { return h`<a href="${x[0]}"><b>${x[1]}</b><div class="redup kecil">${x[2]}</div></a>`.__raw; }).join('') : '<div class="redup" style="padding:12px">Tidak ditemukan.</div>';
        out.hidden = false;
      }).catch(galat);
    }, 150));
  }
};
Aplikasi.aksi.keluar = function () { Sesi.keluar('Anda sudah keluar.'); };
Aplikasi.aksi.ciutkan = function () { var t = $('#tata'); t.classList.toggle('ciut'); try { localStorage.setItem('apm_ciut', t.classList.contains('ciut') ? '1' : '0'); } catch (e) { } };
Aplikasi.aksi.efek = function (t) { Efek.setMode(t.dataset.m); $$('[data-aksi="efek"]').forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.m === t.dataset.m); }); toast('Efek tampilan: ' + t.textContent.trim(), 'sukses'); };
Aplikasi.aksi.lainnya = function () {
  var bawah = Aplikasi.menuBawah();
  var m = lembar({ judul: 'Menu Lainnya', alis: 'Navigasi', isi: h`<div>${Aplikasi.menu().filter(function (x) { return bawah.indexOf(x.id) < 0; }).map(function (x) { return h`<a class="item" href="#/${x.id}" data-tutup>${ikon(x.ik)}<span class="isi-penuh">${x.label}</span>${ikon('kanan', 'k')}</a>`; })}
    <button class="item" style="width:100%;margin-top:10px" data-aksi="keluar">${ikon('keluar')}<span class="isi-penuh" style="text-align:left">Keluar</span></button></div>`, aksi: { keluar: function () { m.tutup(); Sesi.keluar('Anda sudah keluar.'); } } });
};
Aplikasi.aksi.notif = function () {
  var ada = $('.panel-notif'); if (ada) { ada.remove(); return; }
  var p = document.createElement('div'); p.className = 'panel-notif kaca pekat'; p.innerHTML = '<div class="kerangka" style="height:120px"></div>'; document.body.appendChild(p);
  var tutup = function (e) { if (!p.contains(e.target) && !e.target.closest('[data-aksi="notif"]')) { p.remove(); document.removeEventListener('click', tutup); } };
  setTimeout(function () { document.addEventListener('click', tutup); }, 0);
  Q('notif.list', {}, { paksa: true }).then(function (d) {
    p.innerHTML = h`<div class="baris antara" style="margin-bottom:12px"><b class="judul-kartu">Notifikasi</b><span class="redup kecil">${d.daftar.length} terbaru</span></div>
      ${d.daftar.length ? d.daftar.map(function (n) { var baru = n.waktu > d.baca; return h`<a class="item" href="${n.tautan || '#/dashboard'}" style="${baru ? 'border-color:rgba(34,229,238,.4)' : ''}">${ikon({ bayar: 'bayar', lisensi: 'kunci', keamanan: 'perisai', email: 'surat', admin: 'admin', layanan: 'jam' }[n.jenis] || 'lonceng')}<div class="isi-penuh"><div class="judul-item">${n.judul}</div><div class="sub">${n.isi}</div><div class="sub cyan">${relatif(n.waktu)}</div></div>${baru ? raw('<span class="titik cyan"></span>') : ''}</a>`; }) : kosong('lonceng', 'Belum ada notifikasi', 'Kejadian penting akan muncul di sini.')}`.__raw;
    p.addEventListener('click', function (e) { if (e.target.closest('a')) p.remove(); });
    if (d.daftar.some(function (n) { return n.waktu > d.baca; })) T('notif.baca', {}, { diam: true, tanpaInvalidasi: true }).then(function () { Sesi.boot.notif_belum = 0; Aplikasi.gambarBadge(); }).catch(function () { });
  }).catch(function (e) { p.remove(); galat(e); });
};

function kepala(alis, judul, aksen, kanan) { return h`<div class="kepala"><div><div class="alis">${alis}</div><h1 class="judul">${judul} <em>${aksen}</em></h1></div>${kanan ? h`<div class="baris bungkus">${kanan}</div>` : ''}</div>`; }
function kembali(href) { return h`<a class="tombol-bulat" href="${href}" aria-label="Kembali" style="margin-bottom:14px">${ikon('kembali')}</a>`; }

// ============================================================
// DASHBOARD
// ============================================================
function grafikSvg(data) {
  var W = 600, H = 170, maks = Math.max(1, Math.max.apply(null, data.map(function (d) { return d.nilai; }))) * 1.15;
  var pts = data.map(function (d, i) { return [i * W / (data.length - 1), H - (d.nilai / maks) * H]; });
  var garis = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  return raw('<svg viewBox="0 -6 ' + W + ' ' + (H + 12) + '" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gradG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22E5EE" stop-opacity=".35"/><stop offset="1" stop-color="#22E5EE" stop-opacity="0"/></linearGradient></defs>' +
    [.25, .5, .75].map(function (y) { return '<line x1="0" x2="' + W + '" y1="' + H * y + '" y2="' + H * y + '" stroke="rgba(94,234,240,.08)" stroke-dasharray="4 6"/>'; }).join('') +
    '<path class="isi-g" d="' + garis + ' L' + W + ' ' + H + ' L0 ' + H + 'Z"/><path class="garis-g" pathLength="1" style="--pjg:1" vector-effect="non-scaling-stroke" d="' + garis + '"/>' +
    '<circle cx="' + pts[pts.length - 1][0] + '" cy="' + pts[pts.length - 1][1] + '" r="6" fill="#22E5EE" style="filter:drop-shadow(0 0 6px #22E5EE)"/></svg>');
}
Router.daftar('dashboard', {
  judul: 'Dashboard', kerangka: 'kartu',
  muat: function () { return [['dash.data', {}]]; },
  render: function (ctx) {
    return ambilHal(ctx).then(function (r) {
      var d = r[0], k = d.kartu, sup = Sesi.adalahSuper(), m = Efek.mode();
      var naik = sup && k.pendapatan_lalu ? Math.round((k.pendapatan - k.pendapatan_lalu) / k.pendapatan_lalu * 1000) / 10 : null;
      ctx.el.innerHTML = h`<div class="kepala"><div><div class="alis">Ringkasan operasional</div><h1 class="judul">Dashboard <em>Utama</em></h1><div class="redup kecil" style="margin-top:4px">Halo, ${Sesi.boot.me.nama} · ${tgl(hariIni(), true)} · WIB</div></div>
          <div class="chips kaca" style="padding:5px;border-radius:99px" role="group" aria-label="Efek tampilan">${[['kubus', 'Kubus 3D'], ['aurora', 'Aurora'], ['partikel', 'Partikel'], ['tenang', 'Tenang']].map(function (x) { return h`<button class="chip" data-aksi="efek" data-m="${x[0]}" aria-pressed="${m === x[0]}">${x[1]}</button>`; })}</div></div>
        <div class="grid g-kartu masuk">
          <a class="kaca stat tilt" href="#/klien"><div class="baris antara redup">Klien ${ikon('klien')}</div><div class="angka" data-hitung="${k.klien}">0</div><div class="kecil hijau">+${k.klien_baru} bulan ini</div></a>
          <a class="kaca stat tilt" href="#/klien?f=active"><div class="baris antara redup">Lisensi aktif ${ikon('cekbulat')}</div><div class="angka cyan" data-hitung="${k.aktif}">0</div><div class="kecil redup">1-Device / 1-Email</div></a>
          <a class="kaca stat tilt ${k.pending ? 'sorot' : ''}" href="#/klien?f=pending"><div class="baris antara redup">Menunggu persetujuan <span class="kuning">${ikon('jamPasir')}</span></div><div class="angka kuning" data-hitung="${k.pending}">0</div><div class="kecil kuning">${k.tunggu_bayar} bukti bayar perlu dicek</div></a>
          ${sup ? h`<a class="kaca stat tilt" href="#/pembayaran?f=terverifikasi"><div class="baris antara redup">Pendapatan bulan ini ${ikon('uang')}</div><div class="angka" style="font-size:24px" data-hitung="${k.pendapatan}" data-fmt="rp">Rp 0</div><div class="kecil ${naik === null ? 'redup' : naik >= 0 ? 'hijau' : 'merah'}">${naik === null ? 'Tahun ini ' + rpRingkas(k.pendapatan_tahun) : (naik >= 0 ? '+' : '') + naik.toLocaleString('id-ID') + '% dibanding bulan lalu'}</div></a>`
            : h`<a class="kaca stat tilt" href="#/pembayaran"><div class="baris antara redup">Pembayaran menunggu ${ikon('bayar')}</div><div class="angka" data-hitung="${k.tunggu_bayar}">0</div><div class="kecil redup">Ajukan verifikasi</div></a>`}
        </div>
        <div class="grid g-lebar masuk" style="margin-top:14px">
          <section class="kaca pekat grafik"><div class="baris antara"><div><h2 class="judul-kartu">${sup ? 'Tren Pendapatan (Rupiah)' : 'Klien Baru per Bulan'}</h2><div class="redup kecil">6 bulan terakhir</div></div><span class="lencana cyan">${BULAN[Number(d.grafik[0].bulan.slice(5)) - 1]} – ${BULAN[Number(d.grafik[5].bulan.slice(5)) - 1]} ${d.grafik[5].bulan.slice(0, 4)}</span></div>
            <div style="margin-top:18px">${grafikSvg(d.grafik)}</div><div class="bulan">${d.grafik.map(function (g) { return h`<span title="${sup ? rp(g.nilai) : g.nilai + ' klien'}">${BULAN[Number(g.bulan.slice(5)) - 1]}</span>`; })}</div></section>
          <section class="kaca pekat"><div class="baris antara" style="margin-bottom:14px"><h2 class="judul-kartu">Perlu perhatian</h2>${d.perhatian.length ? h`<span class="lencana merah">${d.perhatian.length} item</span>` : ''}</div>
            ${d.perhatian.length ? d.perhatian.map(function (p) { return h`<a class="item" href="${p.tautan}"><div class="isi-penuh"><div class="judul-item potong">${p.judul}</div><div class="sub potong">${p.sub}</div></div><span class="lencana ${p.warna === 'bahaya' ? 'merah' : 'kuning'}">${p.label}</span></a>`; }) : kosong('cekbulat', 'Semua beres', 'Tidak ada yang perlu ditindaklanjuti.')}</section>
        </div>
        ${sup ? h`<section class="kaca pekat masuk" style="margin-top:14px;padding:0"><div class="baris antara" style="padding:18px 20px 6px"><h2 class="judul-kartu">Aktivitas Terbaru</h2><a href="#/audit" class="kecil">Lihat semua log →</a></div>
          ${d.aktivitas.length ? h`<table class="tabel"><thead><tr><th>Pelaku</th><th>Aksi</th><th>Target</th><th>Waktu</th></tr></thead><tbody>${d.aktivitas.map(function (a) { return h`<tr><td>${a.pelaku}</td><td><span class="lencana ${/rahasia|blokir|hapus|terkunci/.test(a.aksi) ? 'kuning' : 'cyan'}">${labelAksi(a.aksi)}</span></td><td class="redup potong" style="max-width:220px">${a.target}</td><td class="redup">${relatif(a.waktu)}</td></tr>`; })}</tbody></table>` : h`<div style="padding:0 20px 20px">${kosong('audit', 'Belum ada aktivitas', 'Aktivitas akan tercatat otomatis.')}</div>`}</section>` : ''}`.__raw;
    });
  }
});
function labelAksi(a) {
  var m = { 'rahasia:lihat': 'Lihat rahasia', 'rahasia:salin': 'Salin rahasia', 'login:admin': 'Masuk admin', 'login:klien': 'Masuk klien', 'login:terkunci': 'Akun terkunci', 'lisensi:setujui': 'Setujui lisensi', 'lisensi:tolak': 'Tolak lisensi', 'lisensi:blokir': 'Blokir lisensi', 'lisensi:tangguhkan': 'Tangguhkan', 'lisensi:aktifkan': 'Aktifkan', 'lisensi:reset_perangkat': 'Reset perangkat', 'lisensi:perpanjang': 'Perpanjang', 'lisensi:ganti_kunci': 'Ganti kunci', 'lisensi:ajukan': 'Ajukan lisensi', 'lisensi:minta_reset': 'Minta reset', 'bayar:verifikasi': 'Verifikasi bayar', 'bayar:tolak': 'Tolak bayar', 'bayar:ajukan': 'Ajukan verifikasi', 'bayar:catat': 'Catat bayar', 'admin:undang': 'Undang admin', 'pengaturan:ubah': 'Ubah pengaturan', 'klien:tambah': 'Tambah klien', 'klien:ubah': 'Ubah klien', 'klien:impor': 'Impor klien', 'email:tambah': 'Tambah email', 'email:ubah': 'Ubah email', 'layanan:tambah': 'Tambah layanan', 'layanan:ubah': 'Ubah layanan', 'brankas:siapkan': 'Siapkan brankas', 'profil:ganti_sandi': 'Ganti sandi' }[a];
  return m || a.replace(':', ' · ').replace(/_/g, ' ');
}

// ============================================================
// BRANKAS KREDENSIAL
// ============================================================
var KAT = { ai: 'AI', server: 'Server', database: 'Database', domain: 'Domain', lainnya: 'Lainnya' };
var SARAN_LAYANAN = ['Supabase', 'Vercel', 'GitHub', 'Firebase', 'Netlify', 'Cloudflare', 'Google Apps Script', 'Claude API', 'OpenRouter', 'Google Gemini', 'OpenAI', 'Hostinger', 'Namecheap', 'Fonnte', 'Telegram Bot'];
function heks(l) { var lg = logoMerek(l.nama); return h`<button class="heks" data-aksi="detailLayanan" data-id="${l.id}"><span class="bentuk">${lg || h`<span class="huruf cyan">${inisial(l.nama)}</span>`}<span class="titik ${l.kesehatan === 'hijau' ? 'hijau' : l.kesehatan === 'kuning' ? 'kuning' : 'merah'}" title="${{ hijau: 'Aman', kuning: 'Perhatian', merah: 'Bermasalah' }[l.kesehatan]}"></span></span><span class="potong" style="max-width:100%">${l.nama}</span></button>`; }
function pastikanBrankasTerbuka(status) {
  if (Brankas.terbuka()) return Promise.resolve();
  if (!status.siap) return Promise.reject(new ApiError('VALIDATION', 'Buat Frasa Brankas terlebih dahulu.'));
  return new Promise(function (ok, gagal) {
    var berhasil = false;
    var m = lembar({ judul: 'Buka Brankas', alis: 'Frasa brankas', sub: 'Frasa hanya disimpan di memori tab ini dan terkunci otomatis setelah 15 menit tidak dipakai.', isi: h`<form data-form="buka"><div class="grup ikon-medan">${ikon('gembok')}<input class="medan" type="password" name="frasa" placeholder="Frasa brankas" autocomplete="off" required></div><button class="tombol penuh">${ikon('gembokbuka')} Buka</button></form>`,
      form: { buka: function (d) { return Brankas.buka(d.frasa, status).then(function () { berhasil = true; m.tutup(); toast('Brankas terbuka.', 'sukses'); ok(); }); } },
      saatTutup: function () { if (!berhasil) gagal(new ApiError('BATAL', 'Brankas tetap terkunci.')); } });
  });
}
function cekKekuatan(s) { var n = 0; if (s.length >= 12) n++; if (s.length >= 16) n++; if (/[a-z]/.test(s) && /[A-Z]/.test(s)) n++; if (/\d/.test(s)) n++; if (/[^A-Za-z0-9]/.test(s)) n++; return n; }
function pasangMeter(el) { $$('input[data-meter]', el).forEach(function (i) { var bar = $('#' + i.dataset.meter + ' i', el); i.addEventListener('input', function () { var n = cekKekuatan(i.value); bar.style.width = n * 20 + '%'; bar.style.background = n <= 2 ? 'var(--bahaya)' : n <= 3 ? 'var(--waspada)' : 'var(--sukses)'; }); }); }
Router.daftar('kredensial', {
  judul: 'Brankas Kredensial', akses: 'super', kerangka: 'tabel',
  muat: function () { return [['brankas.list', {}], ['brankas.status', {}]]; },
  render: function (ctx) {
    var self = this;
    return ambilHal(ctx).then(function (r) {
      self.d = r[0]; self.st = r[1]; HST.kred = HST.kred || { f: 'semua', cari: ctx.q.cari || '' }; if (ctx.q.cari) HST.kred.cari = ctx.q.cari;
      var st = r[1];
      ctx.el.innerHTML = h`${kepala('Modul keamanan AES-256', 'Brankas', 'Kredensial', h`<button class="tombol kaca2" data-aksi="kunciBrankas">${ikon(Brankas.terbuka() ? 'gembokbuka' : 'gembok')} ${Brankas.terbuka() ? 'Terbuka' : 'Terkunci'}</button><button class="tombol" data-aksi="tambah">${ikon('tambah')} Tambah</button>`)}
        ${!st.siap ? h`<section class="kaca sorot masuk" style="margin-bottom:14px"><div class="baris atas">${ikon('perisai', 'b')}<div class="isi-penuh"><h2 class="judul-kartu">Buat Frasa Brankas dulu</h2><p class="redup" style="margin:6px 0 14px">Sandi dan API key dienkripsi di perangkat Anda dengan frasa ini sebelum dikirim. Google Sheets hanya menyimpan teks terenkripsi. <b class="kuning">Frasa tidak bisa dipulihkan</b>, jadi simpan di tempat aman (misalnya password manager).</p><button class="tombol" data-aksi="buatFrasa">${ikon('kunci')} Buat Frasa Brankas</button></div></div></section>` : ''}
        <section class="kaca masuk"><div class="baris antara" style="margin-bottom:18px"><h2 class="judul-kartu">Layanan Infrastruktur</h2><span class="redup kecil">${self.d.layanan.length} layanan</span></div>
          ${self.d.layanan.length ? h`<div class="heks-grid">${self.d.layanan.slice(0, 12).map(heks)}</div>` : kosong('server', 'Belum ada layanan', 'Tambahkan Supabase, Vercel, GitHub, atau akun AI Anda.')}</section>
        <div style="margin:16px 0 10px" class="ikon-medan">${ikon('cari')}<input class="medan" data-cari placeholder="Cari layanan, email induk, atau kategori…" value="${HST.kred.cari}" aria-label="Cari"></div>
        <div class="chips" style="margin-bottom:14px">${[['semua', 'Semua'], ['ai', 'AI'], ['serverdb', 'Server & DB'], ['domain', 'Domain'], ['masalah', 'Bermasalah']].map(function (x) { return h`<button class="chip" data-aksi="filter" data-f="${x[0]}" aria-pressed="${HST.kred.f === x[0]}">${x[1]}</button>`; })}</div>
        <h2 class="judul-kartu" style="margin-bottom:10px">Daftar Email Induk</h2><div id="daftarEmail"></div>`.__raw;
      self.gambarDaftar(ctx.el);
    });
  },
  gambarDaftar: function (root) {
    var d = this.d, s = HST.kred, q = s.cari.toLowerCase(), el = $('#daftarEmail', root || document); if (!el) return;
    var cocokL = function (l) { var f = s.f === 'semua' || (s.f === 'ai' && l.kategori === 'ai') || (s.f === 'serverdb' && (l.kategori === 'server' || l.kategori === 'database')) || (s.f === 'domain' && l.kategori === 'domain') || (s.f === 'masalah' && l.kesehatan !== 'hijau'); return f && (!q || (l.nama + ' ' + KAT[l.kategori]).toLowerCase().indexOf(q) > -1); };
    var daftar = d.email.map(function (e) { var ls = d.layanan.filter(function (l) { return l.email_id === e.id; }); var cocokE = !q || e.email.indexOf(q) > -1; var lsT = ls.filter(cocokL); var tampil = (cocokE && (s.f === 'semua' || (s.f === 'masalah' && e.status !== 'aktif'))) || lsT.length; return tampil ? { e: e, ls: cocokE && s.f === 'semua' ? ls : lsT } : null; }).filter(Boolean);
    el.innerHTML = (daftar.length ? h`<div class="masuk">${daftar.map(function (x) {
      var e = x.e; return h`<section class="kaca pekat" style="margin-bottom:12px"><div class="baris antara atas"><div class="isi-penuh"><div class="judul-item potong" style="font-size:16px">${e.email}</div><div class="sub">${e.jumlah_layanan} layanan${e.pemulihan ? ' · pemulihan ' + e.pemulihan : ''}</div></div>${lencanaStatus(e.status, 'email')}</div>
        ${e.terdampak.length && e.status !== 'aktif' ? h`<div class="item" style="margin-top:12px;border-color:rgba(248,113,113,.4)">${ikon('awas')}<div class="sub">Aplikasi terdampak: <b class="merah">${e.terdampak.join(', ')}</b></div></div>` : ''}
        <div class="baris antara" style="margin-top:12px"><span class="mono redup">••••••••••</span><div class="baris"><button class="tombol kecil kaca2" data-aksi="editEmail" data-id="${e.id}" aria-label="Ubah">${ikon('edit', 'k')}</button><button class="tombol kecil" data-aksi="lihat" data-jenis="email" data-id="${e.id}">${ikon('mata', 'k')} Lihat</button></div></div>
        ${x.ls.map(function (l) { return h`<div class="pisah" style="margin:12px 0"></div><div class="baris"><span style="width:28px;display:grid;place-items:center">${logoMerek(l.nama) || ikon({ ai: 'ai', server: 'server', database: 'db', domain: 'globe' }[l.kategori] || 'kunci')}</span><button class="isi-penuh" style="text-align:left" data-aksi="detailLayanan" data-id="${l.id}"><div class="judul-item potong">${l.nama} <span class="titik ${l.kesehatan === 'hijau' ? 'hijau' : l.kesehatan === 'kuning' ? 'kuning' : 'merah'}" style="margin-left:4px"></span></div><div class="sub potong">${KAT[l.kategori]}${l.paket ? ' · ' + l.paket : ''}${l.jatuh_tempo ? ' · jatuh tempo ' + tgl(l.jatuh_tempo) : ''}${l.kuota ? ' · kuota ' + l.kuota : ''}</div></button><button class="tombol kecil" data-aksi="lihat" data-jenis="layanan" data-id="${l.id}">${ikon('mata', 'k')}</button></div>`; })}</section>`;
    })}</div>` : kosong('cari', this.d.email.length ? 'Tidak ada yang cocok' : 'Brankas masih kosong', this.d.email.length ? 'Ubah kata kunci atau filter.' : 'Mulai dengan menambahkan email induk.')).__raw;
  },
  cari: debounce(function (v) { HST.kred.cari = v; Halaman.kredensial.gambarDaftar(); }, 120),
  aksi: {
    filter: function (t) { HST.kred.f = t.dataset.f; $$('[data-aksi="filter"]').forEach(function (c) { c.setAttribute('aria-pressed', c === t); }); Halaman.kredensial.gambarDaftar(); },
    kunciBrankas: function () { if (Brankas.terbuka()) { Brankas.kunci(); toast('Brankas dikunci.', 'sukses'); Router.segarkanDiam(); } else return pastikanBrankasTerbuka(Halaman.kredensial.st).then(function () { Router.segarkanDiam(); }, function () { }); },
    buatFrasa: function () {
      var m = lembar({ judul: 'Buat Frasa Brankas', alis: 'Sekali seumur brankas', isi: h`<form data-form="frasa"><p class="redup" style="margin-bottom:14px">Minimal 12 karakter. Gunakan kalimat yang mudah Anda ingat tetapi sulit ditebak, misalnya 4 kata acak.</p>
        <div class="grup"><label class="lbl">Frasa brankas</label><input class="medan" type="password" name="frasa" data-meter="mFrasa" minlength="12" required autocomplete="new-password"><div class="meter" id="mFrasa"><i></i></div></div>
        <div class="grup"><label class="lbl">Ulangi frasa</label><input class="medan" type="password" name="ulang" required autocomplete="new-password"></div>
        <div class="grup"><label class="lbl">Kode 2FA</label><input class="medan mono" name="kode" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></div>
        <label class="baris" style="margin-bottom:16px;gap:10px"><input type="checkbox" name="paham" required> <span class="kecil">Saya sudah menyimpan frasa ini. Jika hilang, isi brankas tidak bisa dibuka siapa pun.</span></label>
        <button class="tombol penuh">${ikon('perisai')} Simpan Frasa</button></form>`,
        saatBuka: pasangMeter,
        form: { frasa: function (d) {
          if (d.frasa.length < 12 || cekKekuatan(d.frasa) < 3) throw new ApiError('VALIDATION', 'Frasa terlalu lemah.', { frasa: 'Minimal 12 karakter, campur huruf besar/kecil/angka' });
          if (d.frasa !== d.ulang) throw new ApiError('VALIDATION', 'Frasa tidak sama.', { ulang: 'Tidak sama' });
          return Brankas.siapkan(d.frasa).then(function (x) { return simpan('brankas.siapkan', { salt: x.salt, cek: x.cek, kode: d.kode }, { pesan: 'Frasa brankas siap. Brankas terbuka.' }); }).then(function () { m.tutup(); }, function (e) { Brankas.kunci(); throw e; });
        } } });
    },
    tambah: function () { var m = lembar({ judul: 'Tambah ke Brankas', isi: h`<button class="item" style="width:100%" data-aksi="e">${ikon('surat')}<div class="isi-penuh" style="text-align:left"><div class="judul-item">Email induk</div><div class="sub">Akun Google / email yang jadi fondasi layanan</div></div></button><button class="item" style="width:100%" data-aksi="l" ${Halaman.kredensial.d.email.length ? '' : 'disabled'}>${ikon('server')}<div class="isi-penuh" style="text-align:left"><div class="judul-item">Layanan (AI, server, database)</div><div class="sub">${Halaman.kredensial.d.email.length ? 'API key, sandi, jatuh tempo, kuota' : 'Tambahkan email induk dulu'}</div></div></button>`, aksi: { e: function () { m.tutup(); formEmail(); }, l: function () { m.tutup(); formLayanan(); } } }); },
    editEmail: function (t) { formEmail(Halaman.kredensial.d.email.filter(function (e) { return e.id === t.dataset.id; })[0]); },
    detailLayanan: function (t) {
      var l = Halaman.kredensial.d.layanan.filter(function (x) { return x.id === t.dataset.id; })[0], e = Halaman.kredensial.d.email.filter(function (x) { return x.id === l.email_id; })[0] || {};
      var m = lembar({ judulRaw: esc(l.nama), alis: KAT[l.kategori], sub: e.email, isi: h`<div class="kaca pekat rapat" style="margin-bottom:14px">${[['Paket', l.paket || '-'], ['Jatuh tempo', l.jatuh_tempo ? tgl(l.jatuh_tempo, 1) : '-'], ['Kuota / kredit', l.kuota || '-'], ['Kesehatan', { hijau: 'Aman', kuning: 'Perlu perhatian', merah: 'Bermasalah' }[l.kesehatan]], ['Diubah', waktu(l.diubah)]].map(function (x) { return h`<div class="baris antara" style="padding:6px 0"><span class="redup">${x[0]}</span><b>${x[1]}</b></div>`; })}</div>
        <div class="grid g2"><button class="tombol" data-aksi="lihat">${ikon('mata')} Lihat rahasia</button><button class="tombol kaca2" data-aksi="ubah">${ikon('edit')} Ubah</button></div><button class="tombol bahaya penuh" style="margin-top:10px" data-aksi="hapus">${ikon('sampah')} Hapus layanan</button>`,
        aksi: { lihat: function () { m.tutup(); bukaRahasia('layanan', l.id, l.nama); }, ubah: function () { m.tutup(); formLayanan(l); },
          hapus: function () { m.tutup(); konfirmasi({ judul: 'Hapus ' + l.nama + '?', pesan: 'Rahasia dan koneksi ke aplikasi ikut terhapus. Tindakan ini tidak bisa dibatalkan.', ketik: 'HAPUS', kode: 1, bahaya: 1, ya: 'Hapus' }).then(function (d) { if (d) return simpan('brankas.hapus', { jenis: 'layanan', id: l.id, kode: d.kode }, { pesan: 'Layanan dihapus.' }); }).catch(galat); } } });
    },
    lihat: function (t) { var d = Halaman.kredensial.d, nama = t.dataset.jenis === 'email' ? d.email.filter(function (e) { return e.id === t.dataset.id; })[0].email : d.layanan.filter(function (l) { return l.id === t.dataset.id; })[0].nama; bukaRahasia(t.dataset.jenis, t.dataset.id, nama); }
  }
});
function formEmail(e) {
  e = e || {}; var st = Halaman.kredensial.st;
  var m = lembar({ judul: e.id ? 'Ubah Email Induk' : 'Tambah Email Induk', alis: 'Brankas', isi: h`<form data-form="s"><div class="grup"><label class="lbl">Email</label><input class="medan" type="email" name="email" value="${e.email || ''}" required></div>
    <div class="grup"><label class="lbl">Status</label><select class="medan" name="status">${[['aktif', 'Aktif'], ['limit', 'Terkena Limit'], ['suspended', 'Suspended'], ['nonaktif', 'Nonaktif']].map(function (x) { return h`<option value="${x[0]}" ${e.status === x[0] ? 'selected' : ''}>${x[1]}</option>`; })}</select></div>
    <div class="grup"><label class="lbl">Kata sandi ${e.id ? '(kosongkan bila tidak diganti)' : ''}</label><input class="medan" type="password" name="sandi" autocomplete="new-password" ${e.id ? '' : 'required'}><div class="redup kecil" style="margin-top:4px">Dienkripsi AES-256-GCM di perangkat ini sebelum disimpan.</div></div>
    <div class="grup"><label class="lbl">Email / nomor pemulihan</label><input class="medan" name="pemulihan" value="${e.pemulihan || ''}" placeholder="Tidak dienkripsi"></div>
    <div class="grup"><label class="lbl">Catatan</label><textarea class="medan" name="catatan" placeholder="Jangan tulis sandi di sini">${e.catatan || ''}</textarea></div>
    <button class="tombol penuh">${ikon('perisai')} Simpan ke Brankas</button></form>`,
    form: { s: function (d) { var p = Promise.resolve(); if (d.sandi) p = pastikanBrankasTerbuka(st).then(function () { return Brankas.enkripsi(d.sandi); }).then(function (c) { d.cipher = c; }); return p.then(function () { delete d.sandi; d.id = e.id; return simpan('brankas.simpanEmail', d, { pesan: 'Email induk tersimpan.' }); }).then(function () { m.tutup(); }); } } });
}
function formLayanan(l) {
  l = l || {}; var B = Halaman.kredensial, st = B.st;
  var m = lembar({ judul: l.id ? 'Ubah Layanan' : 'Tambah Layanan', alis: 'Brankas', isi: h`<form data-form="s"><div class="grup"><label class="lbl">Email induk</label><select class="medan" name="email_id" required>${B.d.email.map(function (e) { return h`<option value="${e.id}" ${l.email_id === e.id ? 'selected' : ''}>${e.email}</option>`; })}</select></div>
    <div class="grup"><label class="lbl">Nama layanan</label><input class="medan" name="nama" list="saranL" value="${l.nama || ''}" placeholder="Contoh: OpenRouter API" required><datalist id="saranL">${SARAN_LAYANAN.map(function (s) { return h`<option value="${s}">`; })}</datalist></div>
    <div class="grid g2"><div class="grup"><label class="lbl">Kategori</label><select class="medan" name="kategori">${Object.keys(KAT).map(function (k) { return h`<option value="${k}" ${l.kategori === k ? 'selected' : ''}>${KAT[k]}</option>`; })}</select></div><div class="grup"><label class="lbl">Paket</label><input class="medan" name="paket" value="${l.paket || ''}" placeholder="Free / Pro"></div></div>
    <div class="grup"><label class="lbl">Secret key / API key ${l.id ? '(kosongkan bila tidak diganti)' : ''}</label><textarea class="medan mono" name="rahasia" placeholder="sk-or-v1-…" autocomplete="off" ${l.id ? '' : 'required'}></textarea><div class="redup kecil" style="margin-top:4px">Dienkripsi AES-256-GCM sebelum disimpan.</div></div>
    <div class="grid g2"><div class="grup"><label class="lbl">Tanggal jatuh tempo</label><input class="medan" type="date" name="jatuh_tempo" value="${l.jatuh_tempo || ''}"></div><div class="grup"><label class="lbl">Sisa kuota / kredit</label><input class="medan" name="kuota" value="${l.kuota || ''}" placeholder="88% atau $12"></div></div>
    <button class="tombol penuh">${ikon('perisai')} Simpan ke Brankas</button></form>`,
    form: { s: function (d) { var p = Promise.resolve(); if (d.rahasia) p = pastikanBrankasTerbuka(st).then(function () { return Brankas.enkripsi(d.rahasia); }).then(function (c) { d.cipher = c; }); return p.then(function () { delete d.rahasia; d.id = l.id; return simpan('brankas.simpanLayanan', d, { pesan: 'Layanan tersimpan.' }); }).then(function () { m.tutup(); }); } } });
}
/** Buka rahasia: frasa (sekali per sesi) + kode 2FA baru → dekripsi di browser, tampil 30 detik. */
function bukaRahasia(jenis, id, nama) {
  var st = Halaman.kredensial.st, it = null;
  pastikanBrankasTerbuka(st).then(function () {
    var m = lembar({ judul: 'Buka Rahasia', alis: 'Akses rahasia terenkripsi', judulRaw: 'BUKA <span class="aksen">RAHASIA</span>', sub: nama, saatTutup: function () { clearInterval(it); },
      isi: h`<form data-form="kode"><label class="lbl">Masukkan Kode 2FA</label><input class="medan mono" style="text-align:center;font-size:24px;letter-spacing:8px;height:58px;color:var(--aksen)" name="kode" inputmode="numeric" pattern="\\d{6}" maxlength="6" autocomplete="one-time-code" required placeholder="••••••"><button class="tombol penuh" style="margin-top:14px">${ikon('gembokbuka')} Buka Nilai Rahasia</button></form>`,
      form: { kode: function (d) {
        return T('brankas.buka', { jenis: jenis, id: id, kode: d.kode }, { tanpaInvalidasi: true }).then(function (r) { return Brankas.dekripsi(r.cipher); }).then(function (nilai) {
          m.isi(h`<div class="kaca pekat rapat"><div class="baris antara" style="margin-bottom:10px"><span class="alis cyan">Terbuka & tercatat di audit</span><span class="hitung-mundur">${ikon('jam', 'k')} <b id="mundur">30</b> dtk</span></div><div class="rahasia mono" id="nilaiR"></div></div><button class="tombol penuh" style="margin-top:14px" data-aksi="salin">${ikon('salin')} Salin</button>`);
          Efek.dekripsi($('#nilaiR', m.el), nilai);
          var n = 30; it = setInterval(function () { n--; var x = $('#mundur', m.el); if (x) x.textContent = n; if (n <= 0) { clearInterval(it); m.tutup(); toast('Rahasia disembunyikan kembali.', 'info'); } }, 1000);
          m.salin = nilai;
        });
      } },
      aksi: { salin: function (t) { salinTeks(m.salin).then(function () { t.innerHTML = ikon('cek').__raw + ' Tersalin'; T('brankas.salin', { jenis: jenis, id: id }, { diam: true, tanpaInvalidasi: true }).catch(function () { }); setTimeout(function () { salinTeks('').catch(function () { }); }, 30000); }, function () { toast('Tidak bisa menyalin otomatis. Tahan lalu salin manual.', 'galat'); }); } } });
  }).catch(function (e) { if (e.code !== 'BATAL') galat(e); });
}

// ============================================================
// PETA ARSITEKTUR
// ============================================================
Router.daftar('arsitektur', {
  judul: 'Peta Arsitektur', akses: 'super',
  muat: function () { return [['arsi.list', {}], ['brankas.list', {}]]; },
  render: function (ctx) {
    var self = this;
    return ambilHal(ctx).then(function (r) {
      var A = r[0], B = r[1]; self.A = A; self.B = B;
      var emailId = ctx.q.email || (B.email[0] || {}).id, em = B.email.filter(function (e) { return e.id === emailId; })[0];
      var lay = {}; B.layanan.forEach(function (l) { lay[l.id] = l; });
      var emailDari = {}; B.email.forEach(function (e) { emailDari[e.id] = e.email; });
      ctx.el.innerHTML = h`${kepala('Ketergantungan layanan', 'Peta', 'Sistem', h`<button class="tombol" data-aksi="app">${ikon('tambah')} Aplikasi</button>`)}
        ${B.email.length ? h`<div class="chips" style="margin-bottom:14px">${B.email.map(function (e) { return h`<a class="chip" href="#/arsitektur?email=${e.id}" aria-pressed="${e.id === emailId}" style="display:inline-flex;align-items:center">${e.email}</a>`; })}</div>` : ''}
        ${em ? h`<section class="kaca peta masuk"><div class="baris antara" style="margin-bottom:6px"><span class="redup">Email terpilih</span>${lencanaStatus(em.status, 'email')}</div>${petaSvg(em, B.layanan.filter(function (l) { return l.email_id === em.id; }), A)}
          ${em.status !== 'aktif' && em.terdampak.length ? h`<div class="item" style="border-color:rgba(248,113,113,.45)">${ikon('awas')}<div><b class="merah">Peringatan ketergantungan</b><div class="sub">Aplikasi terdampak: ${em.terdampak.join(', ')}</div></div></div>` : ''}</section>`
          : h`<section class="kaca">${kosong('peta', 'Belum ada email induk', 'Tambahkan email induk dan layanannya di Brankas Kredensial.', h`<a class="tombol" style="margin-top:14px" href="#/kredensial">Buka Brankas</a>`)}</section>`}
        <h2 class="judul-kartu" style="margin:20px 0 10px">Daftar Proyek Aplikasi</h2>
        <div class="grid g-form masuk">${A.aplikasi.length ? A.aplikasi.map(function (a) {
          var kon = A.koneksi.filter(function (k) { return k.app_id === a.id; });
          return h`<section class="kaca pekat tilt"><div class="baris antara atas"><div class="isi-penuh"><div class="judul-kartu potong">${a.nama} ${a.versi ? h`<span class="redup kecil">v${a.versi}</span>` : ''}</div><div class="sub redup kecil potong">${a.tipe}${a.url ? ' · ' + a.url.replace(/^https?:\/\//, '') : ''}</div></div>${lencanaStatus(a.status)}</div>
            <div style="margin-top:12px">${kon.length ? kon.map(function (k) { var l = lay[k.layanan_id] || {}; return h`<div class="baris" style="padding:5px 0"><span style="width:22px">${logoMerek(l.nama) || ikon('server', 'k')}</span><div class="isi-penuh potong kecil"><b>${k.peran}</b> · ${l.nama || '?'} <span class="redup">(${emailDari[l.email_id] || '-'})</span></div><button class="tombol-bulat" style="width:30px;height:30px" data-aksi="putus" data-id="${k.id}" aria-label="Putuskan">${ikon('putus', 'k')}</button></div>`; }) : h`<div class="redup kecil">Belum terhubung ke layanan apa pun.</div>`}</div>
            <div class="baris" style="margin-top:12px"><button class="tombol kecil" data-aksi="hubung" data-id="${a.id}">${ikon('tautan', 'k')} Hubungkan</button><button class="tombol kecil kaca2" data-aksi="app" data-id="${a.id}">${ikon('edit', 'k')} Ubah</button>${a.repo ? h`<a class="tombol kecil kaca2" href="${a.repo}" target="_blank" rel="noopener">Repo</a>` : ''}</div></section>`;
        }) : h`<section class="kaca">${kosong('app', 'Belum ada aplikasi', 'Catat aplikasi Anda lalu hubungkan ke layanan yang dipakainya.')}</section>`}</div>`.__raw;
    });
  },
  aksi: {
    app: function (t) {
      var a = Halaman.arsitektur.A.aplikasi.filter(function (x) { return x.id === t.dataset.id; })[0] || {};
      var m = lembar({ judul: a.id ? 'Ubah Aplikasi' : 'Tambah Aplikasi', alis: 'Proyek', isi: h`<form data-form="s"><div class="grup"><label class="lbl">Nama aplikasi</label><input class="medan" name="nama" value="${a.nama || ''}" required></div>
        <div class="grid g2"><div class="grup"><label class="lbl">Tipe</label><select class="medan" name="tipe">${['Web App', 'PWA', 'Mobile App', 'Google Apps Script', 'AI Mini App'].map(function (x) { return h`<option ${a.tipe === x ? 'selected' : ''}>${x}</option>`; })}</select></div><div class="grup"><label class="lbl">Versi</label><input class="medan" name="versi" value="${a.versi || ''}" placeholder="1.0"></div></div>
        <div class="grup"><label class="lbl">Status</label><select class="medan" name="status">${[['live', 'Live'], ['development', 'Development'], ['maintenance', 'Maintenance'], ['archived', 'Archived']].map(function (x) { return h`<option value="${x[0]}" ${a.status === x[0] ? 'selected' : ''}>${x[1]}</option>`; })}</select></div>
        <div class="grup"><label class="lbl">URL production</label><input class="medan" name="url" type="url" value="${a.url || ''}" placeholder="https://"></div>
        <div class="grup"><label class="lbl">Link repository</label><input class="medan" name="repo" type="url" value="${a.repo || ''}" placeholder="https://github.com/…"></div>
        <div class="grup"><label class="lbl">Catatan & riwayat versi</label><textarea class="medan" name="catatan">${a.catatan || ''}</textarea></div>
        <button class="tombol penuh">Simpan</button>${a.id ? h`<div class="redup kecil" style="margin-top:10px">ID aplikasi (untuk validasi lisensi): <span class="mono cyan">${a.id}</span></div>` : ''}</form>`,
        form: { s: function (d) { d.id = a.id; return simpan('arsi.simpanApp', d, { pesan: 'Aplikasi tersimpan.' }).then(function () { m.tutup(); }); } } });
    },
    hubung: function (t) {
      var B = Halaman.arsitektur.B, em = {}; B.email.forEach(function (e) { em[e.id] = e.email; });
      if (!B.layanan.length) return toast('Tambahkan layanan di Brankas Kredensial dulu.', 'galat');
      var m = lembar({ judul: 'Hubungkan Layanan', alis: 'Peta layanan', isi: h`<form data-form="s"><div class="grup"><label class="lbl">Layanan</label><select class="medan" name="layanan_id">${B.layanan.map(function (l) { return h`<option value="${l.id}">${l.nama} (${em[l.email_id]})</option>`; })}</select></div>
        <div class="grup"><label class="lbl">Peran di aplikasi</label><input class="medan" name="peran" list="peranL" placeholder="Database, Hosting, Backend, AI…" required><datalist id="peranL">${['Database', 'Hosting', 'Backend', 'AI', 'Autentikasi', 'Penyimpanan', 'Domain', 'Repository', 'Notifikasi'].map(function (x) { return h`<option value="${x}">`; })}</datalist></div><button class="tombol penuh">${ikon('tautan')} Hubungkan</button></form>`,
        form: { s: function (d) { d.app_id = t.dataset.id; return simpan('arsi.hubung', d, { pesan: 'Terhubung.' }).then(function () { m.tutup(); }); } } });
    },
    putus: function (t) { return konfirmasi({ judul: 'Putuskan koneksi?', pesan: 'Layanan tidak dihapus, hanya hubungannya dengan aplikasi ini.', ya: 'Putuskan', bahaya: 1 }).then(function (d) { if (d) return simpan('arsi.putus', { id: t.dataset.id }, { pesan: 'Koneksi diputus.' }); }); }
  }
});
function petaSvg(em, layanan, A) {
  var W = 640, H = 330, cx = W / 2, cy = H / 2, n = layanan.length, appSet = {}, out = '';
  var posL = layanan.map(function (l, i) { var s = -Math.PI / 2 + (i + .5) * 2 * Math.PI / Math.max(n, 1); return { l: l, x: cx + Math.cos(s) * 190, y: cy + Math.sin(s) * 108, s: s }; });
  posL.forEach(function (p) { A.koneksi.filter(function (k) { return k.layanan_id === p.l.id; }).forEach(function (k) { (appSet[k.app_id] = appSet[k.app_id] || []).push(p); }); });
  var apps = Object.keys(appSet), aNama = {}; A.aplikasi.forEach(function (a) { aNama[a.id] = a.nama; });
  var posA = apps.map(function (id, i) { var s = -Math.PI / 2 + (i + .5) * 2 * Math.PI / apps.length + .3; return { id: id, x: cx + Math.cos(s) * 280, y: cy + Math.sin(s) * 145 }; });
  var simpul = function (x, y, teks, kls, lg) { var w = Math.min(150, 26 + teks.length * 6.6) + (lg ? 22 : 0); return '<g class="simpul ' + kls + '"><rect x="' + (x - w / 2) + '" y="' + (y - 17) + '" width="' + w + '" height="34" rx="12"/>' + (lg ? '<svg x="' + (x - w / 2 + 10) + '" y="' + (y - 9) + '" width="18" height="18" viewBox="0 0 24 24">' + lg.__raw.replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>' : '') + '<text x="' + (x + (lg ? 11 : 0)) + '" y="' + (y + 4) + '" text-anchor="middle">' + esc(teks.length > 20 ? teks.slice(0, 19) + '…' : teks) + '</text></g>'; };
  posL.forEach(function (p) { out += '<line class="garis-p" x1="' + cx + '" y1="' + cy + '" x2="' + p.x + '" y2="' + p.y + '"/>'; });
  posA.forEach(function (a) { appSet[a.id].forEach(function (p) { out += '<line class="garis-p" style="stroke:rgba(52,211,153,.4)" x1="' + p.x + '" y1="' + p.y + '" x2="' + a.x + '" y2="' + a.y + '"/>'; }); });
  posL.forEach(function (p) { out += simpul(p.x, p.y, p.l.nama, '', logoMerek(p.l.nama)); });
  posA.forEach(function (a) { out += simpul(a.x, a.y, aNama[a.id] || '?', 'app'); });
  out += simpul(cx, cy, em.email, 'pusat');
  return raw('<svg viewBox="-20 -10 ' + (W + 40) + ' ' + (H + 20) + '" role="img" aria-label="Peta layanan ' + esc(em.email) + '">' + out + '</svg>' + (n ? '' : '<p class="redup kecil" style="text-align:center">Email ini belum punya layanan.</p>'));
}

// ============================================================
// KLIEN & LISENSI
// ============================================================
var FILTER_LIS = [['semua', 'Semua'], ['pending', 'Menunggu'], ['active', 'Aktif'], ['suspended', 'Ditangguhkan'], ['banned', 'Diblokir'], ['reset', 'Minta reset']];
Router.daftar('klien', {
  judul: 'Klien & Lisensi', kerangka: 'tabel',
  muat: function () { return [['klien.list', {}]]; },
  render: function (ctx) {
    var self = this;
    return ambilHal(ctx).then(function (r) {
      self.d = r[0]; HST.klien = HST.klien || { f: 'semua', cari: '', tab: 'lisensi' }; if (ctx.q.f) HST.klien.f = ctx.q.f;
      var s = HST.klien, sup = Sesi.adalahSuper();
      var hit = function (f) { return f === 'semua' ? self.d.lisensi.length : f === 'reset' ? self.d.lisensi.filter(function (l) { return l.minta_reset; }).length : self.d.lisensi.filter(function (l) { return l.status === f; }).length; };
      ctx.el.innerHTML = h`${kepala('Manajemen 1-Device / 1-Email', 'Klien &', 'Lisensi', h`${sup ? h`<button class="tombol kaca2" data-aksi="impor">${ikon('csv')} Impor</button><button class="tombol kaca2" data-aksi="ekspor">${ikon('unduh')} Ekspor</button>` : ''}<button class="tombol" data-aksi="tambah">${ikon('tambah')} Klien</button>`)}
        <div class="tab" data-pilih="${s.tab === 'klien' ? 1 : 0}" style="max-width:360px;margin-top:0"><span class="geser"></span><button data-aksi="tab" data-t="lisensi" aria-selected="${s.tab === 'lisensi'}">Lisensi (${self.d.lisensi.length})</button><button data-aksi="tab" data-t="klien" aria-selected="${s.tab === 'klien'}">Klien (${self.d.klien.length})</button></div>
        <div class="ikon-medan" style="margin-bottom:10px">${ikon('cari')}<input class="medan" data-cari placeholder="Cari nama klien, email, atau license key…" value="${s.cari}" aria-label="Cari"></div>
        ${s.tab === 'lisensi' ? h`<div class="chips" style="margin-bottom:14px">${FILTER_LIS.map(function (x) { var n = hit(x[0]); return h`<button class="chip" data-aksi="filter" data-f="${x[0]}" aria-pressed="${s.f === x[0]}">${x[1]} (${n})</button>`; })}</div>` : ''}
        <section class="kaca pekat" style="padding:6px 4px" id="daftarK"></section>`.__raw;
      self.gambar(ctx.el);
    });
  },
  gambar: function (root) {
    var d = this.d, s = HST.klien, q = s.cari.toLowerCase(), el = $('#daftarK', root || document); if (!el) return;
    var cocok = function (x) { return !q || [x.klien, x.nama, x.email, x.kunci, x.app, x.wa].join(' ').toLowerCase().indexOf(q) > -1; };
    if (s.tab === 'klien') {
      var kl = d.klien.filter(cocok);
      el.innerHTML = (kl.length ? h`<table class="tabel"><thead><tr><th>Klien</th><th>Kontak</th><th>Lisensi</th><th></th></tr></thead><tbody>${kl.map(function (k) { return h`<tr><td><b>${k.nama}</b><div class="redup kecil">${k.email}</div></td><td class="kecil">${k.wa || '-'}${k.telegram ? ' · ' + k.telegram : ''}</td><td>${k.jumlah_lisensi}</td><td style="text-align:right;white-space:nowrap"><button class="tombol kecil kaca2" data-aksi="ubahKlien" data-id="${k.id}">${ikon('edit', 'k')}</button> <button class="tombol kecil" data-aksi="ajukan" data-id="${k.id}">${ikon('tambah', 'k')} Lisensi</button></td></tr>`; })}</tbody></table>` : kosong('klien', 'Belum ada klien', 'Tambahkan klien pertama Anda.')).__raw;
      return;
    }
    var ls = d.lisensi.filter(function (l) { return (s.f === 'semua' || (s.f === 'reset' ? l.minta_reset : l.status === s.f)) && cocok(l); });
    el.innerHTML = (ls.length ? h`<table class="tabel"><thead><tr><th>Klien</th><th>Aplikasi</th><th>License key</th><th>Perangkat</th><th>Status</th></tr></thead><tbody>${ls.map(function (l) {
      return h`<tr style="cursor:pointer" data-aksi="buka" data-id="${l.id}" data-href="#/lisensi/${l.id}"><td><b>${l.klien}</b><div class="redup kecil">${l.email}</div></td><td>${l.app}${l.jenis === 'langganan' ? h`<div class="redup kecil">s/d ${tgl(l.berakhir)}</div>` : ''}</td><td class="mono cyan">${l.kunci}</td><td class="kecil ${l.minta_reset ? 'kuning' : 'redup'}">${l.minta_reset ? 'Minta reset' : l.terikat ? '1 perangkat terikat' : 'Belum terikat'}</td><td>${lencanaStatus(l.status)}</td></tr>`;
    })}</tbody></table>` : kosong('cari', d.lisensi.length ? 'Tidak ada yang cocok' : 'Belum ada lisensi', d.lisensi.length ? 'Ubah kata kunci atau filter.' : 'Tambahkan klien beserta lisensinya.')).__raw;
  },
  cari: debounce(function (v) { HST.klien.cari = v; Halaman.klien.gambar(); }, 120),
  aksi: {
    tab: function (t) { HST.klien.tab = t.dataset.t; Router.segarkanDiam(); },
    filter: function (t) { HST.klien.f = t.dataset.f; $$('[data-aksi="filter"]').forEach(function (c) { c.setAttribute('aria-pressed', c === t); }); Halaman.klien.gambar(); },
    buka: function (t) { location.hash = '#/lisensi/' + t.dataset.id; },
    tambah: function () { formKlien(); },
    ubahKlien: function (t) { formKlien(Halaman.klien.d.klien.filter(function (k) { return k.id === t.dataset.id; })[0]); },
    ajukan: function (t) { formLisensi(t.dataset.id); },
    ekspor: function () {
      var d = Halaman.klien.d;
      unduhCsv('lisensi-' + hariIni() + '.csv', [['nama', 'email', 'aplikasi', 'license_key', 'status', 'jenis', 'berakhir', 'perangkat_terikat', 'dibuat']].concat(d.lisensi.map(function (l) { return [l.klien, l.email, l.app, l.kunci, l.status, l.jenis, l.berakhir, l.terikat ? 'ya' : 'tidak', l.dibuat]; })));
      unduhCsv('klien-' + hariIni() + '.csv', [['nama', 'email', 'wa', 'telegram', 'catatan']].concat(d.klien.map(function (k) { return [k.nama, k.email, k.wa, k.telegram, k.catatan]; })));
      toast('2 berkas CSV diunduh.', 'sukses');
    },
    impor: function () {
      var baris = null;
      var m = lembar({ judul: 'Impor Klien dari CSV', alis: 'Aman diulang', isi: h`<p class="redup" style="margin-bottom:12px">Kolom: <span class="mono cyan">nama, email, wa, telegram, catatan</span>. Klien dengan email yang sudah ada akan diperbarui, bukan digandakan.</p>
        <label class="unggah" id="zonaCsv">${ikon('csv')}<b>Pilih berkas CSV</b><span class="kecil">Ekspor dari Excel/Google Sheets sebagai CSV</span><input type="file" accept=".csv,text/csv" hidden id="fileCsv"></label><div id="hasilCsv" style="margin-top:14px"></div>`,
        saatBuka: function (el) { $('#fileCsv', el).addEventListener('change', function (e) { var f = e.target.files[0]; if (!f) return; f.text().then(function (t) { baris = bacaCsv(t); if (!baris.length || !('email' in baris[0])) throw new ApiError('VALIDATION', 'Kolom "email" tidak ditemukan.'); return T('klien.impor', { baris: baris, coba: true }, { tanpaInvalidasi: true }); }).then(function (r) { $('#hasilCsv', el).innerHTML = h`<div class="kaca pekat rapat"><b>Hasil pemindaian ${baris.length} baris</b><div class="grid g3" style="margin:10px 0"><div><span class="angka hijau" style="font-size:22px">${r.tambah}</span><div class="kecil redup">baru</div></div><div><span class="angka cyan" style="font-size:22px">${r.ubah}</span><div class="kecil redup">diperbarui</div></div><div><span class="angka" style="font-size:22px">${r.lewati}</span><div class="kecil redup">dilewati</div></div></div>${r.salah.length ? h`<div class="kecil merah">Baris tidak valid: ${r.salah.slice(0, 10).join(', ')}</div>` : ''}</div><button class="tombol penuh" style="margin-top:12px" data-aksi="impor">${ikon('unggah')} Impor sekarang</button>`.__raw; }).catch(galat); }); },
        aksi: { impor: function (t) { t.classList.add('sibuk'); simpan('klien.impor', { baris: baris }).then(function (r) { m.tutup(); toast(r.tambah + ' klien baru, ' + r.ubah + ' diperbarui.', 'sukses'); }).catch(function (e) { t.classList.remove('sibuk'); galat(e); }); } } });
    }
  }
});
function opsiApp(apps, pilih) { return apps.map(function (a) { return h`<option value="${a.id}" ${pilih === a.id ? 'selected' : ''}>${a.nama}</option>`; }); }
function medanLisensi(apps) { return h`<div class="grup"><label class="lbl">Aplikasi</label><select class="medan" name="app_id">${apps.length ? '' : h`<option value="">— belum ada aplikasi —</option>`}${opsiApp(apps)}</select></div>
  <div class="grid g2"><div class="grup"><label class="lbl">Jenis</label><select class="medan" name="jenis" onchange="this.form.berakhir.closest('.grup').hidden=this.value!=='langganan'"><option value="lifetime">Sekali bayar (Lifetime)</option><option value="langganan">Berlangganan</option></select></div><div class="grup" hidden><label class="lbl">Berakhir</label><input class="medan" type="date" name="berakhir"></div></div>`; }
function formKlien(k) {
  k = k || {}; var apps = Halaman.klien.d.aplikasi;
  var m = lembar({ judul: k.id ? 'Ubah Klien' : 'Tambah Klien', alis: 'Data pelanggan', isi: h`<form data-form="s">
    <div class="grup"><label class="lbl">Nama lengkap / usaha</label><input class="medan" name="nama" value="${k.nama || ''}" required></div>
    <div class="grup"><label class="lbl">Email terdaftar</label><input class="medan" type="email" name="email" value="${k.email || ''}" required><div class="redup kecil" style="margin-top:4px">Dipakai untuk aktivasi 1-Device / 1-Email dan masuk Portal Klien.</div></div>
    <div class="grid g2"><div class="grup"><label class="lbl">WhatsApp</label><input class="medan" name="wa" inputmode="tel" value="${k.wa || ''}" placeholder="08…"></div><div class="grup"><label class="lbl">Telegram</label><input class="medan" name="telegram" value="${k.telegram || ''}" placeholder="@username"></div></div>
    <div class="grup"><label class="lbl">Catatan</label><textarea class="medan" name="catatan">${k.catatan || ''}</textarea></div>
    ${k.id ? '' : h`<div class="pisah"></div><label class="baris" style="margin-bottom:12px"><span class="saklar"><input type="checkbox" name="buat_lisensi" ${apps.length ? 'checked' : 'disabled'} onchange="document.getElementById('bagLis').hidden=!this.checked"><span></span></span> Buat lisensi sekarang (status Menunggu)</label><div id="bagLis" ${apps.length ? '' : 'hidden'}>${medanLisensi(apps)}</div>`}
    <button class="tombol penuh">Simpan</button></form>`,
    form: { s: function (d) { d.id = k.id; if (!d.buat_lisensi) delete d.app_id; return simpan('klien.simpan', d, { pesan: d.app_id ? 'Klien & lisensi dibuat. Menunggu persetujuan Super Admin.' : 'Klien tersimpan.' }).then(function () { m.tutup(); }); } } });
}
function formLisensi(klienId) {
  var apps = Halaman.klien.d.aplikasi; if (!apps.length) return toast('Belum ada aplikasi. Super Admin perlu menambahkannya di Peta Arsitektur.', 'galat');
  var m = lembar({ judul: 'Ajukan Lisensi', alis: 'Lisensi baru', isi: h`<form data-form="s">${medanLisensi(apps)}<button class="tombol penuh">Ajukan</button></form>`,
    form: { s: function (d) { d.klien_id = klienId; return simpan('lisensi.ajukan', d, { pesan: 'Lisensi diajukan.' }).then(function () { m.tutup(); }); } } });
}

// ---------- Detail lisensi ----------
Router.daftar('lisensi', {
  judul: 'Detail Lisensi', kerangka: 'tabel',
  muat: function (q, p) { return [['lisensi.detail', { id: p[0] }]]; },
  render: function (ctx) {
    var self = this;
    return ambilHal(ctx).then(function (r) {
      var d = self.d = r[0], l = d.lisensi, sup = Sesi.adalahSuper();
      var lunas = d.pembayaran.some(function (b) { return b.status === 'terverifikasi'; }), tunggu = d.pembayaran.some(function (b) { return b.status === 'menunggu' || b.status === 'diajukan'; });
      var langkah = [['Pembelian', 'Dibuat ' + tgl(l.dibuat) + ' · ' + (l.jenis === 'langganan' ? 'Berlangganan' : 'Lifetime'), true],
        ['Pembayaran', lunas ? 'Lunas' : tunggu ? 'Bukti menunggu verifikasi' : 'Belum ada pembayaran', lunas],
        ['Approval', l.status === 'pending' ? 'Menunggu persetujuan Super Admin' : l.status === 'rejected' ? 'Ditolak' : 'Disetujui', l.status !== 'pending' && l.status !== 'rejected'],
        ['Aktivasi', l.status === 'active' ? 'Aktif' + (l.aktif_pada ? ' sejak ' + tgl(l.aktif_pada) : '') : STATUS_LABEL[l.status], l.status === 'active'],
        ['Terikat perangkat', l.terikat ? 'Kunci 1-Device / 1-Email' + (l.info_perangkat ? ' · ' + l.info_perangkat : '') : 'Menunggu login pertama', l.terikat]];
      var kini = langkah.findIndex(function (x) { return !x[2]; });
      var tb = function (aksi, teks, kls) { return h`<button class="tombol ${kls || ''}" data-aksi="lis" data-a="${aksi}">${teks}</button>`; };
      ctx.el.innerHTML = h`${kembali('#/klien')}<h1 class="judul" style="margin-bottom:16px">Detail <em>Lisensi</em></h1>
        <div class="grid g-lebar masuk"><div class="tumpuk">
          <section class="kaca pekat"><div class="baris antara atas"><div class="isi-penuh"><h2 class="judul-kartu">${d.klien.nama}</h2><div class="redup kecil">${l.app} · ${d.klien.email}</div>${d.klien.wa ? h`<a class="kecil" href="https://wa.me/${'62' + String(d.klien.wa).slice(1)}" target="_blank" rel="noopener">WA ${d.klien.wa}</a>` : ''}</div>${lencanaStatus(l.status)}</div>
            <div class="pisah"></div>
            <div class="baris antara" style="padding:4px 0"><span class="redup">License key</span><button class="mono cyan" data-aksi="salinKunci" title="Salin">${l.kunci} ${ikon('salin', 'k')}</button></div>
            <div class="baris antara" style="padding:4px 0"><span class="redup">Perangkat terikat</span><span class="mono">${l.terikat ? (sup && l.perangkat ? l.perangkat.slice(0, 18) : '1 perangkat') : '—'}</span></div>
            <div class="baris antara" style="padding:4px 0"><span class="redup">Masa berlaku</span><span>${l.jenis === 'langganan' ? 's/d ' + tgl(l.berakhir, 1) : 'Lifetime'}</span></div>
            <div class="baris antara" style="padding:4px 0"><span class="redup">Reset perangkat</span><span>${l.reset_terpakai}/${d.batas_reset} tahun ini</span></div>
            ${l.minta_reset ? h`<div class="item" style="margin-top:10px;border-color:rgba(251,191,36,.5)">${ikon('hp')}<div class="isi-penuh"><b class="kuning">Klien meminta reset perangkat</b><div class="sub">${relatif(l.minta_reset)} · ${(d.riwayat.filter(function (x) { return x.kejadian === 'minta_reset'; })[0] || {}).alasan || ''}</div></div></div>` : ''}</section>
          <section class="kaca pekat"><h2 class="judul-kartu" style="margin-bottom:14px">Alur Lisensi</h2><div class="waktu">${langkah.map(function (x, i) { return h`<div class="langkah ${x[2] ? 'selesai' : i === kini ? 'kini' : ''}" style="--i:${i}"><span class="no">0${i + 1}</span><div><div class="judul-item">${x[0]}</div><div class="sub">${x[1]}</div></div></div>`; })}</div></section>
          ${sup ? h`<section class="kaca"><h2 class="judul-kartu" style="margin-bottom:12px">Kontrol Lisensi</h2><div class="grid g2">
            ${l.status === 'pending' ? [tb('setujui', 'Setujui', 'denyut'), tb('tolak', 'Tolak', 'kaca2')] : ''}
            ${l.status === 'active' ? tb('tangguhkan', 'Tangguhkan', 'waspada') : ''}${l.status === 'suspended' ? tb('aktifkan', 'Aktifkan lagi') : ''}
            ${l.terikat || l.minta_reset ? tb('reset_perangkat', 'Reset perangkat', 'kaca2') : ''}${l.minta_reset ? tb('tolak_reset', 'Tolak reset', 'kaca2') : ''}
            ${l.status !== 'banned' && l.status !== 'rejected' ? [tb('perpanjang', 'Perpanjang', 'kaca2'), tb('ganti_kunci', 'Ganti kunci', 'kaca2')] : ''}</div>
            ${l.status !== 'banned' ? h`<button class="tombol bahaya penuh" style="margin-top:10px" data-aksi="lis" data-a="blokir">${ikon('blokir')} Blokir permanen</button>` : ''}</section>`
            : h`<section class="kaca rapat redup kecil">${ikon('info', 'k')} Persetujuan, reset perangkat, dan pemblokiran dilakukan oleh Super Admin.</section>`}
        </div><div class="tumpuk">
          <section class="kaca pekat"><div class="baris antara" style="margin-bottom:10px"><h2 class="judul-kartu">Pembayaran</h2><button class="tombol kecil" data-aksi="catatBayar">${ikon('tambah', 'k')} Catat</button></div>
            ${d.pembayaran.length ? d.pembayaran.map(function (b) { return h`<a class="item" href="#/pembayaran?id=${b.id}"><div class="isi-penuh"><b>${rp(b.jumlah)}</b><div class="sub">${b.metode} · ${tgl(b.tanggal)}${b.invoice_no ? ' · ' + b.invoice_no : ''}</div></div>${lencanaStatus(b.status)}</a>`; }) : h`<div class="redup kecil">Belum ada pembayaran.</div>`}</section>
          <section class="kaca pekat"><h2 class="judul-kartu" style="margin-bottom:10px">Riwayat</h2>${d.riwayat.length ? d.riwayat.map(function (x) { return h`<div class="baris atas" style="padding:6px 0"><span class="titik cyan" style="margin-top:7px"></span><div><b>${labelAksi('lisensi:' + x.kejadian)}</b>${x.alasan ? h`<span class="redup"> · ${x.alasan}</span>` : ''}<div class="sub redup kecil">${x.oleh} · ${waktu(x.waktu)}</div></div></div>`; }) : h`<div class="redup kecil">Belum ada riwayat.</div>`}</section>
          ${sup && d.cek.length ? h`<section class="kaca pekat"><h2 class="judul-kartu" style="margin-bottom:10px">Percobaan Login Bermasalah</h2>${d.cek.map(function (c) { return h`<div class="baris antara" style="padding:5px 0"><span class="kecil">${waktu(c.waktu)}<div class="redup mono">${c.perangkat}</div></span><span class="lencana ${c.hasil === 'terikat' ? 'hijau' : 'merah'}">${{ device_mismatch: 'Perangkat lain', invalid: 'Tidak cocok', terikat: 'Terikat', expired: 'Kedaluwarsa' }[c.hasil] || c.hasil}</span></div>`; })}</section>` : ''}
        </div></div>`.__raw;
    });
  },
  aksi: {
    salinKunci: function () { salinTeks(Halaman.lisensi.d.lisensi.kunci).then(function () { toast('License key disalin.', 'sukses'); }); },
    catatBayar: function () { formCatatBayar(Halaman.lisensi.d.lisensi.id); },
    lis: function (t) {
      var l = Halaman.lisensi.d.lisensi, a = t.dataset.a, d = Halaman.lisensi.d;
      var o = { setujui: { judul: 'Setujui lisensi?', pesan: 'Lisensi aktif dan klien menerima email berisi license key.', ya: 'Setujui' },
        tolak: { judul: 'Tolak lisensi?', pesan: 'Klien tidak bisa memakai lisensi ini.', alasan: 1, alasanWajib: 1, bahaya: 1, ya: 'Tolak' },
        tangguhkan: { judul: 'Tangguhkan lisensi?', pesan: 'Akses klien diblokir sementara sampai diaktifkan lagi.', alasan: 1, alasanWajib: 1, ya: 'Tangguhkan', bahaya: 1 },
        aktifkan: { judul: 'Aktifkan lagi?', pesan: 'Klien bisa memakai lisensi kembali.', ya: 'Aktifkan' },
        reset_perangkat: { judul: 'Reset perangkat?', pesan: 'Ikatan perangkat lama dihapus. Terpakai ' + l.reset_terpakai + '/' + d.batas_reset + ' tahun ini' + (l.reset_terpakai >= d.batas_reset ? '. Batas habis: isi alasan untuk pengecualian.' : '.'), alasan: 1, alasanWajib: l.reset_terpakai >= d.batas_reset, ketik: l.kunci.slice(-4), kode: 1, ya: 'Reset' },
        tolak_reset: { judul: 'Tolak permintaan reset?', pesan: 'Perangkat lama tetap terikat.', ya: 'Tolak permintaan' },
        perpanjang: { judul: 'Perpanjang lisensi', pesan: 'Lisensi menjadi berlangganan dengan tanggal berakhir baru.', tanggal: 'Berakhir pada', alasan: 1, ya: 'Perpanjang' },
        ganti_kunci: { judul: 'Ganti license key?', pesan: 'Kunci lama langsung tidak berlaku dan ikatan perangkat dihapus. Kirim kunci baru ke klien.', ketik: l.kunci.slice(-4), kode: 1, bahaya: 1, ya: 'Ganti kunci' },
        blokir: { judul: 'Blokir permanen?', pesan: 'Klien tidak bisa memakai lisensi ini lagi. Gunakan hanya untuk pelanggaran.', alasan: 1, alasanWajib: 1, ketik: l.kunci.slice(-4), kode: 1, bahaya: 1, ya: 'Blokir' } }[a];
      return konfirmasi(o).then(function (x) { if (!x) return; return simpan('lisensi.aksi', { id: l.id, aksi: a, alasan: x.alasan, kode: x.kode, berakhir: x.tanggal }, { pesan: 'Berhasil: ' + o.ya.toLowerCase() + '.' }); });
    }
  }
});
var STATUS_LABEL = { pending: 'Menunggu', active: 'Aktif', suspended: 'Ditangguhkan', banned: 'Diblokir', rejected: 'Ditolak' };

// ============================================================
// PEMBAYARAN
// ============================================================
Router.daftar('pembayaran', {
  judul: 'Pembayaran', kerangka: 'tabel',
  muat: function () { return [['bayar.list', {}]]; },
  render: function (ctx) {
    var self = this;
    return ambilHal(ctx).then(function (r) {
      self.d = r[0]; HST.bayar = HST.bayar || { f: 'tindakan' }; if (ctx.q.f) HST.bayar.f = ctx.q.f;
      var f = HST.bayar.f, list = self.d.filter(function (b) { return f === 'semua' || (f === 'tindakan' ? b.status === 'menunggu' || b.status === 'diajukan' : b.status === f); });
      ctx.el.innerHTML = h`${kepala('Transaksi & invoice', 'Verifikasi', 'Bayar', h`<button class="tombol" data-aksi="catat">${ikon('tambah')} Catat pembayaran</button>`)}
        <div class="chips" style="margin-bottom:14px">${[['tindakan', 'Perlu tindakan'], ['terverifikasi', 'Terverifikasi'], ['ditolak', 'Ditolak'], ['semua', 'Semua']].map(function (x) { return h`<a class="chip" style="display:inline-flex;align-items:center" href="#/pembayaran?f=${x[0]}" aria-pressed="${f === x[0]}">${x[1]}</a>`; })}</div>
        <div class="grid g-form masuk">${list.length ? list.map(function (b) { return h`<button class="kaca pekat tilt" style="text-align:left" data-aksi="buka" data-id="${b.id}"><div class="baris antara"><span class="redup kecil">${tgl(b.tanggal)} · ${b.metode}</span>${lencanaStatus(b.status)}</div><div class="angka cyan" style="margin:8px 0 6px;font-size:26px">${rp(b.jumlah)}</div><div class="judul-item">${b.klien}</div><div class="sub redup kecil">${b.app} · ${b.kunci}${b.invoice_no ? ' · ' + b.invoice_no : ''}</div>${b.diajukan_oleh && b.status === 'diajukan' ? h`<div class="sub kecil" style="color:var(--biru)">Diajukan ${b.diajukan_oleh}</div>` : ''}</button>`; }) : h`<section class="kaca">${kosong('bayar', 'Tidak ada pembayaran', f === 'tindakan' ? 'Semua bukti sudah diproses.' : 'Belum ada data.')}</section>`}</div>`.__raw;
    });
  },
  setelah: function (ctx) { if (ctx.q.id && !this._dibuka) { this._dibuka = 1; var b = this.d.filter(function (x) { return x.id === ctx.q.id; })[0]; if (b) detailBayar(b); setTimeout(function () { Halaman.pembayaran._dibuka = 0; }, 500); } },
  aksi: { buka: function (t) { detailBayar(Halaman.pembayaran.d.filter(function (b) { return b.id === t.dataset.id; })[0]); }, catat: function () { formCatatBayar(); } }
});
function detailBayar(b) {
  var sup = Sesi.adalahSuper(), bisa = b.status === 'menunggu' || b.status === 'diajukan';
  var m = lembar({ judulRaw: 'VERIFIKASI <span class="aksen">BAYAR</span>', alis: b.klien, lebar: 1, isi: h`<div class="grid g-lebar"><div>
      <div class="kaca pekat rapat"><div class="baris antara"><span class="redup">Nominal transfer</span>${lencanaStatus(b.status)}</div><div class="angka cyan" style="font-size:32px;margin:6px 0">${rp(b.jumlah)}</div><div>${b.klien} · ${b.metode}</div><div class="redup kecil">${b.referensi ? 'Ref: ' + b.referensi + ' · ' : ''}${tgl(b.tanggal, 1)} · ${b.app} (${b.kunci})</div>${b.catatan ? h`<div class="kecil kuning" style="margin-top:6px">${b.catatan}</div>` : ''}${b.invoice_no ? h`<a class="tombol kecil kaca2" style="margin-top:10px" href="#/invoice/${b.id}" data-tutup>${ikon('cetak', 'k')} ${b.invoice_no}</a>` : ''}</div>
      <div style="margin-top:12px" class="grid">${bisa && sup ? h`<div class="grid g2"><button class="tombol bahaya" data-aksi="tolak">Tolak</button><button class="tombol denyut" data-aksi="ok">Verifikasi</button></div>` : bisa && b.status === 'menunggu' ? h`<button class="tombol" data-aksi="ajukan">${ikon('kirim')} Ajukan verifikasi ke Super Admin</button>` : bisa ? h`<div class="redup kecil">Menunggu keputusan Super Admin.</div>` : ''}
      ${bisa && sup ? h`<div class="redup kecil">Cocokkan nominal dan tanggal dengan mutasi rekening sebelum memverifikasi.</div>` : ''}</div></div>
    <div><div class="baris antara" style="margin-bottom:8px"><b>Pratinjau bukti transfer</b></div><div id="bukti">${b.ada_bukti ? raw('<div class="kerangka" style="height:260px"></div>') : h`<div class="kaca rapat redup">Tidak ada berkas bukti.</div>`}</div></div></div>`,
    saatBuka: function (el) { if (!b.ada_bukti) return; Q('bayar.bukti', { id: b.id }, { ttl: 3600e3 }).then(function (r) { var w = $('#bukti', el); if (!w) return; if (/^data:application\/pdf/.test(r.data)) w.innerHTML = '<a class="tombol kaca2" download="bukti-' + esc(b.id) + '.pdf" href="' + esc(r.data) + '">' + ikon('unduh').__raw + ' Unduh PDF bukti</a>'; else { w.innerHTML = '<img class="pratinjau-bukti" alt="Bukti transfer ' + esc(rp(b.jumlah)) + '" src="' + esc(r.data) + '">'; $('img', w).onclick = function () { var x = window.open(); if (x) x.document.write('<img src="' + r.data + '" style="max-width:100%">'); }; } }).catch(function (e) { var w = $('#bukti', el); if (w) w.innerHTML = '<div class="merah kecil">' + esc(e.message) + '</div>'; }); },
    aksi: {
      ok: function (t) { t.classList.add('sibuk'); simpan('bayar.verifikasi', { id: b.id, setuju: true }).then(function (r) { m.tutup(); toast('Terverifikasi. Invoice ' + r.invoice_no + ' terbit.', 'sukses'); }).catch(function (e) { t.classList.remove('sibuk'); galat(e); }); },
      tolak: function () { m.tutup(); konfirmasi({ judul: 'Tolak pembayaran?', pesan: 'Klien diberi tahu lewat email dan bisa mengirim ulang bukti.', alasan: 1, alasanWajib: 1, bahaya: 1, ya: 'Tolak' }).then(function (d) { if (d) return simpan('bayar.verifikasi', { id: b.id, setuju: false, alasan: d.alasan }, { pesan: 'Pembayaran ditolak.' }); }).catch(galat); },
      ajukan: function (t) { t.classList.add('sibuk'); simpan('bayar.ajukan', { id: b.id }, { pesan: 'Diajukan ke Super Admin.' }).then(function () { m.tutup(); }).catch(function (e) { t.classList.remove('sibuk'); galat(e); }); }
    } });
}
function formCatatBayar(lisId) {
  Promise.all([Q('klien.list'), Q('metode.list')]).then(function (r) {
    var lis = r[0].lisensi.filter(function (l) { return l.status !== 'banned' && l.status !== 'rejected'; }), met = r[1].filter(function (x) { return x.aktif; });
    var m = lembar({ judul: 'Catat Pembayaran', alis: 'Pembayaran manual', isi: h`<form data-form="s"><div class="grup"><label class="lbl">Lisensi</label><select class="medan" name="lisensi_id" required>${lis.map(function (l) { return h`<option value="${l.id}" ${l.id === lisId ? 'selected' : ''}>${l.klien} · ${l.app} (${l.kunci})</option>`; })}</select></div>
      <div class="grid g2"><div class="grup"><label class="lbl">Nominal (Rp)</label><input class="medan" name="jumlah" inputmode="numeric" required placeholder="1500000"></div><div class="grup"><label class="lbl">Tanggal transfer</label><input class="medan" type="date" name="tanggal" value="${hariIni()}" max="${hariIni()}" required></div></div>
      <div class="grid g2"><div class="grup"><label class="lbl">Metode</label><select class="medan" name="metode">${met.map(function (x) { return h`<option>${x.label}</option>`; })}<option>Tunai</option><option>Lainnya</option></select></div><div class="grup"><label class="lbl">No. referensi</label><input class="medan" name="referensi" placeholder="opsional"></div></div>
      <div class="grup"><label class="lbl">Bukti transfer (opsional)</label><input class="medan" type="file" name="berkas" accept="image/jpeg,image/png,image/webp,application/pdf" style="padding-top:10px"></div>
      <button class="tombol penuh">${ikon('kirim')} Simpan</button></form>`,
      form: { s: function (d, f) { return siapkanBerkas(f.berkas.files[0]).then(function (bukti) { delete d.berkas; d.bukti = bukti; d.jumlah = String(d.jumlah).replace(/\D/g, ''); return simpan('bayar.catat', d, { pesan: 'Pembayaran tercatat.' }); }).then(function () { m.tutup(); }); } } });
  }).catch(galat);
}

// ============================================================
// KELOLA ADMIN, AUDIT
// ============================================================
Router.daftar('admin', {
  judul: 'Kelola Admin', akses: 'super', kerangka: 'tabel',
  muat: function () { return [['admin.list', {}]]; },
  render: function (ctx) {
    var self = this;
    return ambilHal(ctx).then(function (r) {
      self.d = r[0];
      ctx.el.innerHTML = h`${kepala('Tim operasional', 'Kelola', 'Admin', h`<button class="tombol" data-aksi="undang">${ikon('surat')} Undang admin</button>`)}
        <section class="kaca pekat masuk" style="padding:6px 4px"><table class="tabel"><thead><tr><th>Admin</th><th>Peran</th><th>Status</th><th>Masuk terakhir</th><th></th></tr></thead><tbody>${self.d.admin.map(function (a) {
          return h`<tr><td><div class="baris"><span class="avatar" style="width:36px;height:36px;font-size:13px">${inisial(a.nama)}</span><div><b>${a.nama}</b><div class="redup kecil">${a.email}</div></div></div></td><td>${a.peran === 'super_admin' ? h`<span class="lencana cyan">Super Admin</span>` : h`<span class="lencana abu">Admin Support</span>`}</td><td>${lencanaStatus(a.status)}</td><td class="redup kecil">${a.login_terakhir ? relatif(a.login_terakhir) : '-'}</td>
            <td style="text-align:right;white-space:nowrap">${a.peran !== 'super_admin' ? h`${a.status === 'aktif' ? h`<button class="tombol kecil kaca2" data-aksi="sesi" data-id="${a.id}">Akhiri sesi</button> <button class="tombol kecil bahaya" data-aksi="status" data-s="nonaktif" data-id="${a.id}">Nonaktifkan</button>` : a.status === 'nonaktif' ? h`<button class="tombol kecil" data-aksi="status" data-s="aktif" data-id="${a.id}">Aktifkan</button>` : ''}` : ''}</td></tr>`;
        })}</tbody></table></section>
        <h2 class="judul-kartu" style="margin:20px 0 10px">Undangan</h2>
        <section class="kaca pekat" style="padding:6px 4px">${self.d.undangan.length ? h`<table class="tabel"><tbody>${self.d.undangan.map(function (u) { return h`<tr><td><b>${u.email}</b><div class="redup kecil">Dibuat ${waktu(u.dibuat)}${u.status === 'menunggu' ? ' · berlaku s/d ' + relatif(u.kedaluwarsa).replace(' lalu', '') : ''}</div></td><td>${lencanaStatus(u.status)}</td><td style="text-align:right">${u.status === 'menunggu' ? h`<button class="tombol kecil bahaya" data-aksi="cabut" data-id="${u.id}">Cabut</button>` : u.status === 'kedaluwarsa' ? h`<button class="tombol kecil" data-aksi="ulang" data-email="${u.email}">Kirim ulang</button>` : ''}</td></tr>`; })}</tbody></table>` : kosong('surat', 'Belum ada undangan', 'Undang Admin Support untuk membantu input klien dan verifikasi pembayaran.')}</section>`.__raw;
    });
  },
  aksi: {
    undang: function (t, e, email) { var m = lembar({ judul: 'Undang Admin Support', alis: 'Rekrut admin', isi: h`<form data-form="s"><p class="redup" style="margin-bottom:14px">Calon admin menerima email berisi tautan sekali pakai (berlaku 24 jam). Ia wajib membuat sandi kuat dan mengaktifkan 2FA.</p><div class="grup"><label class="lbl">Email calon admin</label><input class="medan" type="email" name="email" value="${email || ''}" required></div><button class="tombol penuh">${ikon('kirim')} Kirim undangan</button></form>`,
      form: { s: function (d) { d.appUrl = location.origin + location.pathname; return simpan('admin.undang', d).then(function (r) { m.isi(h`<div class="kosong">${ikon('cekbulat')}<b>Undangan dibuat</b><div>Email dikirim dalam ±1 menit. Anda juga bisa mengirim tautan ini lewat WhatsApp:</div></div><div class="rahasia mono kecil">${r.link}</div><button class="tombol penuh" style="margin-top:12px" data-aksi="salin">${ikon('salin')} Salin tautan</button>`); m.link = r.link; }); } },
      aksi: { salin: function () { salinTeks(m.link).then(function () { toast('Tautan disalin.', 'sukses'); }); } } }); },
    ulang: function (t) { Halaman.admin.aksi.undang(t, null, t.dataset.email); },
    cabut: function (t) { return konfirmasi({ judul: 'Cabut undangan?', pesan: 'Tautan undangan langsung tidak berlaku.', bahaya: 1, ya: 'Cabut' }).then(function (d) { if (d) return simpan('admin.cabutUndangan', { id: t.dataset.id }, { pesan: 'Undangan dicabut.' }); }); },
    status: function (t) { var non = t.dataset.s === 'nonaktif'; return konfirmasi({ judul: non ? 'Nonaktifkan admin?' : 'Aktifkan admin?', pesan: non ? 'Admin langsung keluar dari semua perangkat dan tidak bisa masuk lagi.' : 'Admin bisa masuk kembali.', bahaya: non, ya: non ? 'Nonaktifkan' : 'Aktifkan' }).then(function (d) { if (d) return simpan('admin.ubahStatus', { id: t.dataset.id, status: t.dataset.s }, { pesan: 'Status admin diperbarui.' }); }); },
    sesi: function (t) { return simpan('admin.akhiriSesi', { id: t.dataset.id }, { pesan: 'Semua sesi admin itu diakhiri.', segarkan: false }); }
  }
});
Router.daftar('audit', {
  judul: 'Log Audit', akses: 'super', kerangka: 'tabel',
  muat: function () { return [['audit.list', {}]]; },
  render: function (ctx) {
    var self = this;
    return ambilHal(ctx).then(function (r) {
      self.d = r[0]; HST.audit = HST.audit || { f: '', cari: '' };
      ctx.el.innerHTML = h`${kepala('Append-only · 600 entri terbaru', 'Log', 'Audit', h`<button class="tombol kaca2" data-aksi="ekspor">${ikon('unduh')} Ekspor CSV</button>`)}
        <div class="ikon-medan" style="margin-bottom:10px">${ikon('cari')}<input class="medan" data-cari placeholder="Cari pelaku, aksi, atau target…" value="${HST.audit.cari}" aria-label="Cari log"></div>
        <div class="chips" style="margin-bottom:14px">${[['', 'Semua'], ['rahasia', 'Rahasia'], ['login', 'Login'], ['lisensi', 'Lisensi'], ['bayar', 'Pembayaran'], ['admin', 'Admin'], ['pengaturan', 'Pengaturan']].map(function (x) { return h`<button class="chip" data-aksi="filter" data-f="${x[0]}" aria-pressed="${HST.audit.f === x[0]}">${x[1]}</button>`; })}</div>
        <section class="kaca pekat" id="daftarAudit"></section>`.__raw;
      self.gambar(ctx.el);
    });
  },
  gambar: function (root) {
    var s = HST.audit, q = s.cari.toLowerCase(), el = $('#daftarAudit', root || document); if (!el) return;
    var ls = this.d.filter(function (a) { return (!s.f || a.aksi.indexOf(s.f) === 0) && (!q || [a.pelaku, a.aksi, a.target, labelAksi(a.aksi)].join(' ').toLowerCase().indexOf(q) > -1); }).slice(0, 200);
    el.innerHTML = (ls.length ? h`<div class="waktu">${ls.map(function (a) { var sens = /rahasia|blokir|hapus|terkunci|ganti_sandi/.test(a.aksi); return h`<div class="langkah selesai" style="--i:0"><span class="no" style="${sens ? 'border-color:var(--waspada);color:var(--waspada);box-shadow:0 0 12px rgba(251,191,36,.35)' : ''}">${ikon(/^rahasia/.test(a.aksi) ? 'mata' : /^login/.test(a.aksi) ? 'keluar' : /^bayar/.test(a.aksi) ? 'bayar' : /^lisensi/.test(a.aksi) ? 'kunci' : 'audit', 'k')}</span><div class="isi-penuh"><div class="judul-item">${labelAksi(a.aksi)} <span class="redup" style="font-weight:400">· ${a.target}</span></div><div class="sub">${a.pelaku}${a.peran ? ' (' + a.peran.replace('_', ' ') + ')' : ''} · ${waktu(a.waktu)}</div></div></div>`; })}</div>` : kosong('audit', 'Tidak ada entri', 'Ubah pencarian atau filter.')).__raw;
  },
  cari: debounce(function (v) { HST.audit.cari = v; Halaman.audit.gambar(); }, 120),
  aksi: {
    filter: function (t) { HST.audit.f = t.dataset.f; $$('[data-aksi="filter"]').forEach(function (c) { c.setAttribute('aria-pressed', c === t); }); Halaman.audit.gambar(); },
    ekspor: function () { unduhCsv('audit-' + hariIni() + '.csv', [['waktu', 'pelaku', 'peran', 'aksi', 'target', 'info']].concat(Halaman.audit.d.map(function (a) { return [a.waktu, a.pelaku, a.peran, a.aksi, a.target, a.info]; }))); }
  }
});

// ============================================================
// PENGATURAN
// ============================================================
function saklar(nama, nyala, label, sub) { return h`<label class="baris antara" style="padding:10px 0;gap:14px"><div><div class="judul-item">${label}</div>${sub ? h`<div class="sub redup kecil">${sub}</div>` : ''}</div><span class="saklar"><input type="checkbox" name="${nama}" ${nyala ? 'checked' : ''}><span></span></span></label>`; }
Router.daftar('pengaturan', {
  judul: 'Pengaturan', akses: 'super',
  muat: function () { return [['atur.data', {}], ['metode.list', {}]]; },
  render: function (ctx) {
    var self = this;
    return ambilHal(ctx).then(function (r) {
      var a = self.d = r[0], v = a.nilai, met = self.met = r[1], rs = a.rahasia, m = Efek.mode();
      var medan = function (k, label, ph, tipe) { return h`<div class="grup"><label class="lbl">${label}</label><input class="medan" name="${k}" value="${v[k]}" placeholder="${ph || ''}" type="${tipe || 'text'}"></div>`; };
      var rah = function (k, label, ph) { return h`<div class="grup"><label class="lbl">${label} ${rs[k].ada ? h`<span class="lencana hijau" style="margin-left:6px">tersimpan · ${rs[k].samar}</span>` : ''}</label><div class="baris"><input class="medan mono" name="r_${k}" placeholder="${rs[k].ada ? 'Kosongkan bila tidak diganti' : ph}" autocomplete="off">${rs[k].ada ? h`<button type="button" class="tombol-bulat" data-aksi="hapusRahasia" data-k="${k}" aria-label="Hapus">${ikon('sampah', 'k')}</button>` : ''}</div></div>`; };
      ctx.el.innerHTML = h`${kepala('Konfigurasi sistem', 'Pengaturan', 'Sistem')}
        <div class="grid g-form masuk">
          <form class="kaca pekat" data-form="nilai"><h2 class="judul-kartu" style="margin-bottom:14px">${ikon('app')} Usaha & kontak</h2>${medan('NAMA_USAHA', 'Nama usaha', 'APM Digital')}${medan('ALAMAT_USAHA', 'Alamat usaha (untuk invoice)')}<div class="grid g2">${medan('WA_ADMIN', 'WhatsApp admin', '08…')}${medan('TELEGRAM_ADMIN', 'Telegram admin', '@username')}</div><button class="tombol">Simpan</button></form>
          <form class="kaca pekat" data-form="nilai"><h2 class="judul-kartu" style="margin-bottom:14px">${ikon('kunci')} Lisensi & invoice</h2>${medan('BATAS_RESET', 'Batas reset perangkat per klien per tahun', '3', 'number')}${medan('FORMAT_INVOICE', 'Awalan nomor invoice', 'INV')}<div class="redup kecil" style="margin-bottom:14px">Contoh nomor: ${v.FORMAT_INVOICE || 'INV'}-${hariIni().slice(0, 4)}-0001</div><button class="tombol">Simpan</button></form>
          <section class="kaca pekat"><div class="baris antara" style="margin-bottom:12px"><h2 class="judul-kartu">${ikon('dompet')} Metode pembayaran</h2><button class="tombol kecil" data-aksi="metode">${ikon('tambah', 'k')} Tambah</button></div>
            ${met.length ? met.map(function (x) { return h`<div class="item"><span style="color:var(--aksen)">${ikon(x.tipe === 'qris' ? 'qr' : x.tipe === 'ewallet' ? 'dompet' : 'bank')}</span><div class="isi-penuh"><div class="judul-item potong">${x.label}</div><div class="sub mono">${x.nomor || (x.ada_gambar ? 'Gambar QRIS' : '-')}${x.atas_nama ? ' · a.n. ' + x.atas_nama : ''}</div></div><span class="lencana ${x.aktif ? 'hijau' : 'abu'}">${x.aktif ? 'Tampil' : 'Disembunyikan'}</span><button class="tombol-bulat" style="width:34px;height:34px" data-aksi="metode" data-id="${x.id}" aria-label="Ubah">${ikon('edit', 'k')}</button></div>`; }) : kosong('dompet', 'Belum ada metode', 'Tambahkan rekening, e-wallet, atau QRIS.')}
            <div class="redup kecil" style="margin-top:10px">Payment gateway pihak ketiga (Midtrans/Xendit) belum diaktifkan. Verifikasi dilakukan manual.</div></section>
          <form class="kaca pekat" data-form="nilai"><h2 class="judul-kartu" style="margin-bottom:6px">${ikon('bayar')} Pajak (opsional)</h2><p class="redup kecil" style="margin-bottom:8px">Aktifkan setelah izin usaha dan NPWP resmi terdaftar. Nominal yang dibayar klien dianggap sudah termasuk pajak. Invoice lama tidak berubah.</p>
            ${saklar('PAJAK_AKTIF', v.PAJAK_AKTIF === '1', 'Tampilkan pajak di invoice')}<div class="grid g2">${medan('PAJAK_NAMA', 'Nama pajak', 'PPN')}${medan('PAJAK_TARIF', 'Tarif (%)', '11', 'number')}</div>${medan('PAJAK_MULAI', 'Berlaku mulai', '', 'date')}<div class="grid g2">${medan('NPWP', 'NPWP')}${medan('IZIN_USAHA', 'Nomor izin usaha (NIB)')}</div><button class="tombol">Simpan</button></form>
          <form class="kaca pekat" data-form="notif" style="grid-column:1/-1"><h2 class="judul-kartu" style="margin-bottom:6px">${ikon('lonceng')} Notifikasi</h2><p class="redup kecil" style="margin-bottom:8px">Pesan dikirim lewat antrean setiap 1 menit, sehingga aplikasi tetap cepat. Kuota email hari ini: ${a.kuota_email}.</p>
            <div class="grid g3">${saklar('NOTIF_TG_AKTIF', v.NOTIF_TG_AKTIF === '1', 'Telegram', 'Bot ke chat Anda')}${saklar('NOTIF_WA_AKTIF', v.NOTIF_WA_AKTIF === '1', 'WhatsApp (Fonnte)', 'Ke nomor WA admin')}${saklar('NOTIF_EMAIL_AKTIF', v.NOTIF_EMAIL_AKTIF === '1', 'Email', 'Ke Super Admin & klien')}</div>
            <div class="grid g3" style="margin-top:8px">${rah('TELEGRAM_BOT_TOKEN', 'Token bot Telegram', '123456:ABC…')}${rah('TELEGRAM_CHAT_ID', 'Chat ID Telegram', '123456789')}${rah('FONNTE_TOKEN', 'Token Fonnte', 'token dari fonnte.com')}</div>
            <div style="overflow-x:auto;margin:6px 0 14px"><table class="tabel"><thead><tr><th>Kejadian</th><th>Telegram</th><th>WA</th><th>Email</th></tr></thead><tbody>${Object.keys(a.event).map(function (k) { var x = a.matriks[k]; return h`<tr><td>${a.event[k]}</td>${['tg', 'wa', 'email'].map(function (c) { return h`<td><input type="checkbox" name="m_${k}_${c}" ${x[c] ? 'checked' : ''} aria-label="${a.event[k]} ${c}" style="width:18px;height:18px;accent-color:#22E5EE"></td>`; })}</tr>`; })}</tbody></table></div>
            <div class="baris bungkus"><button class="tombol">Simpan notifikasi</button>${['TG', 'WA', 'EMAIL'].map(function (k) { return h`<button type="button" class="tombol kaca2 kecil" data-aksi="uji" data-k="${k}">${ikon('kirim', 'k')} Uji ${{ TG: 'Telegram', WA: 'WhatsApp', EMAIL: 'Email' }[k]}</button>`; })}</div>
            ${a.antrean_gagal.length ? h`<div class="pisah"></div><b class="merah kecil">Pengiriman gagal terakhir</b>${a.antrean_gagal.map(function (g) { return h`<div class="kecil redup">${waktu(g.dibuat)} · ${g.kanal} · ${g.event}: ${g.respon}</div>`; })}` : ''}</form>
          <section class="kaca pekat"><h2 class="judul-kartu" style="margin-bottom:12px">${ikon('kilau')} Tampilan</h2><div class="chips" style="flex-wrap:wrap">${[['kubus', 'Kubus 3D (penuh)'], ['partikel', 'Partikel'], ['aurora', 'Aurora (seimbang)'], ['tenang', 'Tenang (minimal)']].map(function (x) { return h`<button class="chip" data-aksi="efek" data-m="${x[0]}" aria-pressed="${m === x[0]}">${x[1]}</button>`; })}</div><p class="redup kecil" style="margin-top:10px">Mode hemat otomatis dipilih di HP dengan memori kecil atau mode hemat data. Pengaturan "kurangi gerakan" di perangkat selalu dihormati.</p></section>
        </div>`.__raw;
    });
  },
  form: {
    nilai: function (d) { Object.keys(d).forEach(function (k) { if (typeof d[k] === 'boolean') d[k] = d[k] ? '1' : '0'; }); return simpan('atur.simpan', { nilai: d }, { pesan: 'Pengaturan tersimpan.' }); },
    notif: function (d) {
      var nilai = {}, rahasia = {}, matriks = {};
      Object.keys(d).forEach(function (k) { var mm = k.match(/^m_(\w+)_(tg|wa|email)$/); if (mm) { (matriks[mm[1]] = matriks[mm[1]] || {})[mm[2]] = d[k]; } else if (k.indexOf('r_') === 0) rahasia[k.slice(2)] = d[k]; else nilai[k] = d[k] ? '1' : '0'; });
      return simpan('atur.simpan', { nilai: nilai, rahasia: rahasia, matriks: matriks }, { pesan: 'Notifikasi tersimpan.' });
    }
  },
  aksi: {
    uji: function (t) { t.classList.add('sibuk'); return T('atur.uji', { kanal: t.dataset.k }, { tanpaInvalidasi: true }).then(function () { toast('Pesan uji terkirim. Cek ' + t.textContent.trim().replace('Uji ', '') + ' Anda.', 'sukses'); }).catch(galat).then(function () { t.classList.remove('sibuk'); }); },
    hapusRahasia: function (t) { return konfirmasi({ judul: 'Hapus token?', pesan: 'Notifikasi lewat kanal ini berhenti sampai token diisi lagi.', bahaya: 1, ya: 'Hapus' }).then(function (d) { if (d) { var r = {}; r[t.dataset.k] = '__HAPUS__'; return simpan('atur.simpan', { rahasia: r }, { pesan: 'Token dihapus.' }); } }); },
    metode: function (t) {
      var x = Halaman.pengaturan.met.filter(function (m) { return m.id === t.dataset.id; })[0] || { tipe: 'bank', aktif: true };
      var m = lembar({ judul: x.id ? 'Ubah Metode' : 'Tambah Metode Pembayaran', alis: 'Ditampilkan di Portal Klien', isi: h`<form data-form="s">
        <div class="grup"><label class="lbl">Jenis</label><select class="medan" name="tipe" onchange="this.form.querySelector('#gbrQ').hidden=this.value!=='qris'">${[['bank', 'Transfer bank'], ['ewallet', 'E-wallet'], ['qris', 'QRIS']].map(function (o) { return h`<option value="${o[0]}" ${x.tipe === o[0] ? 'selected' : ''}>${o[1]}</option>`; })}</select></div>
        <div class="grup"><label class="lbl">Nama bank / e-wallet</label><input class="medan" name="label" value="${x.label || ''}" placeholder="Bank BCA / DANA / QRIS" required></div>
        <div class="grid g2"><div class="grup"><label class="lbl">Nomor rekening / tujuan</label><input class="medan mono" name="nomor" value="${x.nomor || ''}" inputmode="numeric"></div><div class="grup"><label class="lbl">Atas nama</label><input class="medan" name="atas_nama" value="${x.atas_nama || ''}"></div></div>
        <div class="grup" id="gbrQ" ${x.tipe === 'qris' ? '' : 'hidden'}><label class="lbl">Gambar QRIS ${x.ada_gambar ? '(sudah ada, unggah untuk mengganti)' : ''}</label><input class="medan" type="file" name="gambar" accept="image/png,image/jpeg,image/webp" style="padding-top:10px"></div>
        <div class="grid g2"><div class="grup"><label class="lbl">Urutan</label><input class="medan" type="number" name="urut" value="${x.urut || 0}"></div>${saklar('aktif', x.aktif, 'Tampilkan ke klien')}</div>
        <button class="tombol penuh">Simpan</button>${x.id ? h`<button type="button" class="tombol bahaya penuh" style="margin-top:10px" data-aksi="hapus">${ikon('sampah')} Hapus</button>` : ''}</form>`,
        form: { s: function (d, f) { return siapkanBerkas(f.gambar && f.gambar.files[0], 1000).then(function (g) { d.gambar = g; d.id = x.id; return simpan('metode.simpan', d, { pesan: 'Metode tersimpan.' }); }).then(function () { m.tutup(); }); } },
        aksi: { hapus: function () { m.tutup(); simpan('metode.hapus', { id: x.id }, { pesan: 'Metode dihapus.' }).catch(galat); } } });
    }
  }
});

// ============================================================
// PROFIL + EDITOR FOTO
// ============================================================
Router.daftar('profil', {
  judul: 'Profil',
  muat: function () { return []; },
  render: function (ctx) {
    var b = Sesi.boot, me = b.me, sup = me.peran === 'super_admin';
    ctx.el.innerHTML = h`${kepala('Akun & keamanan', 'Profil', 'Saya')}
      <div class="grid g-lebar masuk"><div class="tumpuk">
        <section class="kaca" style="text-align:center"><div class="avatar besar" style="margin:6px auto 14px">${b.avatar ? raw('<img alt="Foto profil" src="' + esc(b.avatar) + '">') : inisial(me.nama)}</div><h2 class="judul-kartu">${me.nama}</h2><div class="redup">${me.email}</div><div style="margin:10px 0 14px">${sup ? h`<span class="lencana cyan">Super Admin</span>` : h`<span class="lencana abu">Admin Support</span>`}</div><button class="tombol" data-aksi="foto">${ikon('kamera')} Ubah foto</button></section>
        <form class="kaca pekat" data-form="data"><h2 class="judul-kartu" style="margin-bottom:14px">Data diri</h2><div class="grup"><label class="lbl">Nama tampilan</label><input class="medan" name="nama" value="${me.nama}" required></div><div class="grup"><label class="lbl">Email</label><input class="medan" value="${me.email}" disabled><div class="redup kecil" style="margin-top:4px">Email tidak bisa diubah sendiri.</div></div><div class="grid g2"><div class="grup"><label class="lbl">WhatsApp</label><input class="medan" name="wa" value="${me.wa || ''}" inputmode="tel"></div><div class="grup"><label class="lbl">Telegram</label><input class="medan" name="telegram" value="${me.telegram || ''}"></div></div><button class="tombol">Simpan</button></form>
      </div><div class="tumpuk">
        <form class="kaca pekat" data-form="sandi"><h2 class="judul-kartu" style="margin-bottom:14px">${ikon('gembok')} Ganti kata sandi</h2><div class="grup"><label class="lbl">Sandi lama</label><input class="medan" type="password" name="lama" required autocomplete="current-password"></div><div class="grup"><label class="lbl">Sandi baru</label><input class="medan" type="password" name="baru" data-meter="mSandi" required minlength="12" autocomplete="new-password"><div class="meter" id="mSandi"><i></i></div><div class="redup kecil" style="margin-top:4px">Minimal 12 karakter: huruf besar, huruf kecil, angka, simbol.</div></div><div class="grup"><label class="lbl">Kode 2FA</label><input class="medan mono" name="kode" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></div><button class="tombol">Ganti sandi</button></form>
        <section class="kaca pekat"><h2 class="judul-kartu" style="margin-bottom:10px">${ikon('perisai')} Keamanan</h2>
          <div class="baris antara" style="padding:8px 0"><div><div class="judul-item">Verifikasi 2 langkah (2FA)</div><div class="sub redup kecil">Wajib untuk semua admin</div></div><span class="lencana hijau">Aktif</span></div>
          <div class="baris antara" style="padding:8px 0"><div><div class="judul-item">Sesi otomatis berakhir</div><div class="sub redup kecil">15 menit tidak aktif, maksimal 12 jam</div></div><span class="lencana cyan">Aktif</span></div>
          <div class="baris antara" style="padding:8px 0"><div><div class="judul-item">Masuk dengan sidik jari</div><div class="sub redup kecil">Passkey dijadwalkan di tahap berikutnya</div></div><span class="lencana abu">Segera</span></div>
          <button class="tombol bahaya penuh" style="margin-top:10px" data-aksi="akhiri">${ikon('keluar')} Keluar dari semua perangkat</button></section>
        <section class="kaca pekat" id="kartuPasang" ${Aplikasi.pasang ? '' : 'hidden'}><div class="baris antara"><div><div class="judul-item">Pasang di layar utama</div><div class="sub redup kecil">Buka seperti aplikasi biasa</div></div><button class="tombol" data-aksi="pasang">${ikon('pasang')} Pasang</button></div></section>
      </div></div>`.__raw;
    pasangMeter(ctx.el);
  },
  form: {
    data: function (d) { return T('profil.simpan', d).then(function (me) { Sesi.boot.me = me; Sesi.terapkanBoot(Sesi.boot); toast('Profil tersimpan.', 'sukses'); Aplikasi.gambarAvatar(); }); },
    sandi: function (d) { return T('profil.sandi', d).then(function () { Sesi.keluar('Sandi diganti. Silakan masuk dengan sandi baru.'); }); }
  },
  aksi: {
    akhiri: function () { return konfirmasi({ judul: 'Keluar dari semua perangkat?', pesan: 'Semua sesi Anda (termasuk yang ini) diakhiri.', bahaya: 1, ya: 'Keluar semua' }).then(function (d) { if (d) return T('profil.akhiriSesi', {}).then(function () { Sesi.keluar('Semua sesi diakhiri.'); }); }); },
    pasang: function () { if (Aplikasi.pasang) { Aplikasi.pasang.prompt(); Aplikasi.pasang = null; } },
    foto: function () { editorFoto(); }
  }
});
function editorFoto() {
  var img = null, zoom = 1, rot = 0, terang = 100, ox = 0, oy = 0, cv, cx;
  var gambar = function () {
    if (!cv) return; cx.fillStyle = '#0B1823'; cx.fillRect(0, 0, 480, 480); if (!img) return;
    cx.save(); cx.translate(240 + ox, 240 + oy); cx.rotate(rot * Math.PI / 180); cx.filter = 'brightness(' + terang + '%)';
    var s = Math.max(480 / (rot % 180 ? img.height : img.width), 480 / (rot % 180 ? img.width : img.height)) * zoom;
    cx.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s); cx.restore();
  };
  var m = lembar({ judul: 'Ubah Foto Profil', alis: 'Editor foto', isi: h`<div class="editor-foto"><canvas width="480" height="480" id="kanvas" aria-label="Geser untuk mengatur posisi"></canvas>
      <div class="grid g2" style="width:100%"><label class="tombol kaca2">${ikon('gambar')} Galeri<input type="file" accept="image/*" hidden data-f></label><label class="tombol kaca2">${ikon('kamera')} Kamera<input type="file" accept="image/*" capture="user" hidden data-f></label></div>
      <div style="width:100%"><label class="lbl">Zoom</label><input type="range" min="1" max="3" step=".01" value="1" data-r="zoom"></div>
      <div style="width:100%"><label class="lbl">Kecerahan</label><input type="range" min="60" max="150" value="100" data-r="terang"></div>
      <div class="grid g3" style="width:100%"><button class="tombol kaca2" data-aksi="putar">${ikon('putar')} Putar</button><button class="tombol bahaya" data-aksi="hapus">${ikon('sampah')} Hapus</button><button class="tombol" data-aksi="simpan">Simpan</button></div>
      <div class="redup kecil">Foto dikecilkan ke 256×256 piksel. Data lokasi (EXIF) tidak ikut tersimpan.</div></div>`,
    saatBuka: function (el) {
      cv = $('#kanvas', el); cx = cv.getContext('2d'); gambar();
      if (Sesi.boot.avatar) { var a = new Image(); a.onload = function () { img = a; gambar(); }; a.src = Sesi.boot.avatar; }
      $$('[data-f]', el).forEach(function (i) { i.addEventListener('change', function () { var f = i.files[0]; if (!f) return; if (f.size > 10 * 1024 * 1024) return toast('Foto maksimal 10 MB.', 'galat'); var u = URL.createObjectURL(f), x = new Image(); x.onload = function () { img = x; zoom = 1; ox = oy = 0; rot = 0; $('[data-r=zoom]', el).value = 1; gambar(); }; x.onerror = function () { toast('Format foto tidak didukung.', 'galat'); }; x.src = u; }); });
      $$('[data-r]', el).forEach(function (r) { r.addEventListener('input', function () { if (r.dataset.r === 'zoom') zoom = +r.value; else terang = +r.value; gambar(); }); });
      var seret = null;
      cv.addEventListener('pointerdown', function (e) { seret = { x: e.clientX - ox / 2, y: e.clientY - oy / 2 }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', function (e) { if (!seret) return; ox = (e.clientX - seret.x) * 2; oy = (e.clientY - seret.y) * 2; gambar(); });
      cv.addEventListener('pointerup', function () { seret = null; });
    },
    aksi: {
      putar: function () { rot = (rot + 90) % 360; gambar(); },
      hapus: function (t) { t.classList.add('sibuk'); T('profil.foto', { data: '' }).then(function () { Sesi.boot.avatar = ''; Sesi.terapkanBoot(Sesi.boot); Aplikasi.gambarAvatar(); m.tutup(); toast('Foto dihapus.', 'sukses'); Router.segarkanDiam(); }).catch(function (e) { t.classList.remove('sibuk'); galat(e); }); },
      simpan: function (t) {
        if (!img) return toast('Pilih foto dulu.', 'galat');
        var o = document.createElement('canvas'); o.width = o.height = 256; o.getContext('2d').drawImage(cv, 0, 0, 256, 256);
        var data = o.toDataURL('image/jpeg', .85); t.classList.add('sibuk');
        T('profil.foto', { data: data }).then(function (r) { Sesi.boot.avatar = r.avatar; Sesi.terapkanBoot(Sesi.boot); Aplikasi.gambarAvatar(); m.tutup(); toast('Foto profil diperbarui.', 'sukses'); Router.segarkanDiam(); }).catch(function (e) { t.classList.remove('sibuk'); galat(e); });
      }
    } });
}
