// Auto Studio Beesd (Home en detailpagina): scroll-effecten, sticky header, menu, auto-rij, reviews, tabs en lightbox.
(function () {
  var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var kop = document.querySelector('[data-kop]');
  var kopY = null;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Over ons (Home): parallax op de foto, tekst komt in beeld
  function fx() {
    var s = $('[data-ons]');
    if (!s) return;
    var img = s.querySelector('[data-ons-img]'), t = s.querySelector('[data-ons-tekst]');
    var vh = window.innerHeight, r = s.getBoundingClientRect();
    if (img) img.style.transform = '';
    if (t) { t.style.opacity = ''; t.style.transform = ''; }
    if (mq.matches) return;
    var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    if (img) img.style.transform = 'translateY(' + ((p - 0.5) * -16) + '%)';
    var q2 = Math.min(1, Math.max(0, (vh - r.top - vh * 0.15) / (vh * 0.4)));
    if (t) { t.style.opacity = q2; t.style.transform = 'translateY(' + ((1 - q2) * 40) + 'px)'; }
  }

  // scroll-effect "Modern": koppen en foto's onthullen met een masker, tekst komt scherp in beeld
  function zacht() {
    var vh = window.innerHeight, aan = !mq.matches;
    $$('[data-op]').forEach(function (el) {
      var st = el.style;
      st.opacity = st.transform = st.clipPath = st.filter = '';
      if (!aan) return;
      if (el.getBoundingClientRect().top < vh * 0.88) el.dataset.gezien = '1';
      if (el.dataset.gezien) return;
      if (el.querySelector('[data-par],[data-foto]')) st.clipPath = 'inset(10% 8% 10% 8%)';
      else if (el.matches('h2') || el.querySelector('h2')) { st.clipPath = 'inset(0 0 100% 0)'; st.transform = 'translateY(24px)'; }
      else { st.opacity = 0; st.filter = 'blur(8px)'; st.transform = 'translateY(12px)'; }
    });
    $$('[data-par]').forEach(function (img) {
      if (!aan) { img.style.transform = ''; return; }
      var r = img.parentElement.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      img.style.transform = 'translateY(' + ((p - 0.5) * -8) + '%) scale(1.12)';
    });
  }

  // header licht na 60px; op mobiel weg bij omlaag scrollen. Actiebalk pas na de collectie (Home) of de hoofdfoto (detail).
  function kopStand() {
    if (!kop) return;
    var y = window.scrollY;
    kop.classList.toggle('as-kop--licht', y > 60);
    var vorige = kopY == null ? y : kopY;
    if (Math.abs(y - vorige) > 4) kop.classList.toggle('as-kop--weg', y > vorige && y > 120 && !kop.classList.contains('as-kop--open'));
    if (Math.abs(y - vorige) > 4 || kopY == null) kopY = y;
    var n = $('[aria-labelledby="nieuw-titel"]') || $('[data-d="foto"]'), b = $('.as-balk');
    if (n && b) b.classList.toggle('as-balk--aan', n.getBoundingClientRect().bottom < 0);
  }

  var raf;
  function tick() { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { fx(); zacht(); kopStand(); }); }
  window.addEventListener('scroll', tick, { passive: true });
  window.addEventListener('resize', tick);

  function video() {
    $$('.as-video').forEach(function (v) {
      v.muted = true;
      if (mq.matches) v.pause(); else v.play().catch(function () {});
    });
  }
  mq.addEventListener('change', function () { video(); tick(); });
  video();
  tick();

  // reviews (Home)
  var ri = 0;
  function rev(r) {
    var items = $$('[data-rev]');
    if (!items.length) return;
    ri = (ri + r + items.length) % items.length;
    items.forEach(function (el, i) { el.style.visibility = i === ri ? 'visible' : 'hidden'; });
    var cur = items[ri]; cur.classList.remove('as-rev'); void cur.offsetWidth; cur.classList.add('as-rev');
    var n = $('[data-rev-n]');
    if (n) n.textContent = (ri + 1) + ' / ' + items.length;
  }

  // auto-rij (Home): één kaart opschuiven
  function schuif(r) {
    var t = $('[data-track]');
    if (t) t.scrollBy({ left: r * (t.firstElementChild ? t.firstElementChild.getBoundingClientRect().width + 24 : 300) });
  }

  // tabs (detail)
  function tab(id) {
    $$('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', String(b.dataset.tab === id)); });
    $$('[data-paneel]').forEach(function (p) { p.hidden = p.dataset.paneel !== id; });
  }

  // meer opties (detail)
  function meer(open) {
    var lijst = $('[data-meer]'), knop = $('[data-act="toonMeer"]');
    if (lijst) lijst.hidden = !open;
    if (knop) knop.hidden = open;
    var focus = open ? $('[data-act="toonMinder"]') : knop;
    if (focus) focus.focus();
  }

  // lightbox (detail): alle foto's van de pagina in één galerij
  var lb = $('.d-lb'), lbI = 0, lbTerug = null;
  var duimen = $$('.d-lb-duim');
  function toon(i) {
    if (!lb) return;
    lbI = (i + duimen.length) % duimen.length;
    var d = duimen[lbI], img = lb.querySelector('.d-lb-img');
    img.src = d.querySelector('img').getAttribute('src');
    img.alt = d.dataset.alt || '';
    var nr = lb.querySelector('.d-lb-kop [aria-live]');
    if (nr) nr.textContent = (lbI + 1) + ' / ' + duimen.length;
    duimen.forEach(function (b, j) { b.setAttribute('aria-current', String(j === lbI)); b.style.opacity = j === lbI ? 1 : 0.45; });
  }
  function openLb(i) {
    if (!lb) return;
    lbTerug = document.activeElement;
    lb.hidden = false; toon(i);
    var dicht = lb.querySelector('[data-act="lb.dicht"]'); if (dicht) dicht.focus();
  }
  function sluitLb() { if (!lb || lb.hidden) return; lb.hidden = true; if (lbTerug && lbTerug.focus) lbTerug.focus(); }
  var keys = lb ? (lb.dataset.keys || '').split(' ') : [];

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.dataset.act;
    if (act === 'menuWissel') { if (kop) kop.classList.toggle('as-kop--open'); }
    else if (act === 'vorige') schuif(-1);
    else if (act === 'volgende') schuif(1);
    else if (act === 'revTerug') rev(-1);
    else if (act === 'revVerder') rev(1);
    else if (act === 't.kies') tab(el.dataset.tab);
    else if (act === 'toonMeer') meer(true);
    else if (act === 'toonMinder') meer(false);
    else if (act.indexOf('open.') === 0) openLb(Math.max(0, keys.indexOf(act.slice(5))));
    else if (act === 'f.kies') toon(duimen.indexOf(el));
    else if (act === 'lb.terug') toon(lbI - 1);
    else if (act === 'lb.verder') toon(lbI + 1);
    else if (act === 'lb.dicht') sluitLb();
  });

  document.addEventListener('keydown', function (e) {
    if (lb && !lb.hidden) {
      if (e.key === 'ArrowRight') { e.preventDefault(); toon(lbI + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); toon(lbI - 1); }
      else if (e.key === 'Escape') sluitLb();
      return;
    }
    if (e.key === 'Escape' && kop && kop.classList.contains('as-kop--open')) kop.classList.remove('as-kop--open');
  });
})();

// accentkleur-kiezer: alleen voor de preview. Kleur blijft bewaard tussen Home en detailpagina.
(function () {
  var STD = '#796B86', root = document.documentElement;
  var bewaard = null;
  try { bewaard = localStorage.getItem('as-accent'); } catch (e) {}
  if (bewaard) root.style.setProperty('--accent', bewaard);
  var huidig = bewaard || STD;
  var stalen = ['#796B86', '#8A4B2C', '#86683F', '#2C4636', '#1F3A5F', '#7A1F2B', '#0B0A09'];
  var kk = document.createElement('div');
  kk.className = 'kk';
  kk.innerHTML = '<div class="kk-paneel" id="kk-paneel" hidden><p>Accentkleur</p>' +
    '<input type="color" aria-label="Kies een accentkleur">' +
    '<div class="kk-stalen">' + stalen.map(function (c) { return '<button type="button" data-kleur="' + c + '" aria-label="Accentkleur ' + c + '" style="background:' + c + '"></button>'; }).join('') + '</div>' +
    '<div class="kk-code"><span></span><button type="button" data-kleur="' + STD + '">Standaard</button></div></div>' +
    '<button class="kk-knop" type="button" aria-expanded="false" aria-controls="kk-paneel" aria-label="Accentkleur aanpassen"></button>';
  document.body.appendChild(kk);
  var paneel = kk.querySelector('.kk-paneel'), knop = kk.querySelector('.kk-knop'), invoer = kk.querySelector('input'), code = kk.querySelector('.kk-code span');
  function zet(c) {
    huidig = c.toUpperCase();
    root.style.setProperty('--accent', huidig);
    invoer.value = huidig.toLowerCase(); code.textContent = huidig;
    try { localStorage.setItem('as-accent', huidig); } catch (e) {}
  }
  zet(huidig);
  knop.addEventListener('click', function () { paneel.hidden = !paneel.hidden; knop.setAttribute('aria-expanded', String(!paneel.hidden)); });
  invoer.addEventListener('input', function () { zet(invoer.value); });
  kk.addEventListener('click', function (e) { var b = e.target.closest('[data-kleur]'); if (b) zet(b.dataset.kleur); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !paneel.hidden) { paneel.hidden = true; knop.setAttribute('aria-expanded', 'false'); knop.focus(); } });
})();
