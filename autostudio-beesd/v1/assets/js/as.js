// Home Auto Studio Beesd: scroll-effecten (Modern), parallax Over ons, sticky header, menu, auto-rij en reviews.
(function () {
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var kop = document.querySelector('[data-kop]');
  var kopY = null;

  function fx() {
    var s = document.querySelector('[data-ons]');
    if (!s) return;
    var img = s.querySelector('[data-ons-img]'), t = s.querySelector('[data-ons-tekst]');
    var vh = window.innerHeight, r = s.getBoundingClientRect();
    img.style.transform = ''; t.style.opacity = ''; t.style.transform = '';
    if (mq.matches) return;
    var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    img.style.transform = 'translateY(' + ((p - 0.5) * -16) + '%)';
    var q2 = Math.min(1, Math.max(0, (vh - r.top - vh * 0.15) / (vh * 0.4)));
    t.style.opacity = q2; t.style.transform = 'translateY(' + ((1 - q2) * 40) + 'px)';
  }

  function zacht() {
    var vh = window.innerHeight, aan = !mq.matches;
    document.querySelectorAll('[data-op]').forEach(function (el) {
      var st = el.style;
      st.opacity = st.transform = st.clipPath = st.filter = '';
      if (!aan) return;
      if (el.getBoundingClientRect().top < vh * 0.88) el.dataset.gezien = '1';
      if (el.dataset.gezien) return;
      if (el.querySelector('[data-par],[data-foto]')) st.clipPath = 'inset(10% 8% 10% 8%)';
      else if (el.matches('h2') || el.querySelector('h2')) { st.clipPath = 'inset(0 0 100% 0)'; st.transform = 'translateY(24px)'; }
      else { st.opacity = 0; st.filter = 'blur(8px)'; st.transform = 'translateY(12px)'; }
    });
    document.querySelectorAll('[data-par]').forEach(function (img) {
      if (!aan) { img.style.transform = ''; return; }
      var r = img.parentElement.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      img.style.transform = 'translateY(' + ((p - 0.5) * -8) + '%) scale(1.12)';
    });
  }

  function kopStand() {
    if (!kop) return;
    var y = window.scrollY;
    kop.classList.toggle('as-kop--licht', y > 60);
    var vorige = kopY == null ? y : kopY;
    if (Math.abs(y - vorige) > 4) kop.classList.toggle('as-kop--weg', y > vorige && y > 120 && !kop.classList.contains('as-kop--open'));
    if (Math.abs(y - vorige) > 4 || kopY == null) kopY = y;
    // mobiele actiebalk pas tonen als de collectie-sectie voorbij is
    var n = document.querySelector('[aria-labelledby="nieuw-titel"]'), b = document.querySelector('.as-balk');
    if (n && b) b.classList.toggle('as-balk--aan', n.getBoundingClientRect().bottom < 0);
  }

  var raf;
  function tick() { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { fx(); zacht(); kopStand(); }); }
  window.addEventListener('scroll', tick, { passive: true });
  window.addEventListener('resize', tick);

  function video() {
    document.querySelectorAll('.as-video').forEach(function (v) {
      v.muted = true;
      if (mq.matches) v.pause(); else v.play().catch(function () {});
    });
  }
  mq.addEventListener('change', function () { video(); tick(); });
  video();
  tick();

  // menu
  document.querySelectorAll('[data-menu]').forEach(function (b) {
    b.addEventListener('click', function () { kop.classList.toggle('as-kop--open'); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && kop.classList.contains('as-kop--open')) kop.classList.remove('as-kop--open');
  });

  // auto-rij: pijlen schuiven één kaart op
  document.querySelectorAll('[data-schuif]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = document.querySelector('[data-track]');
      if (t) t.scrollBy({ left: Number(b.dataset.schuif) * (t.firstElementChild ? t.firstElementChild.getBoundingClientRect().width + 24 : 300) });
    });
  });

  // reviews bladeren
  var ri = 0;
  document.querySelectorAll('[data-rev-stap]').forEach(function (b) {
    b.addEventListener('click', function () {
      var items = Array.prototype.slice.call(document.querySelectorAll('[data-rev]'));
      if (!items.length) return;
      ri = (ri + Number(b.dataset.revStap) + items.length) % items.length;
      items.forEach(function (el, i) { el.style.visibility = i === ri ? 'visible' : 'hidden'; });
      var cur = items[ri]; cur.classList.remove('as-rev'); void cur.offsetWidth; cur.classList.add('as-rev');
      var n = document.querySelector('[data-rev-n]');
      if (n) n.textContent = (ri + 1) + ' / ' + items.length;
    });
  });
})();
