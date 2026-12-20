/* APM Control Center — inti klien: API, cache SWR, sesi, router, UI, kripto brankas.
   Pola gas-scale-turbo2: 1 klik ≤ 1 panggilan, kembali ke menu = 0 panggilan, F5 tanpa menunggu. */
'use strict';
var CFG = window.CONFIG || {};
var VERSI = '1.0.0';

// ---------- Utilitas & HTML aman ----------
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function raw(s) { return { __raw: String(s) }; }
function nilaiH(v) { if (v == null || v === false) return ''; if (Array.isArray(v)) return v.map(nilaiH).join(''); if (v.__raw !== undefined) return v.__raw; return esc(v); }
/** Template HTML: semua nilai otomatis di-escape kecuali dibungkus raw() atau h``. */
function h(str) { var out = '', a = arguments; for (var i = 0; i < str.length; i++) { out += str[i]; if (i + 1 < a.length) out += nilaiH(a[i + 1]); } return raw(out); }
function ikon(n, c) { return raw('<svg class="ik ' + (c || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'); }
function $(s, el) { return (el || document).querySelector(s); }
function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function hashData(d) { var s = JSON.stringify(d), x = 5381; for (var i = 0; i < s.length; i++) x = ((x << 5) + x + s.charCodeAt(i)) | 0; return x; }
var BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
var BULAN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function rp(n) { return 'Rp ' + Math.round(Number(n) || 0).toLocaleString('id-ID'); }
function rpRingkas(n) { n = Number(n) || 0; return n >= 1e9 ? 'Rp ' + (n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M' : n >= 1e6 ? 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' Jt' : rp(n); }
function tgl(s, panjang) { if (!s) return '-'; var m = String(s).match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return s; return Number(m[3]) + ' ' + (panjang ? BULAN_P : BULAN)[Number(m[2]) - 1] + ' ' + m[1]; }
function waktu(s) { if (!s) return '-'; var m = String(s).match(/T(\d{2}):(\d{2})/); return tgl(s) + (m ? ', ' + m[1] + '.' + m[2] + ' WIB' : ''); }
function relatif(s) { var t = Date.parse(s); if (!t) return ''; var d = (Date.now() - t) / 1000; return d < 60 ? 'baru saja' : d < 3600 ? Math.floor(d / 60) + ' menit lalu' : d < 86400 ? Math.floor(d / 3600) + ' jam lalu' : d < 604800 ? Math.floor(d / 86400) + ' hari lalu' : tgl(s); }
function hariIni() { return new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); }
function inisial(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
function bacaForm(f) { var o = {}; new FormData(f).forEach(function (v, k) { o[k] = typeof v === 'string' ? v.trim() : v; }); $$('input[type=checkbox]', f).forEach(function (c) { if (c.name) o[c.name] = c.checked; }); return o; }
function salinTeks(t) { return navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject(); }
function b64u(buf) { var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function b64uDec(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
function muatSkrip(src) { return new Promise(function (ok, gagal) { if ($('script[src="' + src + '"]')) return ok(); var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = gagal; document.head.appendChild(s); }); }
function qrSvg(teks) { return muatSkrip('./js/qrcode.js').then(function () { var q = window.qrcode(0, 'M'); q.addData(teks); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }); }
function logoMerek(nama) {
  var k = String(nama || '').toLowerCase().replace(/[^a-z]/g, ''), m = null;
  Object.keys(window.MEREK || {}).some(function (x) { if (k.indexOf(x) > -1) { m = MEREK[x]; return true; } });
  return m ? raw('<svg class="logo-merek" viewBox="0 0 24 24" role="img" aria-label="' + esc(m.t) + '"><path fill="' + m.w + '" d="' + m.p + '"/></svg>') : null;
}
var GAGAL_BARU_SAJA = false;

// ---------- Bilah progres ----------
var Muat = { n: 0, el: null, mulai: function () { this.el = this.el || $('#muatBilah'); this.n++; if (this.el) { this.el.style.opacity = 1; this.el.style.width = '70%'; } }, selesai: function () { this.n = Math.max(0, this.n - 1); if (!this.n && this.el) { var el = this.el; el.style.width = '100%'; setTimeout(function () { el.style.opacity = 0; el.style.width = 0; }, 250); } } };

// ---------- Klien API (POST text/plain = tanpa preflight CORS) ----------
var BACA = {};
function aksiBaca(d) { d.split(/\s+/).forEach(function (a) { if (a) BACA[a] = 1; }); }
aksiBaca('auth.boot dash.data brankas.list brankas.status arsi.list klien.list lisensi.detail bayar.list bayar.bukti invoice.data audit.list admin.list notif.list atur.data metode.list metode.gambar metode.gambarAdmin portal.boot portal.invoice invoice.cek undangan.info');
function ApiError(code, message, fields) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; }
ApiError.prototype = Object.create(Error.prototype);
var API = {
  lastMs: 0, putus: false,
  panggil: function (action, payload, o) {
    o = o || {};
    var self = this, req = { action: action, token: o.token !== undefined ? o.token : Sesi.tokenUntuk(action), payload: payload || {} };
    if (o.sesudah) req.payload._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim(req, o, 0).then(function (res) {
      if (!o.diam) Muat.selesai();
      if (res.tokenBaru) Sesi.gantiToken(res.tokenBaru);
      if (res.ms != null) self.lastMs = res.ms;
      if (!res.ok) {
        var er = res.error || {};
        if (er.code === 'AUTH_REQUIRED' && !o.tanpaUsir) Sesi.berakhir(er.message);
        throw new ApiError(er.code, er.message, er.fields);
      }
      if (!BACA[action] && action !== 'batch' && !o.tanpaInvalidasi) Data.setelahTulis(o.sesudah, res.sesudah);
      return o.lengkap ? res : res.data;
    }, function (err) {
      if (!o.diam) Muat.selesai();
      throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.');
    });
  },
  _kirim: function (req, o, coba) {
    var self = this, ctrl = window.AbortController ? new AbortController() : null;
    var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
    var bolehUlang = BACA[req.action] || req.action === 'batch';
    if (!CFG.GAS_API_URL || /XXXX/.test(CFG.GAS_API_URL)) return Promise.reject(new ApiError('SETUP', 'Alamat backend belum diisi di js/config.js.'));
    return fetch(CFG.GAS_API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
      .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons bukan JSON. Periksa URL /exec dan akses "Anyone".'); } })
      .then(function (res) {
        self.putus = false;
        if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        return res;
      }, function (err) {
        clearTimeout(batas);
        if (err instanceof ApiError) throw err;
        if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
        self.putus = true;
        throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak dapat terhubung ke server. Periksa internet Anda.');
      });
  },
  hangatkan: function (l) { try { var k = 'warm_' + l, t = +sessionStorage.getItem(k) || 0; if (Date.now() - t < 240000 || !CFG.GAS_API_URL) return; sessionStorage.setItem(k, Date.now()); fetch(CFG.GAS_API_URL + '?w=' + l, { mode: 'no-cors' }).catch(function () { }); } catch (e) { } }
};

// ---------- Lapisan data: SWR + dedupe + epoch + batch per tik + prefetch ----------
var Data = {
  c: {}, inflight: {}, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ambil: function (a, p, o) {
    o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
    this.dipakai[k] = 1;
    if (e && !o.paksa && !e.tulis) { if (e.basi || Date.now() - e.t > segar) this._jaringan(a, p, k, true); return Promise.resolve(e.d); }
    return this._jaringan(a, p, k, false);
  },
  _jaringan: function (a, p, k, latar) {
    var self = this, ep = this.epoch;
    if (this.inflight[k]) return this.inflight[k];
    var pr = this._antre(a, p, latar).then(function (d) {
      delete self.inflight[k];
      if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], hh = hashData(d);
      self.c[k] = { d: d, t: Date.now(), h: hh };
      self.simpanSesi();
      if (latar && lama && lama.h !== hh && self.dipakai[k]) Router.segarkanDiam();
      return d;
    }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
    this.inflight[k] = pr; return pr;
  },
  _antre: function (a, p, diam) {
    var self = this;
    return new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
      self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
    });
  },
  _kirimAntre: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) {
      var paket = q.splice(0, 10);
      if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, j.p, { diam: j.diam }).then(j.ok, j.gagal); continue; }
      (function (paket) {
        API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: paket.every(function (j) { return j.diam; }) }).then(function (hasil) {
          paket.forEach(function (j, i) {
            var r = hasil[i] || {};
            if (r.tokenBaru) Sesi.gantiToken(r.tokenBaru);
            if (r.ok) j.ok(r.data);
            else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
          });
        }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
      })(paket);
    }
  },
  setelahTulis: function (minta, hasil) {
    this.epoch++; var c = this.c, self = this;
    Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
    (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
    this.simpanSesi();
  },
  hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; try { Object.keys(sessionStorage).forEach(function (k) { if (/^(swr_|boot_)/.test(k)) sessionStorage.removeItem(k); }); } catch (e) { } },
  prefetch: function (daftar, segera) {
    var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
    if (segera) f(); else if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
  },
  simpanSesi: debounce(function () { try { var o = {}, c = Data.c; Object.keys(c).filter(function (k) { return !/^(brankas\.status|bayar\.bukti|metode\.gambar)/.test(k); }).sort(function (a, b) { return c[b].t - c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = c[k]; }); sessionStorage.setItem('swr_' + Sesi.uid(), JSON.stringify(o)); } catch (e) { } }, 1200),
  pulihkanSesi: function () { try { var o = JSON.parse(sessionStorage.getItem('swr_' + Sesi.uid()) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; Data.c[k] = o[k]; }); } catch (e) { } }
};
function Q(a, p, o) { return Data.ambil(a, p, o); }
function T(a, p, o) { return API.panggil(a, p, o); }

// ---------- Sesi (token di sessionStorage per tab) ----------
var Sesi = {
  boot: null, ct: null,
  token: function () { return sessionStorage.getItem('apm_t') || ''; },
  tokenKlien: function () { return sessionStorage.getItem('apm_ct') || ''; },
  tokenUntuk: function (a) { return /^(portal\.|metode\.gambar$)/.test(a) && a !== 'portal.mintaKode' && a !== 'portal.masuk' ? this.tokenKlien() : this.token(); },
  gantiToken: function (t) { var p = this._isi(t); if (!p) return; sessionStorage.setItem(p.k === 'c' ? 'apm_ct' : 'apm_t', t); },
  _isi: function (t) { try { return JSON.parse(atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))); } catch (e) { return null; } },
  uid: function () { var p = this._isi(this.token() || this.tokenKlien()); return p ? p.u : 'x'; },
  adalahSuper: function () { return !!(this.boot && this.boot.me.peran === 'super_admin'); },
  simpan: function (token) { this.gantiToken(token); },
  terapkanBoot: function (b) { this.boot = b; try { sessionStorage.setItem('boot_' + this.uid(), JSON.stringify(b)); } catch (e) { } },
  bootTersimpan: function () { try { return JSON.parse(sessionStorage.getItem('boot_' + this.uid()) || 'null'); } catch (e) { return null; } },
  keluar: function (pesan) { var klien = !!this.tokenKlien() && !this.token(); Data.hapusSemua(); sessionStorage.removeItem('apm_t'); sessionStorage.removeItem('apm_ct'); this.boot = null; Brankas.kunci(); if (pesan) toast(pesan, 'info'); location.hash = klien ? '#/portal' : '#/masuk'; },
  berakhir: debounce(function (m) { Sesi.keluar(m || 'Sesi berakhir. Silakan masuk lagi.'); }, 50)
};

// ---------- Brankas: AES-256-GCM di browser, kunci dari frasa (PBKDF2 310.000x) ----------
var Brankas = {
  _k: null, _t: null,
  terbuka: function () { return !!this._k; },
  kunci: function () { this._k = null; clearTimeout(this._t); },
  _jaga: function () { var s = this; clearTimeout(this._t); this._t = setTimeout(function () { s.kunci(); }, 15 * 60e3); },
  turunkan: function (frasa, salt) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(frasa), 'PBKDF2', false, ['deriveKey']).then(function (km) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64uDec(salt), iterations: 310000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
  },
  _enk: function (k, teks) { var iv = crypto.getRandomValues(new Uint8Array(12)); return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(teks)).then(function (ct) { return 'v1:' + b64u(iv) + ':' + b64u(ct); }); },
  _dek: function (k, c) { var p = String(c).split(':'); return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64uDec(p[1]) }, k, b64uDec(p[2])).then(function (b) { return new TextDecoder().decode(b); }); },
  siapkan: function (frasa) { var salt = b64u(crypto.getRandomValues(new Uint8Array(24))), s = this; return this.turunkan(frasa, salt).then(function (k) { return s._enk(k, 'APM-BRANKAS-OK').then(function (cek) { s._k = k; s._jaga(); return { salt: salt, cek: cek }; }); }); },
  buka: function (frasa, st) { var s = this; return this.turunkan(frasa, st.salt).then(function (k) { return s._dek(k, st.cek).then(function (t) { if (t !== 'APM-BRANKAS-OK') throw 0; s._k = k; s._jaga(); }); }).catch(function () { throw new ApiError('VALIDATION', 'Frasa brankas salah.'); }); },
  enkripsi: function (t) { this._jaga(); return this._enk(this._k, t); },
  dekripsi: function (c) { this._jaga(); return this._dek(this._k, c); }
};

// ---------- UI: toast, lembar/modal, konfirmasi, kosong, kerangka ----------
function toast(pesan, jenis) {
  var wadah = $('.toasts') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'toasts', role: 'status' }));
  var el = document.createElement('div'); el.className = 'toast ' + (jenis || '');
  el.innerHTML = h`${ikon(jenis === 'galat' ? 'awas' : jenis === 'sukses' ? 'cekbulat' : 'info')}<div>${pesan}</div>`.__raw;
  wadah.appendChild(el);
  setTimeout(function () { el.classList.add('keluar'); setTimeout(function () { el.remove(); }, 320); }, jenis === 'galat' ? 5200 : 3200);
}
function galat(e) { toast((e && e.message) || 'Terjadi kesalahan.', 'galat'); }
/** Lembar bawah (HP) / modal (desktop). opsi: { judul, alis, isi(raw), lebar, aksi:{}, form:{}, saatBuka(el), saatTutup() } */
function lembar(o) {
  var bg = document.createElement('div'); bg.className = 'latar-gelap';
  bg.innerHTML = h`<div class="lembar ${o.lebar ? 'lebar' : ''}" role="dialog" aria-modal="true" aria-label="${o.judul}"><div class="pegangan"></div>
    <div class="kepala-lembar"><div>${o.alis ? h`<div class="alis cyan">${o.alis}</div>` : ''}<h2 class="judul-kartu" style="font-size:20px">${raw(o.judulRaw || esc(o.judul))}</h2>${o.sub ? h`<div class="redup kecil">${o.sub}</div>` : ''}</div>
    <button class="tombol-bulat" data-tutup aria-label="Tutup">${ikon('tutup')}</button></div><div class="isi-lembar">${o.isi}</div></div>`.__raw;
  var fokusLama = document.activeElement;
  var tutup = function () { if (!bg.parentNode) return; bg.remove(); document.removeEventListener('keydown', esck); if (o.saatTutup) o.saatTutup(); if (fokusLama && fokusLama.focus) fokusLama.focus(); };
  var esck = function (e) { if (e.key === 'Escape') tutup(); };
  document.addEventListener('keydown', esck);
  bg.addEventListener('click', function (e) {
    if (e.target === bg || e.target.closest('[data-tutup]')) return tutup();
    var t = e.target.closest('[data-aksi]'); if (t && o.aksi && o.aksi[t.dataset.aksi]) { e.preventDefault(); o.aksi[t.dataset.aksi](t, e, api); }
  });
  bg.addEventListener('submit', function (e) { var f = e.target.closest('form[data-form]'); if (!f || !o.form || !o.form[f.dataset.form]) return; e.preventDefault(); kirimForm(f, o.form[f.dataset.form], api); });
  var api = { el: bg, tutup: tutup, isi: function (r) { $('.isi-lembar', bg).innerHTML = nilaiH(r); } };
  document.body.appendChild(bg);
  setTimeout(function () { var f = $('[autofocus], input:not([type=hidden]), select, textarea, button:not([data-tutup])', $('.isi-lembar', bg)); if (f) f.focus(); }, 60);
  if (o.saatBuka) o.saatBuka(bg, api);
  return api;
}
/** Kirim form: tombol sibuk, galat per medan, goyang bila gagal. fn(data, form) → Promise */
function kirimForm(f, fn, api) {
  var btn = $('button[type=submit], button:not([type])', f);
  $$('.pesan-salah', f).forEach(function (x) { x.remove(); }); $$('.salah', f).forEach(function (x) { x.classList.remove('salah'); });
  if (btn) btn.classList.add('sibuk');
  return Promise.resolve().then(function () { return fn(bacaForm(f), f, api); }).catch(function (e) {
    if (e && e.fields) Object.keys(e.fields).forEach(function (k) { var m = f.elements[k]; if (m && m.classList) { m.classList.add('salah'); m.insertAdjacentHTML('afterend', '<div class="pesan-salah">' + esc(e.fields[k]) + '</div>'); } });
    f.classList.remove('goyang'); void f.offsetWidth; f.classList.add('goyang');
    if (navigator.vibrate) navigator.vibrate(60);
    galat(e);
  }).then(function () { if (btn) btn.classList.remove('sibuk'); });
}
function konfirmasi(o) {
  return new Promise(function (ok) {
    var selesai = false;
    var m = lembar({ judul: o.judul, alis: o.alis, isi: h`<p class="redup" style="margin-bottom:16px">${o.pesan}</p>
      <form data-form="ya">${o.ketik ? h`<div class="grup"><label class="lbl">Ketik <span class="mono cyan">${o.ketik}</span> untuk melanjutkan</label><input class="medan mono" name="ketik" autocomplete="off" required></div>` : ''}
      ${o.alasan ? h`<div class="grup"><label class="lbl">Alasan${o.alasanWajib ? '' : ' (opsional)'}</label><input class="medan" name="alasan" ${o.alasanWajib ? 'required' : ''} maxlength="300"></div>` : ''}
      ${o.tanggal ? h`<div class="grup"><label class="lbl">${o.tanggal}</label><input class="medan" type="date" name="tanggal" required></div>` : ''}
      ${o.kode ? h`<div class="grup"><label class="lbl">Kode 2FA</label><input class="medan mono" name="kode" inputmode="numeric" pattern="\\d{6}" maxlength="6" autocomplete="one-time-code" required placeholder="6 digit"></div>` : ''}
      <div class="grid g2"><button type="button" class="tombol kaca2" data-tutup>Batal</button><button class="tombol ${o.bahaya ? 'bahaya' : ''}">${o.ya || 'Lanjutkan'}</button></div></form>`,
      form: { ya: function (d) { if (o.ketik && d.ketik.toUpperCase() !== String(o.ketik).toUpperCase()) throw new ApiError('VALIDATION', 'Teks konfirmasi tidak cocok.', { ketik: 'Tidak cocok' }); selesai = true; m.tutup(); ok(d); } },
      saatTutup: function () { if (!selesai) ok(null); }
    });
  });
}
function kosong(ik, judul, pesan, tombol) { return h`<div class="kosong">${ikon(ik)}<b>${judul}</b><div>${pesan}</div>${tombol || ''}</div>`; }
function kerangka(jenis) {
  var k = function (hh, w) { return '<div class="kerangka" style="height:' + hh + 'px;' + (w ? 'width:' + w : '') + '"></div>'; };
  var kartu = '<div class="grid g-kartu" style="margin:18px 0">' + [1, 2, 3, 4].map(function () { return '<div class="kaca">' + k(14, '50%') + '<div style="height:12px"></div>' + k(30, '40%') + '</div>'; }).join('') + '</div>';
  return raw('<div class="isi-hal">' + k(12, '140px') + '<div style="height:8px"></div>' + k(32, '260px') + (jenis === 'tabel' ? '<div class="kaca pekat" style="margin-top:18px">' + [1, 2, 3, 4, 5].map(function () { return '<div style="display:flex;gap:12px;margin-bottom:14px">' + k(44, '44px') + '<div style="flex:1">' + k(14, '60%') + '<div style="height:8px"></div>' + k(12, '35%') + '</div></div>'; }).join('') + '</div>' : kartu + '<div class="kaca">' + k(180) + '</div>') + '</div>');
}
function lencanaStatus(s) {
  var m = { pending: ['kuning', 'Menunggu'], active: ['hijau', 'Aktif'], suspended: ['kuning', 'Ditangguhkan'], banned: ['merah', 'Diblokir'], rejected: ['abu', 'Ditolak'], menunggu: ['kuning', 'Menunggu Konfirmasi'], diajukan: ['biru', 'Diajukan'], terverifikasi: ['hijau', 'Terverifikasi'], ditolak: ['merah', 'Ditolak'], aktif: ['hijau', 'Aktif'], limit: ['kuning', 'Terkena Limit'], nonaktif: ['abu', 'Nonaktif'], live: ['hijau', 'Live'], development: ['cyan', 'Development'], maintenance: ['kuning', 'Maintenance'], archived: ['abu', 'Archived'], menunggu_2fa: ['kuning', 'Menunggu Verifikasi'], kedaluwarsa: ['abu', 'Kedaluwarsa'], dicabut: ['abu', 'Dicabut'], diterima: ['hijau', 'Diterima'] }[s] || ['abu', s];
  if (s === 'suspended' && arguments[1] === 'email') m = ['merah', 'Suspended'];
  return h`<span class="lencana ${m[0]}">${m[1]}</span>`;
}
function hitungNaik(el) {
  $$('[data-hitung]', el).forEach(function (n) {
    var akhir = Number(n.dataset.hitung) || 0, fmt = n.dataset.fmt;
    var tulis = function (v) { n.textContent = fmt === 'rp' ? rpRingkas(v) : Math.round(v).toLocaleString('id-ID'); };
    if (Efek.gerakMin() || !akhir) return tulis(akhir);
    var t0 = performance.now(); (function langkah(t) { var p = Math.min(1, (t - t0) / 1000), e = 1 - Math.pow(1 - p, 3); tulis(akhir * e); if (p < 1) requestAnimationFrame(langkah); })(t0);
  });
}
function unduhCsv(nama, baris) {
  var csv = baris.map(function (r) { return r.map(function (v) { v = String(v == null ? '' : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return /[",\n;]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n');
  var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })); a.download = nama; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
}
function bacaCsv(teks) {
  var rows = [], r = [], v = '', q = false; teks = teks.replace(/^﻿/, '');
  for (var i = 0; i < teks.length; i++) { var c = teks[i]; if (q) { if (c === '"' && teks[i + 1] === '"') { v += '"'; i++; } else if (c === '"') q = false; else v += c; } else if (c === '"') q = true; else if (c === ',' || c === ';') { r.push(v); v = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; r.push(v); rows.push(r); r = []; v = ''; } else v += c; }
  if (v || r.length) { r.push(v); rows.push(r); }
  var head = (rows.shift() || []).map(function (x) { return x.trim().toLowerCase(); });
  return rows.filter(function (x) { return x.join('').trim(); }).map(function (x) { var o = {}; head.forEach(function (k, j) { o[k] = (x[j] || '').trim(); }); return o; });
}
/** Gambar → JPEG terkompresi (bukti transfer). PDF dikirim apa adanya. */
function siapkanBerkas(file, maks) {
  return new Promise(function (ok, gagal) {
    if (!file) return ok('');
    if (file.size > 5 * 1024 * 1024) return gagal(new ApiError('VALIDATION', 'Ukuran berkas maksimal 5 MB.', { bukti: 'Terlalu besar' }));
    var fr = new FileReader();
    fr.onload = function () {
      if (file.type === 'application/pdf') return ok(fr.result);
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return gagal(new ApiError('VALIDATION', 'Gunakan JPG, PNG, WebP, atau PDF.', { bukti: 'Jenis tidak didukung' }));
      var img = new Image(); img.onload = function () { var s = Math.min(1, (maks || 1600) / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .82)); };
      img.onerror = function () { gagal(new ApiError('VALIDATION', 'Gambar tidak bisa dibaca.')); }; img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

// ---------- Router instan (seq, skeleton tertunda 90 ms, segarkan diam) ----------
var Halaman = {}, HST = {};
var Router = {
  seq: 0, kini: null, q: {}, params: [],
  daftar: function (id, def) { Halaman[id] = def; },
  urai: function () { var hs = (location.hash || '').replace(/^#\/?/, ''), bag = hs.split('?'), seg = bag[0].split('/').filter(Boolean), q = {}; new URLSearchParams(bag[1] || '').forEach(function (v, k) { q[k] = v; }); return { id: seg[0] || '', params: seg.slice(1).map(decodeURIComponent), q: q }; },
  tampilkan: function (opsi) {
    opsi = opsi || {};
    var r = this.urai(), self = this;
    if (!r.id || !Halaman[r.id]) { location.replace('#/' + Aplikasi.halamanAwal()); return; }
    var def = Halaman[r.id];
    if (!Aplikasi.bolehAkses(def)) return;
    var seq = ++this.seq, isi = $('#isi'), segar = !!opsi.diam && this.kini === r.id;
    this.kini = r.id; this.q = r.q; this.params = r.params;
    if (def.shell !== false) Aplikasi.pastikanShell(r.id); else Aplikasi.lepasShell();
    isi = $('#isi');
    document.title = (def.judul || 'APM') + ' · APM Control Center';
    var el = document.createElement('div'); el.className = 'isi-hal';
    var timer = segar ? null : setTimeout(function () { if (seq === self.seq) isi.innerHTML = kerangka(def.kerangka).__raw; }, 90);
    var gulir = scrollY;
    var ctx = { el: el, q: r.q, params: r.params, seq: seq, basi: function () { return seq !== self.seq; }, def: def };
    return Promise.resolve().then(function () { return def.render(ctx); }).then(function () {
      clearTimeout(timer); if (ctx.basi()) return;
      if (segar) el.style.animation = 'none';
      isi.classList.remove('memuat-ulang'); isi.innerHTML = ''; isi.appendChild(el);
      if (!segar) { if (!opsi.tetap) window.scrollTo(0, 0); } else window.scrollTo(0, gulir);
      hitungNaik(el); Efek.pasangTilt(el); if (def.setelah) def.setelah(ctx);
    }).catch(function (e) {
      clearTimeout(timer); if (ctx.basi()) return;
      isi.classList.remove('memuat-ulang');
      if (e && e.code === 'AUTH_REQUIRED') return;
      isi.innerHTML = h`<div class="isi-hal kaca pekat">${kosong('awas', 'Gagal memuat', e.message || 'Terjadi kesalahan.', h`<button class="tombol" style="margin-top:16px" onclick="Router.tampilkan()">${ikon('segarkan')} Coba lagi</button>`)}</div>`.__raw;
    });
  },
  segarkanDiam: debounce(function () { if (!Router.kini || !$('#isi')) return; Router.tampilkan({ diam: true }); }, 120),
  /** Setelah tulis: isi lama meredup, lalu digambar ulang dengan data baru. */
  muatUlang: function () { var i = $('#isi'); if (i) i.classList.add('memuat-ulang'); return this.tampilkan({ diam: true }); },
  muatHalaman: function () { var d = Halaman[this.kini]; return d && d.muat ? d.muat(this.q, this.params) : []; }
};
/** Ambil semua data halaman (1 batch). */
function ambilHal(ctx) { var d = ctx.def; return Promise.all((d.muat ? d.muat(ctx.q, ctx.params) : []).map(function (x) { return Q(x[0], x[1]); })); }
/** Tulis lalu segarkan halaman dalam 1 panggilan (_sesudah). */
function simpan(action, payload, o) {
  o = o || {};
  var sesudah = (o.sesudah || Router.muatHalaman()).slice();
  if (Sesi.token() && Sesi.boot && !sesudah.some(function (x) { return x[0] === 'auth.boot'; })) sesudah.push(['auth.boot', {}]);   // badge ikut segar, 0 panggilan tambahan
  return T(action, payload, { sesudah: sesudah }).then(function (d) { if (o.pesan) toast(o.pesan, 'sukses'); if (o.segarkan !== false) Router.muatUlang(); Aplikasi.segarkanBadge(); return d; });
}

// ---------- Delegasi event halaman ----------
document.addEventListener('click', function (e) {
  var t = e.target.closest('[data-aksi]'); if (!t || t.closest('.latar-gelap')) return;
  var def = Halaman[Router.kini], fn = (def && def.aksi && def.aksi[t.dataset.aksi]) || (Aplikasi.aksi[t.dataset.aksi]);
  if (fn) { e.preventDefault(); Promise.resolve(fn(t, e)).catch(galat); }
});
document.addEventListener('submit', function (e) {
  var f = e.target.closest('form[data-form]'); if (!f || f.closest('.latar-gelap')) return;
  var def = Halaman[Router.kini], fn = def && def.form && def.form[f.dataset.form]; if (!fn) return;
  e.preventDefault(); kirimForm(f, fn);
});
document.addEventListener('input', function (e) { var def = Halaman[Router.kini], t = e.target.closest('[data-cari]'); if (t && def && def.cari) def.cari(t.value, t); });
