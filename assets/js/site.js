/* gprashant17.github.io — theme toggle, scroll-spy, publication filters, BibTeX, copy email, lattice */
(function () {
  var r = document.documentElement, $ = function (s) { return document.querySelector(s); };

  /* theme (the boot script in head.html applies the saved theme before paint) */
  var tg = $('#tog');
  function setTheme(t) {
    if (t) r.setAttribute('data-theme', t); else r.removeAttribute('data-theme');
    if (tg) tg.textContent = t === 'dark' ? '☀ Light mode' : '◐ Dark mode';
    try { localStorage.setItem('theme', t || ''); } catch (e) {}
  }
  if (tg) {
    tg.textContent = r.getAttribute('data-theme') === 'dark' ? '☀ Light mode' : '◐ Dark mode';
    tg.onclick = function () { setTheme(r.getAttribute('data-theme') === 'dark' ? '' : 'dark'); };
  }

  /* scroll-spy on the sidebar nav (only when the sections are on this page) */
  var links = [].slice.call(document.querySelectorAll('#snav a[href*="#"]'));
  var secs = links.map(function (a) { return document.getElementById(a.hash.slice(1)); });
  if (links.length && secs.every(Boolean)) {
    function spy() {
      var y = window.scrollY + 140, cur = 0;
      secs.forEach(function (s, i) { if (s.offsetTop <= y) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle('on', i === cur); });
    }
    window.addEventListener('scroll', spy, { passive: true }); spy();
  }

  /* publication filters */
  var fs = $('#filters');
  if (fs) fs.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    [].forEach.call(fs.children, function (c) { c.classList.toggle('on', c === b); });
    var f = b.dataset.f;
    document.querySelectorAll('.pub').forEach(function (p) {
      p.classList.toggle('hide', f !== 'all' && p.dataset.tags.split(' ').indexOf(f) < 0);
    });
  });

  /* BibTeX toggles */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-bib]'); if (!b) return;
    var pre = document.getElementById(b.dataset.bib); if (pre) pre.classList.toggle('open');
  });

  /* copy email */
  var cp = $('#cp');
  if (cp) cp.onclick = function () {
    var t = $('#em').textContent, b = this;
    try { navigator.clipboard.writeText(t).then(function () { b.textContent = 'copied'; }, function () { b.textContent = 'select'; }); }
    catch (e) { b.textContent = 'select'; }
  };

  /* lattice: parallelogram (oblique) lattice with thermal jitter and cursor displacement */
  var c = $('#lat');
  if (!c || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var x = c.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), W, H, P = [], cols, rows, S = 40, mx = -1e4, my = -1e4, t = 0;
  function rs() {
    W = c.width = c.offsetWidth * dpr; H = c.height = c.offsetHeight * dpr;
    var s = S * dpr, h = s * 0.82, sh = s * 0.42; P = [];
    rows = Math.ceil(H / h) + 2; cols = Math.ceil(W / s) + Math.ceil(rows * sh / s) + 2;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var ox = i * s - j * sh - s, oy = j * h - h;
      P.push({ ox: ox, oy: oy, x: ox, y: oy, ph: Math.random() * 6.28 });
    }
  }
  rs(); window.addEventListener('resize', rs);
  var box = c.parentNode; box.style.cursor = 'crosshair';
  box.addEventListener('mousemove', function (e) { var b = c.getBoundingClientRect(); mx = (e.clientX - b.left) * dpr; my = (e.clientY - b.top) * dpr; });
  box.addEventListener('mouseleave', function () { mx = my = -1e4; });
  function col() { return getComputedStyle(r).getPropertyValue('--lat').trim() || '96,106,126'; }
  function frame() {
    t += 0.012; var s = S * dpr, R = 120 * dpr, rgb = col(); x.clearRect(0, 0, W, H);
    for (var k = 0; k < P.length; k++) {
      var p = P[k], jx = Math.sin(t * 1.3 + p.ph) * 1.6 * dpr, jy = Math.cos(t * 1.1 + p.ph * 1.7) * 1.6 * dpr;
      var dx = p.ox - mx, dy = p.oy - my, d = Math.hypot(dx, dy), push = d < R ? (1 - d / R) * 26 * dpr : 0;
      var tx = p.ox + jx + (d ? dx / d * push : 0), ty = p.oy + jy + (d ? dy / d * push : 0);
      p.x += (tx - p.x) * 0.12; p.y += (ty - p.y) * 0.12;
    }
    x.lineWidth = dpr;
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var a = P[j * cols + i], nb = [];
      if (i + 1 < cols) nb.push(P[j * cols + i + 1]);
      if (j + 1 < rows) nb.push(P[(j + 1) * cols + i]);
      for (var n = 0; n < nb.length; n++) {
        var b = nb[n], dd = Math.hypot(a.x - mx, a.y - my), al = 0.08 + (dd < R ? (1 - dd / R) * 0.38 : 0);
        x.strokeStyle = 'rgba(' + rgb + ',' + al + ')'; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke();
      }
    }
    for (var k2 = 0; k2 < P.length; k2++) {
      var q = P[k2], d2 = Math.hypot(q.x - mx, q.y - my), a2 = 0.22 + (d2 < R ? (1 - d2 / R) * 0.5 : 0);
      x.fillStyle = 'rgba(' + rgb + ',' + a2 + ')'; x.beginPath(); x.arc(q.x, q.y, (d2 < R ? 2.6 : 2) * dpr, 0, 7); x.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
})();
