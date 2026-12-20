/* Halaman publik & Portal Klien: masuk admin (sandi + 2FA), terima undangan, portal klien (kode email),
   bayar/perpanjang, invoice cetak/PDF, cek keaslian invoice. Lalu proses mulai aplikasi. */
'use strict';

function layarMasuk(kartu, heroJudul) {
  return h`<div class="layar-masuk"><header class="bilah"><span class="logo"><span class="titik"></span>APM <span class="aksen">CONTROL</span></span><span class="bilah-kanan"><span class="lencana abu">PWA v${VERSI}</span></span></header>
    <div class="panggung"><div class="hero-teks"><div class="alis cyan">Portal keamanan · AES-256</div><h1 class="judul">${raw(heroJudul || 'APM <em>Control</em><br>Center')}</h1><p class="redup" style="font-size:16px;max-width:460px">Pusat kendali kredensial infrastruktur, peta arsitektur aplikasi, dan lisensi 1-Device / 1-Email dalam satu tempat.</p>
      <div class="kaca rapat status-aman" style="margin-top:26px;max-width:400px"><span class="ikon-bulat">${ikon('perisai')}</span><div class="isi-penuh"><b>Proteksi 2FA aktif</b><div class="redup kecil">Sesi otomatis terkunci 15 menit</div></div><span class="titik hijau"></span></div></div>
    <div>${kartu}</div></div></div>`;
}
function masukLayout() { document.body.classList.add('di-masuk'); Efek.partikel(); }

// ---------- Masuk admin ----------
Router.daftar('masuk', {
  judul: 'Masuk', akses: 'publik', shell: false,
  render: function (ctx) {
    if (Sesi.token()) { location.replace('#/dashboard'); return; }
    masukLayout(); var st = this.st = this.st || { tahap: 'sandi', tab: 0 };
    API.hangatkan('admin');
    var isi;
    if (st.tahap === '2fa' || st.tahap === 'daftar2fa') {
      isi = h`<button class="tombol-bulat" data-aksi="ulang" aria-label="Kembali">${ikon('kembali')}</button><div class="alis cyan" style="margin-top:14px">Langkah 2 dari 2</div><h2 class="judul" style="margin:6px 0 8px">Verifikasi <em>2FA</em></h2>
        ${st.tahap === 'daftar2fa' ? h`<p class="redup">Pertama kali: pindai kode QR ini dengan Google Authenticator atau aplikasi autentikator lain, lalu masukkan 6 digit kode.</p><div class="qr-kotak" id="qr"><div class="kerangka" style="height:170px"></div></div><div class="lencana cyan mono" style="display:flex;justify-content:center;margin:0 auto 6px;width:max-content;max-width:100%;white-space:normal;word-break:break-all">${st.secret.replace(/(.{4})/g, '$1 ').trim()}</div><div class="redup kecil" style="text-align:center;margin-bottom:12px">Tidak bisa memindai? Ketik kode di atas secara manual.</div>` : h`<p class="redup" style="margin-bottom:16px">Masukkan 6 digit kode dari aplikasi autentikator Anda.</p>`}
        <form data-form="kode"><label class="lbl">Kode 6-digit</label><div class="kotak-kode" id="kotakKode">${[0, 1, 2, 3, 4, 5].map(function (i) { return h`<input class="medan" inputmode="numeric" placeholder=" " aria-label="Digit ${i + 1}" ${i === 0 ? 'autofocus autocomplete="one-time-code"' : ''}>`; })}</div><input type="hidden" name="kode"><button class="tombol penuh" style="margin-top:18px">Verifikasi</button></form>
        <p class="redup kecil" style="text-align:center;margin-top:14px">HP autentikator hilang? Hubungi Super Admin (atau jalankan <span class="mono">reset2faSuperAdmin()</span> di Apps Script bila Anda Super Admin).</p>`;
    } else {
      isi = h`<div class="baris antara"><span class="lencana cyan">Portal keamanan</span><span class="kecil cyan">${ikon('perisai', 'k')} AES-256</span></div>
        <h1 class="judul" style="margin:14px 0 6px">APM <em>Control</em><br><em>Center</em></h1><p class="redup">Pusat kendali kredensial, arsitektur aplikasi, dan lisensi.</p>
        <div class="tab" data-pilih="${st.tab}" role="tablist"><span class="geser"></span><button role="tab" aria-selected="${st.tab === 0}" data-aksi="tab" data-t="0">Masuk</button><button role="tab" aria-selected="${st.tab === 1}" data-aksi="tab" data-t="1">Daftar admin</button></div>
        ${st.tab === 0 ? h`<form data-form="sandi"><div class="grup"><label class="lbl">Email</label><div class="ikon-medan">${ikon('surat')}<input class="medan" type="email" name="email" autocomplete="username" required value="${st.email || ''}"></div></div>
          <div class="grup"><label class="lbl">Kata sandi</label><div class="ikon-medan">${ikon('gembok')}<input class="medan" type="password" name="sandi" autocomplete="current-password" required><button type="button" data-aksi="intip" aria-label="Tampilkan sandi">${ikon('mata', 'k')}</button></div></div>
          <button class="tombol penuh denyut" style="margin-top:6px">Masuk</button></form>
          <div class="pisah"></div><a class="tombol kaca2 penuh" href="#/portal">${ikon('klien')} Masuk sebagai klien</a>`
        : h`<p class="redup" style="margin-bottom:14px">Pendaftaran admin hanya lewat undangan Super Admin. Tempel tautan undangan dari email atau WhatsApp Anda:</p><form data-form="undangan"><div class="grup"><input class="medan" name="tautan" placeholder="https://…#/undangan/…" required></div><button class="tombol penuh">Lanjutkan pendaftaran</button></form>`}`;
    }
    ctx.el.innerHTML = layarMasuk(h`<section class="kaca kartu-masuk masuk"><div>${isi}</div></section>`).__raw;
  },
  setelah: function (ctx) {
    var st = this.st;
    if (st.tahap === 'daftar2fa') qrSvg(st.uri).then(function (svg) { var q = $('#qr', ctx.el); if (q) q.innerHTML = svg; });
    var kotak = $('#kotakKode', ctx.el); if (kotak) pasangKotakKode(kotak);
  },
  aksi: {
    tab: function (t) { Halaman.masuk.st.tab = +t.dataset.t; Router.segarkanDiam(); },
    intip: function (t) { var i = t.parentNode.querySelector('input'); i.type = i.type === 'password' ? 'text' : 'password'; },
    ulang: function () { Halaman.masuk.st = { tahap: 'sandi', tab: 0, email: Halaman.masuk.st.email }; Router.segarkanDiam(); }
  },
  form: {
    sandi: function (d) { var st = Halaman.masuk.st; st.email = d.email; return T('auth.login', d).then(function (r) { Object.assign(st, r); Router.segarkanDiam(); }); },
    kode: function (d, f) {
      var st = Halaman.masuk.st;
      Data.hapusSemua();
      return T('auth.2fa', { tiket: st.tiket, kode: d.kode }, { lengkap: true, sesudah: [['auth.boot', {}], ['dash.data', {}]], token: '' }).then(function (res) {
        Sesi.simpan(res.data.token);
        var b = res.sesudah && res.sesudah[0];
        if (b && b.ok) Sesi.terapkanBoot(b.data);
        if (res.sesudah && res.sesudah[1] && res.sesudah[1].ok) Data.c[Data.kunci('dash.data', {})] = { d: res.sesudah[1].data, t: Date.now(), h: 0 };
        Halaman.masuk.st = null; if (navigator.vibrate) navigator.vibrate(30);
        toast('Selamat datang, ' + res.data.me.nama + '.', 'sukses');
        location.hash = '#/dashboard';
        Aplikasi.prefetchPeran(); tawarkanPasang();
      }, function (e) { $$('#kotakKode input', f).forEach(function (i) { i.value = ''; }); $('#kotakKode input', f).focus(); throw e; });
    },
    undangan: function (d) { var m = String(d.tautan).match(/undangan\/([A-Za-z0-9]+)/); if (!m) throw new ApiError('VALIDATION', 'Tautan undangan tidak valid.', { tautan: 'Periksa tautan' }); location.hash = '#/undangan/' + m[1]; }
  }
});
function pasangKotakKode(kotak) {
  var ins = $$('input', kotak), hidden = kotak.parentNode.querySelector('input[name=kode]');
  var sinkron = function () { hidden.value = ins.map(function (i) { return i.value; }).join(''); if (hidden.value.length === 6) kotak.closest('form').requestSubmit(); };
  ins.forEach(function (inp, i) {
    inp.addEventListener('input', function () { var v = inp.value.replace(/\D/g, ''); if (v.length > 1) { v.split('').slice(0, 6 - i).forEach(function (c, j) { ins[i + j].value = c; }); (ins[Math.min(5, i + v.length)]).focus(); } else { inp.value = v; if (v && ins[i + 1]) ins[i + 1].focus(); } sinkron(); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Backspace' && !inp.value && ins[i - 1]) ins[i - 1].focus(); });
    inp.addEventListener('paste', function (e) { var v = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!v) return; e.preventDefault(); v.split('').forEach(function (c, j) { if (ins[j]) ins[j].value = c; }); sinkron(); });
  });
}

// ---------- Terima undangan admin ----------
Router.daftar('undangan', {
  judul: 'Daftar Admin', akses: 'publik', shell: false,
  render: function (ctx) {
    masukLayout(); var token = ctx.params[0], self = this;
    return T('undangan.info', { token: token }, { token: '' }).then(function (u) {
      self.token = token;
      ctx.el.innerHTML = layarMasuk(h`<section class="kaca kartu-masuk masuk"><div><div class="alis cyan">Undangan admin</div><h2 class="judul" style="margin:6px 0">Buat <em>Akun</em></h2><p class="redup" style="margin-bottom:16px">Anda diundang sebagai <b>Admin Support</b> untuk <b>${u.email}</b>.</p>
        <form data-form="daftar"><div class="grup"><label class="lbl">Nama lengkap</label><input class="medan" name="nama" required autocomplete="name"></div>
        <div class="grup"><label class="lbl">Kata sandi</label><input class="medan" type="password" name="sandi" data-meter="mDaftar" minlength="12" required autocomplete="new-password"><div class="meter" id="mDaftar"><i></i></div><div class="redup kecil" style="margin-top:4px">Minimal 12 karakter: huruf besar, huruf kecil, angka, simbol.</div></div>
        <div class="grup"><label class="lbl">Ulangi kata sandi</label><input class="medan" type="password" name="ulang" required autocomplete="new-password"></div>
        <button class="tombol penuh">Lanjut ke 2FA</button></form></div></section>`, 'Bergabung<br>dengan <em>Tim</em>').__raw;
      pasangMeter(ctx.el);
    }, function (e) { ctx.el.innerHTML = layarMasuk(h`<section class="kaca kartu-masuk">${kosong('awas', 'Undangan tidak berlaku', e.message, h`<a class="tombol" style="margin-top:14px" href="#/masuk">Ke halaman masuk</a>`)}</section>`).__raw; });
  },
  form: { daftar: function (d) { if (d.sandi !== d.ulang) throw new ApiError('VALIDATION', 'Kata sandi tidak sama.', { ulang: 'Tidak sama' }); return T('undangan.terima', { token: Halaman.undangan.token, nama: d.nama, sandi: d.sandi }, { token: '' }).then(function (r) { Halaman.masuk.st = Object.assign({ tab: 0 }, r); location.hash = '#/masuk'; }); } }
});

// ---------- Portal Klien ----------
var PortalSt = { tahap: 'email' };
Router.daftar('portal', {
  judul: 'Portal Klien', akses: 'publik', shell: false, kerangka: 'kartu',
  muat: function () { return Sesi.tokenKlien() ? [['portal.boot', {}]] : []; },
  render: function (ctx) {
    if (!Sesi.tokenKlien()) return this.masuk(ctx);
    document.body.classList.remove('di-masuk'); Efek.partikel();
    var self = this;
    return ambilHal(ctx).then(function (r) {
      var d = self.d = r[0];
      var perluPerpanjang = d.lisensi.filter(function (l) { return l.jenis === 'langganan' && l.berakhir && (new Date(l.berakhir) - new Date()) / 864e5 < 14; });
      ctx.el.innerHTML = h`<header class="bilah"><span class="logo"><span class="titik"></span>PORTAL <span class="aksen">KLIEN</span></span><span class="bilah-kanan"><span class="redup kecil potong" style="max-width:140px">${d.me.nama}</span><button class="tombol-bulat" data-aksi="keluar" aria-label="Keluar">${ikon('keluar')}</button></span></header>
        <main class="tata" style="display:block;max-width:880px"><div class="kepala"><div><div class="alis">Lisensi & aplikasi Anda</div><h1 class="judul">Beranda <em>Lisensi</em></h1></div></div>
        <div class="grid g-form masuk">${d.lisensi.length ? d.lisensi.map(function (l) {
          var sisa = l.berakhir ? Math.ceil((new Date(l.berakhir) - new Date()) / 864e5) : null;
          return h`<section class="kaca pekat tilt"><div class="baris antara"><h2 class="judul-kartu">${l.app}</h2>${sisa !== null && sisa <= 7 && l.status === 'active' ? h`<span class="lencana kuning">H-${Math.max(0, sisa)} Berakhir</span>` : lencanaStatus(l.status)}</div>
            <div class="mono cyan" style="margin:6px 0">${l.kunci}</div>
            <div class="redup kecil">${l.jenis === 'langganan' ? 'Berakhir: ' + tgl(l.berakhir, 1) : 'Lifetime'} · ${l.terikat ? '1 perangkat terikat' : 'Belum terikat perangkat'}</div>
            <div class="redup kecil">Reset perangkat: ${l.reset_terpakai}/${d.batas_reset} tahun ini${l.minta_reset ? ' · permintaan sedang ditinjau' : ''}</div>
            <div class="baris bungkus" style="margin-top:14px"><a class="tombol kecil" href="#/bayar/${l.id}">${ikon('bayar', 'k')} ${l.status === 'pending' ? 'Bayar' : 'Perpanjang'}</a>${l.terikat && !l.minta_reset && l.status === 'active' ? h`<button class="tombol kecil kaca2" data-aksi="reset" data-id="${l.id}">${ikon('hp', 'k')} Ganti perangkat</button>` : ''}<button class="tombol kecil kaca2" data-aksi="salin" data-k="${l.kunci}">${ikon('salin', 'k')}</button></div></section>`;
        }) : h`<section class="kaca">${kosong('kunci', 'Belum ada lisensi', 'Lisensi Anda akan muncul di sini setelah dibuat admin.')}</section>`}</div>
        ${perluPerpanjang.length ? h`<section class="kaca banner-cta masuk" style="margin-top:14px"><h2 class="judul-kartu">Perpanjang <span class="aksen">sekarang</span></h2><p class="redup" style="margin:8px auto 16px;max-width:420px">Hindari gangguan layanan dengan memperpanjang lisensi sebelum tanggal jatuh tempo.</p><a class="tombol denyut" href="#/bayar/${perluPerpanjang[0].id}">Perpanjang</a></section>` : ''}
        <section class="kaca pekat masuk" style="margin-top:14px"><h2 class="judul-kartu" style="margin-bottom:10px">Riwayat Pembelian & Invoice</h2>
          ${d.pembayaran.length ? d.pembayaran.map(function (b) { return h`<div class="item"><div class="isi-penuh"><b>${rp(b.jumlah)}</b><div class="sub">${tgl(b.tanggal, 1)} · ${b.metode}${b.catatan && b.status === 'ditolak' ? ' · ' + b.catatan : ''}</div></div>${b.invoice_no ? h`<a class="tombol kecil" href="#/invoice/${b.id}">${ikon('unduh', 'k')} Invoice</a>` : lencanaStatus(b.status)}</div>`; }) : h`<div class="redup kecil">Belum ada transaksi.</div>`}</section>
        <section class="kaca masuk" style="margin-top:14px"><h2 class="judul-kartu" style="margin-bottom:8px">Bantuan</h2><p class="redup kecil" style="margin-bottom:12px">Ada kendala lisensi atau pembayaran? Hubungi admin ${d.usaha}.</p><div class="baris bungkus">${d.wa_admin ? h`<a class="tombol" target="_blank" rel="noopener" href="https://wa.me/62${String(d.wa_admin).slice(1)}">${ikon('wa')} WhatsApp</a>` : ''}${d.telegram_admin ? h`<a class="tombol kaca2" target="_blank" rel="noopener" href="https://t.me/${String(d.telegram_admin).replace('@', '')}">${ikon('kirim')} Telegram</a>` : ''}</div></section></main>`.__raw;
    });
  },
  masuk: function (ctx) {
    masukLayout(); API.hangatkan('klien');
    var st = PortalSt;
    ctx.el.innerHTML = layarMasuk(h`<section class="kaca kartu-masuk masuk"><div><span class="lencana cyan">Portal klien</span><h1 class="judul" style="margin:14px 0 6px">Masuk <em>Klien</em></h1>
      ${st.tahap === 'email' ? h`<p class="redup" style="margin-bottom:16px">Masukkan email yang terdaftar saat pembelian. Kami kirim kode masuk 6 digit.</p><form data-form="email"><div class="grup ikon-medan">${ikon('surat')}<input class="medan" type="email" name="email" required autocomplete="email" value="${st.email || ''}"></div><button class="tombol penuh denyut">Kirim kode</button></form>`
        : h`<p class="redup" style="margin-bottom:16px">Kode dikirim ke <b>${st.email}</b> bila email terdaftar. Cek juga folder spam.</p><form data-form="kode"><label class="lbl">Kode 6-digit</label><div class="kotak-kode" id="kotakKode">${[0, 1, 2, 3, 4, 5].map(function (i) { return h`<input class="medan" inputmode="numeric" placeholder=" " aria-label="Digit ${i + 1}" ${i === 0 ? 'autofocus autocomplete="one-time-code"' : ''}>`; })}</div><input type="hidden" name="kode"><button class="tombol penuh" style="margin-top:18px">Masuk</button></form><button class="tombol kaca2 penuh" style="margin-top:10px" data-aksi="gantiEmail">Ganti email</button>`}
      <div class="pisah"></div><a class="kecil redup" href="#/masuk">Masuk sebagai admin →</a></div></section>`, 'Lisensi<br>di <em>Genggaman</em>').__raw;
  },
  setelah: function (ctx) { var k = $('#kotakKode', ctx.el); if (k) pasangKotakKode(k); },
  form: {
    email: function (d) { return T('portal.mintaKode', d, { token: '' }).then(function () { PortalSt = { tahap: 'kode', email: d.email }; toast('Kode masuk dikirim bila email terdaftar.', 'sukses'); Router.segarkanDiam(); }); },
    kode: function (d) { return T('portal.masuk', { email: PortalSt.email, kode: d.kode }, { token: '', lengkap: true, sesudah: [['portal.boot', {}]] }).then(function (res) { Data.hapusSemua(); Sesi.gantiToken(res.data.token); var b = res.sesudah && res.sesudah[0]; if (b && b.ok) Data.c[Data.kunci('portal.boot', {})] = { d: b.data, t: Date.now(), h: 0 }; PortalSt = { tahap: 'email' }; Router.tampilkan(); tawarkanPasang(); }); }
  },
  aksi: {
    gantiEmail: function () { PortalSt = { tahap: 'email', email: PortalSt.email }; Router.segarkanDiam(); },
    keluar: function () { Sesi.keluar('Anda sudah keluar.'); },
    salin: function (t) { salinTeks(t.dataset.k).then(function () { toast('License key disalin.', 'sukses'); }); },
    reset: function (t) { return konfirmasi({ judul: 'Ganti perangkat?', pesan: 'Admin akan meninjau permintaan Anda. Setelah disetujui, Anda bisa masuk dari perangkat baru.', alasan: 1, alasanWajib: 1, ya: 'Kirim permintaan' }).then(function (d) { if (d) return simpan('portal.resetPerangkat', { lisensi_id: t.dataset.id, alasan: d.alasan }, { pesan: 'Permintaan reset terkirim.' }); }); }
  }
});

Router.daftar('bayar', {
  judul: 'Bayar Lisensi', akses: 'klien', shell: false,
  muat: function () { return [['portal.boot', {}]]; },
  render: function (ctx) {
    document.body.classList.remove('di-masuk');
    var self = this;
    return ambilHal(ctx).then(function (r) {
      var d = self.d = r[0], l = d.lisensi.filter(function (x) { return x.id === ctx.params[0]; })[0];
      if (!l) { location.replace('#/portal'); return; }
      self.l = l;
      ctx.el.innerHTML = h`<main class="tata" style="display:block;max-width:640px">${kembali('#/portal')}<h1 class="judul" style="margin-bottom:4px">Bayar <em>Lisensi</em></h1><p class="redup" style="margin-bottom:16px">${l.app} · <span class="mono">${l.kunci}</span></p>
        <h2 class="judul-kartu" style="margin-bottom:10px">Pilih Metode Pembayaran</h2>
        <div class="masuk">${d.metode.length ? d.metode.map(function (m) { return h`<div class="kaca rapat" style="margin-bottom:10px"><div class="baris"><span class="cyan">${ikon(m.tipe === 'qris' ? 'qr' : m.tipe === 'ewallet' ? 'dompet' : 'bank', 'b')}</span><div class="isi-penuh"><b>${m.label}</b>${m.nomor ? h`<div class="mono cyan">${m.nomor}</div>` : ''}${m.atas_nama ? h`<div class="redup kecil">a.n. ${m.atas_nama}</div>` : ''}</div>${m.nomor ? h`<button class="tombol kecil kaca2" data-aksi="salin" data-k="${m.nomor.replace(/\D/g, '')}">Salin</button>` : ''}${m.ada_gambar ? h`<button class="tombol kecil" data-aksi="qris" data-id="${m.id}">Lihat QR</button>` : ''}</div></div>`; }) : h`<div class="kaca rapat redup">Metode pembayaran belum diatur. Hubungi admin.</div>`}</div>
        <form class="kaca pekat masuk" data-form="bayar" style="margin-top:14px"><h2 class="judul-kartu" style="margin-bottom:12px">Konfirmasi Transfer</h2>
          <div class="grid g2"><div class="grup"><label class="lbl">Nominal (Rp)</label><input class="medan mono" name="jumlah" inputmode="numeric" required placeholder="1.500.000" oninput="var v=this.value.replace(/\\D/g,'');this.value=v?Number(v).toLocaleString('id-ID'):''"></div><div class="grup"><label class="lbl">Tanggal transfer</label><input class="medan" type="date" name="tanggal" value="${hariIni()}" max="${hariIni()}" required></div></div>
          <div class="grup"><label class="lbl">Metode yang dipakai</label><select class="medan" name="metode">${d.metode.map(function (m) { return h`<option>${m.label}</option>`; })}<option>Lainnya</option></select></div>
          <div class="grup"><label class="lbl">No. referensi (opsional)</label><input class="medan" name="referensi"></div>
          <label class="lbl">Unggah bukti transfer</label><label class="unggah" id="zona">${ikon('unggah')}<b id="namaBerkas">Ketuk untuk pilih JPG, PNG, atau PDF</b><span class="kecil">Maksimal 5 MB</span><input type="file" name="berkas" accept="image/jpeg,image/png,image/webp,application/pdf" hidden></label>
          <button class="tombol penuh denyut" style="margin-top:16px">${ikon('kirim')} Kirim Bukti</button></form></main>`.__raw;
      var inp = $('input[name=berkas]', ctx.el), zona = $('#zona', ctx.el);
      inp.addEventListener('change', function () { $('#namaBerkas', ctx.el).textContent = inp.files[0] ? inp.files[0].name : 'Ketuk untuk pilih berkas'; });
      ['dragover', 'dragleave', 'drop'].forEach(function (ev) { zona.addEventListener(ev, function (e) { e.preventDefault(); zona.classList.toggle('seret', ev === 'dragover'); if (ev === 'drop' && e.dataTransfer.files[0]) { inp.files = e.dataTransfer.files; inp.dispatchEvent(new Event('change')); } }); });
    });
  },
  form: { bayar: function (d, f) {
    return siapkanBerkas(f.berkas.files[0]).then(function (bukti) {
      if (!bukti) throw new ApiError('VALIDATION', 'Unggah bukti transfer.', { berkas: 'Wajib' });
      return T('portal.bayar', { lisensi_id: Halaman.bayar.l.id, jumlah: d.jumlah.replace(/\D/g, ''), tanggal: d.tanggal, metode: d.metode, referensi: d.referensi, bukti: bukti }, { sesudah: [['portal.boot', {}]] });
    }).then(function () { toast('Bukti terkirim. Admin akan memverifikasi secepatnya.', 'sukses'); if (navigator.vibrate) navigator.vibrate(30); location.hash = '#/portal'; });
  } },
  aksi: {
    salin: function (t) { salinTeks(t.dataset.k).then(function () { toast('Nomor disalin.', 'sukses'); }); },
    qris: function (t) { var m = lembar({ judul: 'QRIS', alis: 'Pindai dengan aplikasi bank / e-wallet', isi: raw('<div class="kerangka" style="height:300px"></div>') }); Q('metode.gambar', { id: t.dataset.id }, { ttl: 3600e3 }).then(function (r) { m.isi(raw('<img alt="QRIS" style="width:100%;border-radius:16px;background:#fff" src="' + esc(r.data) + '">')); }).catch(function (e) { m.tutup(); galat(e); }); }
  }
});

// ---------- Invoice (cetak / simpan PDF) & cek keaslian ----------
Router.daftar('invoice', {
  judul: 'Invoice', akses: 'publik', shell: false,
  render: function (ctx) {
    var klien = !Sesi.token() && Sesi.tokenKlien();
    if (!Sesi.token() && !klien) { location.replace('#/portal'); return; }
    document.body.classList.remove('di-masuk');
    return Q(klien ? 'portal.invoice' : 'invoice.data', { id: ctx.params[0] }).then(function (v) {
      var link = location.origin + location.pathname + '#/cek/' + v.no + '.' + v.tanda;
      ctx.el.innerHTML = h`<main class="tata" style="display:block;max-width:820px"><div class="baris antara jangan-cetak" style="margin-bottom:14px"><a class="tombol-bulat" href="${klien ? '#/portal' : '#/pembayaran?f=terverifikasi'}" aria-label="Kembali">${ikon('kembali')}</a><button class="tombol" onclick="window.print()">${ikon('cetak')} Cetak / Simpan PDF</button></div>
        <article class="invoice"><div class="baris antara atas"><div><h1>INVOICE</h1><div class="redup">${v.no}</div></div><div style="text-align:right"><b>${v.usaha.nama}</b><div class="redup">${v.usaha.alamat}</div>${v.usaha.npwp ? h`<div class="redup">NPWP ${v.usaha.npwp}</div>` : ''}${v.usaha.izin ? h`<div class="redup">${v.usaha.izin}</div>` : ''}${v.usaha.wa ? h`<div class="redup">WA ${v.usaha.wa}</div>` : ''}</div></div>
          <div class="baris antara atas" style="margin-top:22px"><div><div class="redup">Ditagihkan kepada</div><b>${v.klien.nama}</b><div>${v.klien.email}</div>${v.klien.wa ? h`<div>${v.klien.wa}</div>` : ''}</div><div style="text-align:right"><div class="redup">Tanggal invoice</div><b>${tgl(v.tanggal, 1)}</b><div class="redup" style="margin-top:6px">Dibayar ${tgl(v.tanggal_bayar, 1)} via ${v.metode}</div></div></div>
          <table><thead><tr><th>Deskripsi</th><th class="kanan">Jumlah</th></tr></thead><tbody><tr><td>${v.item.nama}<div class="redup">License key ${v.item.kunci}</div></td><td class="kanan">${rp(v.subtotal)}</td></tr>
            ${v.pajak ? h`<tr><td>${v.pajak_nama} (termasuk)</td><td class="kanan">${rp(v.pajak)}</td></tr>` : ''}<tr class="total"><td>Total dibayar</td><td class="kanan">${rp(v.total)}</td></tr></tbody></table>
          <div class="baris antara" style="align-items:flex-end"><div><b style="color:#059669">LUNAS</b><div class="redup" style="max-width:380px;margin-top:6px">Pindai QR untuk memeriksa keaslian invoice ini.${v.pajak ? '' : ' Invoice ini tidak memuat pajak.'}</div></div><div class="qr" id="qrInv"></div></div></article></main>`.__raw;
      qrSvg(link).then(function (s) { var q = $('#qrInv', ctx.el); if (q) q.innerHTML = s; });
    });
  }
});
Router.daftar('cek', {
  judul: 'Cek Invoice', akses: 'publik', shell: false,
  render: function (ctx) {
    masukLayout();
    return T('invoice.cek', { kode: ctx.params[0] }, { token: '' }).then(function (r) {
      ctx.el.innerHTML = layarMasuk(h`<section class="kaca kartu-masuk masuk" style="text-align:center">${r.sah ? h`<div class="kosong">${ikon('cekbulat')}<b class="hijau" style="font-size:20px">Invoice ASLI</b><div>Diterbitkan oleh ${r.usaha}</div></div><div class="kaca pekat rapat" style="text-align:left">${[['Nomor', r.no], ['Tanggal', tgl(r.tanggal, 1)], ['Total', rp(r.total)], ['Klien', r.klien]].map(function (x) { return h`<div class="baris antara" style="padding:5px 0"><span class="redup">${x[0]}</span><b>${x[1]}</b></div>`; })}</div>` : h`<div class="kosong">${ikon('awas')}<b class="merah" style="font-size:20px">Tidak terverifikasi</b><div>Invoice ini tidak ditemukan atau kodenya telah diubah.</div></div>`}</section>`, 'Cek <em>Keaslian</em><br>Invoice').__raw;
    });
  }
});

// ============================================================
// MULAI APLIKASI
// ============================================================
function tawarkanPasang() { if (!Aplikasi.pasang) return; setTimeout(function () { var el = document.createElement('div'); el.className = 'toast'; el.style.pointerEvents = 'auto'; el.innerHTML = ikon('pasang').__raw + '<div class="isi-penuh"><b>Pasang APM di layar utama?</b><div class="redup kecil">Buka lebih cepat seperti aplikasi.</div></div><button class="tombol kecil">Pasang</button>'; ($('.toasts') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toasts' }))).appendChild(el); $('button', el).onclick = function () { if (Aplikasi.pasang) { Aplikasi.pasang.prompt(); Aplikasi.pasang = null; } el.remove(); }; setTimeout(function () { el.remove(); }, 12000); }, 2500); }
function mulai() {
  Efek.pasangLatar();
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); Aplikasi.pasang = e; var k = $('#kartuPasang'); if (k) k.hidden = false; });
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('./sw.js').then(function (reg) {
      reg.addEventListener('updatefound', function () { var w = reg.installing; w && w.addEventListener('statechange', function () { if (w.state === 'installed' && navigator.serviceWorker.controller) { var el = document.createElement('div'); el.className = 'toast'; el.innerHTML = ikon('segarkan').__raw + '<div class="isi-penuh"><b>Versi baru tersedia</b></div><button class="tombol kecil">Muat ulang</button>'; ($('.toasts') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toasts' }))).appendChild(el); $('button', el).onclick = function () { location.reload(); }; } }); });
    }).catch(function () { });
  }
  addEventListener('hashchange', function () { var p = $('.panel-notif'); if (p) p.remove(); Router.tampilkan(); });
  // Polling adaptif notifikasi: hanya saat tab terlihat (60 dtk aktif, 180 dtk diam)
  var aktifTerakhir = Date.now(); ['pointerdown', 'keydown'].forEach(function (e) { addEventListener(e, function () { aktifTerakhir = Date.now(); }, { passive: true }); });
  (function poll() { setTimeout(function () { if (!document.hidden && Sesi.token() && Sesi.boot) Aplikasi.segarkanBadge(true); poll(); }, Date.now() - aktifTerakhir > 120000 ? 180000 : 60000); })();
  // Prefetch saat kursor/jari mendekati menu
  var niat = {};
  ['mouseover', 'touchstart', 'focusin'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#/"], [data-href]'); if (!a || !Sesi.token()) return;
      var href = a.getAttribute('data-href') || a.getAttribute('href'), seg = href.slice(2).split('?')[0].split('/'), d = Halaman[seg[0]];
      if (!d || !d.muat || Date.now() - (niat[href] || 0) < 30000) return;
      niat[href] = Date.now(); Data.prefetch(d.muat({}, seg.slice(1)), true);
    }, { passive: true });
  });
  // F5 tanpa menunggu: gambar dari boot & cache tersimpan, lalu segarkan diam-diam
  var bootLama = Sesi.token() && Sesi.bootTersimpan();
  if (Sesi.token() || Sesi.tokenKlien()) Data.pulihkanSesi();
  if (bootLama) {
    Sesi.terapkanBoot(bootLama); Router.tampilkan();
    API.panggil('auth.boot', {}, { diam: true }).then(function (b) { if (hashData(b) !== hashData(bootLama)) { Sesi.terapkanBoot(b); document.getElementById('app').dataset.shell = ''; Router.segarkanDiam(); } }).catch(function () { });
    Aplikasi.prefetchPeran();
  } else Router.tampilkan();
}
document.addEventListener('DOMContentLoaded', mulai);
