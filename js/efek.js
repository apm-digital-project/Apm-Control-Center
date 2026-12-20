/* Efek hidup: latar aurora, kubus kaca parallax, partikel, tilt kartu, animasi "dekripsi".
   Mode: kubus (penuh) · partikel · aurora (seimbang) · tenang (minimal). Otomatis tenang di HP lemah. */
'use strict';
var Efek = {
  mode: function () { var m = ''; try { m = localStorage.getItem('apm_efek') || ''; } catch (e) { } if (!m) m = this.lemah() ? 'aurora' : 'kubus'; return m; },
  setMode: function (m) { try { localStorage.setItem('apm_efek', m); } catch (e) { } document.body.dataset.efek = m; document.body.classList.toggle('gerak-min', m === 'tenang'); this.partikel(); },
  lemah: function () { return (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2); },
  gerakMin: function () { return matchMedia('(prefers-reduced-motion: reduce)').matches || this.mode() === 'tenang'; },
  pasangLatar: function () {
    var l = document.getElementById('latar');
    l.innerHTML = '<div class="aurora"></div><canvas id="partikel"></canvas>' +
      [[90, '7%', '18%', 'd1', ''], [130, '84%', '64%', 'd2', ''], [56, '72%', '10%', 'd3', 'prisma'], [70, '14%', '78%', 'd2', 'prisma'], [44, '48%', '86%', 'd1', '']].map(function (c, i) {
        return '<div class="kubus ' + c[4] + '" data-dalam="' + (i % 3 + 1) + '" style="width:' + c[0] + 'px;height:' + c[0] + 'px;left:' + c[1] + ';top:' + c[2] + '"><i style="animation-delay:-' + i * 2.3 + 's"></i></div>';
      }).join('');
    document.body.dataset.efek = this.mode(); document.body.classList.toggle('gerak-min', this.mode() === 'tenang');
    var kub = [].slice.call(l.querySelectorAll('.kubus')), raf = 0;
    var geser = function (x, y) { if (raf) return; raf = requestAnimationFrame(function () { raf = 0; kub.forEach(function (k) { var d = +k.dataset.dalam * 10; k.style.setProperty('--px', (x * d).toFixed(1) + 'px'); k.style.setProperty('--py', (y * d).toFixed(1) + 'px'); }); }); };
    addEventListener('pointermove', function (e) { if (!Efek.gerakMin()) geser(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });
    addEventListener('deviceorientation', function (e) { if (!Efek.gerakMin() && e.gamma != null) geser(Math.max(-1, Math.min(1, e.gamma / 30)) / 2, Math.max(-1, Math.min(1, (e.beta - 40) / 30)) / 2); }, { passive: true });
    this.partikel();
  },
  _p: null,
  /** Jaringan partikel cyan (canvas). Aktif di mode "partikel" dan di halaman masuk. */
  partikel: function () {
    var c = document.getElementById('partikel'); if (!c) return;
    var aktif = !Efek.gerakMin() && (Efek.mode() === 'partikel' || document.body.classList.contains('di-masuk'));
    if (this._p) { cancelAnimationFrame(this._p.raf); this._p = null; }
    if (!aktif) { c.getContext('2d').clearRect(0, 0, c.width, c.height); c.style.display = 'none'; return; }
    c.style.display = 'block';
    var ctx = c.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1), W, H, pts = [], mx = -999, my = -999, st = this._p = { raf: 0 };
    var ukur = function () { W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; var n = Math.min(70, Math.round(innerWidth * innerHeight / 22000)); pts = []; for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35 * dpr, vy: (Math.random() - .5) * .35 * dpr }); };
    ukur(); addEventListener('resize', debounce(ukur, 200));
    addEventListener('pointermove', function (e) { mx = e.clientX * dpr; my = e.clientY * dpr; }, { passive: true });
    var maks = 130 * dpr;
    (function gambar() {
      if (document.hidden) { st.raf = requestAnimationFrame(gambar); return; }
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        var dxm = p.x - mx, dym = p.y - my, dm = dxm * dxm + dym * dym; if (dm < 14000 * dpr) { p.x += dxm * .02; p.y += dym * .02; }
        ctx.fillStyle = 'rgba(34,229,238,.8)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1.6 * dpr, 0, 6.29); ctx.fill();
        for (var j = i + 1; j < pts.length; j++) { var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy); if (d < maks) { ctx.strokeStyle = 'rgba(34,229,238,' + (.28 * (1 - d / maks)).toFixed(3) + ')'; ctx.lineWidth = dpr; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } }
      }
      st.raf = requestAnimationFrame(gambar);
    })();
  },
  /** Kartu miring tipis mengikuti kursor + kilau (desktop saja). */
  pasangTilt: function (el) {
    if (this.gerakMin() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    $$('.tilt', el).forEach(function (k) {
      k.addEventListener('pointermove', function (e) { var r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; k.style.transform = 'perspective(800px) rotateX(' + ((.5 - y) * 5).toFixed(2) + 'deg) rotateY(' + ((x - .5) * 6).toFixed(2) + 'deg)'; k.style.setProperty('--mx', x * 100 + '%'); k.style.setProperty('--my', y * 100 + '%'); });
      k.addEventListener('pointerleave', function () { k.style.transform = ''; });
    });
  },
  /** Teks rahasia muncul seperti "didekripsi": huruf acak lalu stabil. */
  dekripsi: function (el, teks) {
    if (this.gerakMin()) { el.textContent = teks; return; }
    var acak = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*', n = 0, total = Math.min(28, 10 + teks.length);
    var it = setInterval(function () { n++; var jadi = Math.floor(teks.length * n / total); el.textContent = teks.slice(0, jadi) + teks.slice(jadi).replace(/[^\s]/g, function () { return acak[Math.random() * acak.length | 0]; }); if (n >= total) { clearInterval(it); el.textContent = teks; } }, 32);
  }
};
