/* Webpk — gedrag van het ontwerp, zonder framework. Eén bestand voor alle pagina's.
   Volgt de logica van de onderdelen in het canvas "Webpk — website" (Claude Design). */
(function () {
  'use strict';
  var stil = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var pagina = document.querySelector('.pagina');
  var $ = function (s, w) { return (w || document).querySelector(s); };
  var $$ = function (s, w) { return Array.prototype.slice.call((w || document).querySelectorAll(s)); };
  // Autoplay betrouwbaar: altijd muted + playsinline; geeft de play-belofte terug (kan geweigerd worden, bv. bij energiebesparing)
  function speel(v) {
    if (!v) return Promise.resolve();
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    var p = v.play();
    return p && p.catch ? p : Promise.resolve();
  }

  /* ---------- Knoppen: de tekst rolt bij hover letter voor letter omhoog. In de HTML staat gewone tekst;
     hier komt die in losse letters in een .knop-rol. De knop houdt zijn naam via aria-label. ---------- */
  $$('.wpk-knop').forEach(function (k) {
    if (k.children.length || !k.textContent.trim()) return; // knoppen met een icoon blijven zoals ze zijn
    var tekst = k.textContent.trim();
    if (!k.hasAttribute('aria-label')) k.setAttribute('aria-label', tekst);
    var rol = document.createElement('span');
    rol.className = 'knop-rol';
    rol.setAttribute('aria-hidden', 'true');
    tekst.split('').forEach(function (l) { var s = document.createElement('span'); s.textContent = l; rol.appendChild(s); });
    k.textContent = '';
    k.appendChild(rol);
  });

  /* ---------- Scroll: ondergrond onder de kop (44px), header klein na 8px, actiebalk na de eerste sectie, parallax ---------- */
  var kop = $('.site-kop');
  var balk = $('.actiebalk');
  var voet = $('.site-voet');
  var raf = 0, vorige = '';
  function tik() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = 0;
      var secties = $$('[data-ondergrond]:not(.kennis__paneel)');
      var aan = false;
      for (var i = 0; i < secties.length; i++) {
        var r = secties[i].getBoundingClientRect();
        if (r.top <= 44 && r.bottom > 44) aan = i > 0;
      }
      if (voet && voet.getBoundingClientRect().top < window.innerHeight) aan = false;   // 20-12 (Wal): in de footer weg, anders valt Klantportaal eronder
      if (!stil) {
        var vh = window.innerHeight;
        $$('[data-parallax]').forEach(function (b) {
          var k = b.parentElement.getBoundingClientRect();
          if (k.bottom < -200 || k.top > vh + 200) return;
          var p = ((k.top + k.height / 2) - vh / 2) / (vh / 2 + k.height / 2);
          p = Math.max(-1, Math.min(1, p));
          b.style.setProperty('--parallax-y', (-p * 7).toFixed(2) + '%');
        });
      }
      var boven = !pagina || pagina.scrollTop < 8;
      var sleutel = aan + '|' + boven;
      if (sleutel === vorige) return;
      vorige = sleutel;
      if (kop) {
        var wasKlein = kop.classList.contains('site-kop--klein');
        kop.classList.toggle('site-kop--klein', !boven);
        if (wasKlein && boven) menu(false);
      }
      if (balk) balk.classList.toggle('actiebalk--aan', aan);
    });
  }
  document.addEventListener('scroll', tik, { capture: true, passive: true });
  window.addEventListener('resize', tik);
  tik();

  /* ---------- Header: hamburger opent de menukaart; dim sluit; paginaovergang bij weggaan ---------- */
  var hamburger = $('.site-kop__hamburger');
  function menu(open) {
    if (!kop) return;
    kop.classList.toggle('site-kop--open', open);
    var dim = $('.site-kop__dim', kop);
    if (dim) dim.classList.toggle('site-kop__dim--aan', open);
    if (hamburger) {
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      hamburger.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
    }
  }
  if (hamburger) hamburger.addEventListener('click', function () { menu(!kop.classList.contains('site-kop--open')); });
  var kopDim = $('.site-kop__dim');
  if (kopDim) kopDim.addEventListener('click', function () { menu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && kop && kop.classList.contains('site-kop--open')) { menu(false); if (hamburger) hamburger.focus(); }
  });
  var terug;
  window.addEventListener('pointerdown', function (e) {
    var a = e.target.closest && e.target.closest('a[href$=".html"]');
    if (!a || !pagina || e.button !== 0 || a.hasAttribute('data-kennismaking')) return;
    pagina.classList.add('pagina--weg');
    clearTimeout(terug);
    terug = setTimeout(function () { pagina.classList.remove('pagina--weg'); }, 700);
  }, true);
  window.addEventListener('pageshow', function () { if (pagina) pagina.classList.remove('pagina--weg'); });

  /* ---------- Pauzeknoppen (hero-video, voor-en-na) ---------- */
  var PAUZE = '<svg viewBox="0 0 18 18" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="4" y="3" width="3.5" height="12" rx="1"></rect><rect x="10.5" y="3" width="3.5" height="12" rx="1"></rect></svg>';
  var SPEEL = '<svg viewBox="0 0 18 18" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5 3l10 6-10 6z"></path></svg>';

  var heroKnop = $('.hero__pauze');
  if (heroKnop) {
    var heroVideo = $('.hero video');
    var heroStaat = function (pauze) {
      heroKnop.setAttribute('aria-pressed', pauze ? 'true' : 'false');
      heroKnop.setAttribute('aria-label', pauze ? 'Video afspelen' : 'Video pauzeren');
      heroKnop.innerHTML = pauze ? SPEEL : PAUZE;
    };
    // geblokkeerd: de knop toont dan eerlijk 'afspelen'
    speel(heroVideo).catch(function () { heroStaat(true); });
    heroKnop.addEventListener('click', function () {
      var pauze = heroKnop.getAttribute('aria-pressed') !== 'true';
      if (heroVideo) { if (pauze) heroVideo.pause(); else speel(heroVideo).catch(function () {}); }
      heroStaat(pauze);
    });
  }

  /* ---------- Belofte: voor-en-na van Mutekey Motors wisselt vanzelf met een schuine veeg ---------- */
  var voorna = $('[data-voorna]');
  if (voorna) {
    var dias = $$('.voorna__dia', voorna);
    var info = [
      { url: 'mutekeymotors.com', label: 'Voor', duur: 1600 },
      { url: 'mutekeymotors.com', label: 'Na', duur: 2400 },
      { url: 'mutekeymotors.com/aanbod/audi-a5-cabriolet', label: 'Voor', duur: 1600 },
      { url: 'mutekeymotors.com/occasions/audi-a5-cabriolet', label: 'Na', duur: 2400 }
    ];
    var urlVeld = $('.pvenster__url', voorna), labelVeld = $('.voorna__label', voorna), vnKnop = $('.voorna__pauze', voorna);
    var urlIcoon = urlVeld.querySelector('svg').outerHTML;
    var nu = 0, t = 0, zichtbaar = false, vnPauze = stil;
    function toon(i, vorig) {
      dias.forEach(function (d, n) {
        d.classList.remove('is-actief', 'is-onder');
        if (n === i) d.classList.add(vorig < 0 ? 'is-onder' : 'is-actief');
        else if (n === vorig) d.classList.add('is-onder');
      });
      urlVeld.innerHTML = urlIcoon + info[i].url;
      labelVeld.textContent = info[i].label;
    }
    function plan() {
      clearTimeout(t);
      if (vnPauze || !zichtbaar) return;
      t = setTimeout(function () { var v = nu; nu = (nu + 1) % dias.length; toon(nu, v); plan(); }, info[nu].duur);
    }
    function knopStaat() {
      vnKnop.setAttribute('aria-label', vnPauze ? 'Wissel afspelen' : 'Wissel pauzeren');
      vnKnop.innerHTML = (vnPauze ? SPEEL : PAUZE).replace(/16/g, '18');
    }
    if (stil) { nu = 1; toon(1, -1); }
    knopStaat();
    vnKnop.addEventListener('click', function () { vnPauze = !vnPauze; knopStaat(); plan(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { zichtbaar = e[0].isIntersecting; plan(); }, { threshold: 0.35 }).observe(voorna);
    } else { zichtbaar = true; plan(); }
  }

  /* ---------- Motorkap: de stap die het midden passeert (mobiel lager) wordt actief en wisselt het beeld ---------- */
  var motorkap = $('.motorkap');
  if (motorkap) {
    var stappen = $$('[data-motorkap-stap]', motorkap);
    var panelen = $$('.product-paneel', motorkap);
    var editor = $('.editorvenster video', motorkap);
    if (editor && stil) editor.setAttribute('controls', '');
    var actief = -1, mraf = 0;
    function zet(a) {
      if (a === actief) return;
      actief = a;
      stappen.forEach(function (s, i) { s.classList.toggle('is-actief', i === a); });
      panelen.forEach(function (p, i) { p.classList.toggle('is-actief', i === a); });
      if (editor && !stil) {
        if (a === 2 || window.innerWidth <= 760) speel(editor).catch(function () {});
        else editor.pause();
      }
    }
    function mtik() {
      if (mraf) return;
      mraf = requestAnimationFrame(function () {
        mraf = 0;
        var lijn = window.innerHeight * (window.innerWidth <= 760 ? 0.7 : 0.5);
        var a = 0;
        stappen.forEach(function (s, i) { if (s.getBoundingClientRect().top <= lijn) a = i; });
        zet(a);
      });
    }
    document.addEventListener('scroll', mtik, { capture: true, passive: true });
    window.addEventListener('resize', mtik);
    mtik();
  }

  /* ---------- Werkwijze: vijf stappen als tabs (klik, pijltjes, Home/End) ---------- */
  $$('.product--licht .product__tabs').forEach(function (lijst) {
    var sectie = lijst.closest('section');
    var tabs = $$('[role="tab"]', lijst);
    var items = $$('.product-tab', lijst);
    var panelen = $$('.product__beeld .product-paneel', sectie);
    function kies(n, focus) {
      items.forEach(function (it, i) { it.classList.toggle('is-actief', i === n); });
      tabs.forEach(function (tb, i) { tb.setAttribute('aria-selected', i === n ? 'true' : 'false'); });
      panelen.forEach(function (p, i) { p.classList.toggle('is-actief', i === n); p.setAttribute('aria-hidden', i === n ? 'false' : 'true'); });
      if (focus) tabs[n].focus();
    }
    tabs.forEach(function (tb, i) { tb.addEventListener('click', function () { kies(i); }); });
    lijst.addEventListener('keydown', function (e) {
      var nu = tabs.indexOf(document.activeElement); if (nu < 0) nu = 0;
      var n = -1, max = tabs.length;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (nu + 1) % max;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (nu + max - 1) % max;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = max - 1;
      if (n < 0) return;
      e.preventDefault(); kies(n, true);
    });
  });

  /* ---------- Cases: rode cursor-pill 'Bekijk case' volgt de muis boven een kaart ---------- */
  $$('.caseuitlicht__raster').forEach(function (r) {
    var pil = $('.caseuitlicht__cursor', r);
    r.addEventListener('mousemove', function (e) {
      var b = r.getBoundingClientRect();
      r.style.setProperty('--cx', (e.clientX - b.left) + 'px');
      r.style.setProperty('--cy', (e.clientY - b.top) + 'px');
      pil.classList.toggle('caseuitlicht__cursor--aan', !!e.target.closest('.casekaart'));
    });
    r.addEventListener('mouseleave', function () { pil.classList.remove('caseuitlicht__cursor--aan'); });
  });

  /* ---------- Pakketten: wazige achtergrondvideo speelt alleen zonder reduced motion ---------- */
  var pv = $('.pakketten__video');
  if (pv && !stil) speel(pv).catch(function () {});

  /* ---------- FAQ: één vraag tegelijk open ---------- */
  var vragen = $$('.faq__vraag');
  vragen.forEach(function (v) {
    v.addEventListener('click', function () {
      var open = v.getAttribute('aria-expanded') !== 'true';
      vragen.forEach(function (w) {
        var aan = open && w === v;
        w.setAttribute('aria-expanded', aan ? 'true' : 'false');
        document.getElementById(w.getAttribute('aria-controls')).classList.toggle('faq__antwoord--open', aan);
      });
    });
  });

  /* ---------- Formulieren zonder endpoint (footer): in de preview niet versturen ---------- */
  $$('form.voet-form').forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });

  /* ---------- Kennismaking: offcanvas (meteen de gegevens) en pagina (zes vragen) ---------- */
  var ANDERS = 'Anders, namelijk:';
  function fouten(v) {
    var f = {};
    if (!v.bedrijf.trim()) f.bedrijf = 'Vul je bedrijfsnaam in.';
    if (!v.naam.trim()) f.naam = 'Vul je naam in.';
    var cijfers = v.telefoon.replace(/\D/g, '');
    if (!v.telefoon.trim()) f.telefoon = 'Vul je telefoonnummer in.';
    else if (cijfers.length < 10) f.telefoon = 'Dit nummer lijkt te kort. Bijvoorbeeld 06 12 34 56 78.';
    if (!v.email.trim()) f.email = 'Vul je e-mailadres in.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) f.email = 'Dit e-mailadres klopt nog niet. Bijvoorbeeld naam@autobedrijf.nl.';
    return f;
  }

  $$('[data-kennis]').forEach(function (w) {
    var oc = w.getAttribute('data-kennis') === 'offcanvas';
    var eerste = +w.getAttribute('data-eerste');
    var stap = eerste, getoond = false, knop = null, oudOverflow;
    var form = $('form', w);
    var paneel = $('.kennis__paneel', w);
    var schermen = $$('[data-scherm]', w);
    var voortgang = $('.kennis__voortgang', w);
    var knoppen = {};
    $$('[data-knop]', w).forEach(function (k) { knoppen[k.getAttribute('data-knop')] = k; });
    var terugKnop = $('[data-kennis-terug]', w);

    function scherm(n) { return schermen.filter(function (s) { return +s.getAttribute('data-scherm') === n; })[0]; }
    function antwoord(s) {
      var k = s.getAttribute('data-sleutel');
      var gekozen = $$('input[name="' + k + '"]:checked', s).map(function (i) { return i.value; });
      return s.getAttribute('data-soort') === 'meer' ? gekozen : (gekozen[0] || '');
    }
    function velden() {
      var v = {};
      ['bedrijf', 'naam', 'telefoon', 'email', 'website'].forEach(function (n) { v[n] = form.elements[n].value; });
      return v;
    }
    function toonFouten() {
      var f = getoond ? fouten(velden()) : {};
      ['bedrijf', 'naam', 'telefoon', 'email'].forEach(function (n) {
        var inv = form.elements[n], p = document.getElementById(inv.id + '-fout');
        inv.setAttribute('aria-invalid', f[n] ? 'true' : 'false');
        if (f[n]) inv.setAttribute('aria-describedby', p.id); else inv.removeAttribute('aria-describedby');
        p.hidden = !f[n]; p.querySelector('span').textContent = f[n] || '';
      });
      return f;
    }
    function keuzeFout(s, aan) {
      var p = $('[data-keuzefout]', s); if (!p) return;
      var anders = s.getAttribute('data-sleutel') === 'systeem' && antwoord(s) === ANDERS;
      p.querySelector('span').textContent = anders ? 'Vul in welk systeem je gebruikt.' :
        (s.getAttribute('data-soort') === 'meer' ? 'Kies minstens één punt om verder te gaan.' : 'Kies een antwoord om verder te gaan.');
      p.hidden = !aan;
      var fs = $('fieldset', s);
      if (aan) fs.setAttribute('aria-describedby', p.id); else fs.removeAttribute('aria-describedby');
      var inv = $('[data-anders] input', s);
      if (inv) inv.setAttribute('aria-invalid', aan && anders ? 'true' : 'false');
    }
    function teken(focus) {
      schermen.forEach(function (s) { s.hidden = +s.getAttribute('data-scherm') !== stap; });
      var s = scherm(stap), sleutel = s.getAttribute('data-sleutel');
      if (voortgang) {
        voortgang.setAttribute('aria-valuenow', Math.min(stap + 1, 6));
        voortgang.setAttribute('aria-valuetext', stap >= 6 ? 'Verzonden' : 'Stap ' + (stap + 1) + ' van 6');
        voortgang.firstElementChild.style.transform = 'scaleX(' + ((stap + 1) / 7).toFixed(3) + ')';
      }
      var andersAan = sleutel === 'systeem' && antwoord(s) === ANDERS;
      var veld = $('[data-anders]', s); if (veld) veld.hidden = !andersAan;
      terugKnop.hidden = !(stap > eerste && stap < 6);
      knoppen.volgende.hidden = !(sleutel === 'beter' || andersAan);
      knoppen.versturen.hidden = stap !== 5;
      if (knoppen.sluiten) knoppen.sluiten.hidden = stap !== 6;
      if (knoppen.home) knoppen.home.hidden = stap !== 6;
      if (focus) { var h = $('.kennis__vraag', s); if (h) h.focus({ preventScroll: true }); }
    }
    function door(n) { stap = n; teken(true); }

    // Eén keuze = meteen door (klik of Enter); pijltjes kiezen alleen. Meerdere keuzes: met Volgende.
    schermen.forEach(function (s) {
      if (!s.hasAttribute('data-soort')) return;
      var een = s.getAttribute('data-soort') === 'een';
      $$('input[type="radio"], input[type="checkbox"]', s).forEach(function (inp) {
        inp.addEventListener('change', function () { keuzeFout(s, false); teken(false); });
        if (!een) return;
        function verder() {
          if (inp.value === ANDERS) { setTimeout(function () { var a = $('[data-anders] input', s); if (a) a.focus(); }, 50); return; }
          var n = +s.getAttribute('data-scherm');
          setTimeout(function () { if (stap === n && antwoord(s)) door(n + 1); }, 320);
        }
        inp.addEventListener('click', function (e) { if (e.detail > 0) verder(); });
        inp.addEventListener('keydown', function (e) {
          if (e.key !== 'Enter') return;
          e.preventDefault();
          if (!inp.checked) { inp.checked = true; inp.dispatchEvent(new Event('change')); }
          verder();
        });
      });
      var anders = $('[data-anders] input', s);
      if (anders) anders.addEventListener('input', function () { keuzeFout(s, false); });
    });
    ['bedrijf', 'naam', 'telefoon', 'email', 'website'].forEach(function (n) {
      form.elements[n].addEventListener('change', function () { if (getoond) toonFouten(); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (stap < 5) {
        var s = scherm(stap), a = antwoord(s);
        var anders = $('[data-anders] input', s);
        var ok = (Array.isArray(a) ? a.length > 0 : !!a) && !(a === ANDERS && !(anders && anders.value.trim()));
        if (!ok) { keuzeFout(s, true); return; }
        keuzeFout(s, false); door(stap + 1); return;
      }
      if (stap === 5) {
        getoond = true;
        var f = toonFouten();
        if (Object.keys(f).length) { var fout = $('[aria-invalid="true"]', scherm(5)); if (fout) fout.focus(); return; }
        // Bouw: POST naar het endpoint met bron, antwoorden en velden. In de preview gaat er niets weg.
        var v = velden(), voornaam = v.naam.trim().split(' ')[0];
        $('[data-groet]', w).textContent = voornaam ? ', ' + voornaam : '';
        $('[data-mail]', w).textContent = v.email.trim() || '[je e-mailadres]';
        getoond = false;
        door(6);
      }
    });
    terugKnop.addEventListener('click', function () { var s = scherm(stap); if (s) keuzeFout(s, false); door(Math.max(eerste, stap - 1)); });
    teken(false);

    if (!oc) return;
    function openen(k) {
      knop = k;
      if (stap === 6) { form.reset(); getoond = false; toonFouten(); stap = eerste; }
      w.classList.add('kennis--open');
      if (pagina && oudOverflow === undefined) { oudOverflow = pagina.style.overflowY; pagina.style.overflowY = 'hidden'; }
      document.documentElement.style.overflow = 'hidden';
      teken(true);
    }
    function sluiten() {
      w.classList.remove('kennis--open');
      if (pagina && oudOverflow !== undefined) { pagina.style.overflowY = oudOverflow; oudOverflow = undefined; }
      document.documentElement.style.overflow = '';
      if (knop && knop.isConnected) {
        knop.focus();
        if (document.activeElement !== knop && hamburger) hamburger.focus();
      }
    }
    document.addEventListener('click', function (e) {
      var k = e.target.closest && e.target.closest('[data-kennismaking]');
      if (k) { e.preventDefault(); menu(false); openen(k); return; }
      if (e.target.closest && e.target.closest('[data-kennis-sluit]') && w.contains(e.target)) sluiten();
    });
    paneel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); sluiten(); return; }
      if (e.key !== 'Tab') return;
      var alle = $$('a[href], button:not([disabled]), input:not([disabled]), textarea, select', paneel)
        .filter(function (el) { return el.getClientRects().length > 0 && !(el.type === 'radio' && !el.checked && paneel.querySelector('input[name="' + el.name + '"]:checked')); });
      if (!alle.length) return;
      var a = document.activeElement, eersteEl = alle[0], laatste = alle[alle.length - 1];
      if (e.shiftKey && (a === eersteEl || !paneel.contains(a) || a.classList.contains('kennis__vraag'))) { e.preventDefault(); laatste.focus(); }
      else if (!e.shiftKey && a === laatste) { e.preventDefault(); eersteEl.focus(); }
    });
  });

  /* ---------- Pakketten, vergelijking (mobiel): schakelaar Standaardsite / Webpk, Webpk staat standaard aan ---------- */
  $$('.vergelijk__schakel').forEach(function (g) {
    var knoppen = $$('button', g);
    var kader = $('.vergelijk__kader');
    knoppen.forEach(function (k, i) {
      k.addEventListener('click', function () {
        knoppen.forEach(function (x) { x.setAttribute('aria-pressed', x === k ? 'true' : 'false'); });
        if (kader) kader.classList.toggle('vergelijk__kader--wpk', i === 1);
      });
    });
  });

  /* ---------- Jaarbedrag: glans over de kaart Ontwerp en bouw zolang die in beeld is (CSS herhaalt hem hooguit 4 keer) ---------- */
  var jaar = $('.jaar');
  if (jaar && !stil && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { jaar.classList.toggle('jaar--glans', e[0].isIntersecting); }, { threshold: 0.4 })
      .observe($('.jaar__item--start', jaar) || jaar);
  }

})();
