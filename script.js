var ROUTES_G = ['accueil', 'services', 'apropos', 'realisations', 'partenaires', 'contact', 'devis', 'mentions'];

window.goTo = function(route) {
  document.querySelectorAll('.view').forEach(function(v) { v.classList.remove('is-active'); });
  var el = document.getElementById('view-' + route);
  if (el) el.classList.add('is-active');
  document.querySelectorAll('[data-route]').forEach(function(l) {
    l.classList.toggle('is-active', l.getAttribute('data-route') === route);
  });
  var nav = document.getElementById('main-nav');
  var toggle = document.getElementById('nav-toggle');
  if (nav) nav.classList.remove('open');
  if (toggle) { toggle.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); }
  document.body.classList.remove('nav-open');
  window.location.hash = route;
  window.scrollTo(0,0);
};

(function() {
  /* SPLASH : la route du transit (point lumineux sur une route en pointillés, compteur, halo d'arrivée) */
  var splash = document.getElementById('splash');
  if (!splash) return;
  var svg = document.getElementById('splash-svg');
  var trail = document.getElementById('splash-trail');
  var dot = document.getElementById('splash-dot');
  var logo = document.getElementById('splash-logo');
  var count = document.getElementById('splash-count');
  var flash = document.getElementById('splash-flash');
  var hero = document.querySelector('.hero');
  var heroGrid = document.querySelector('.hero-grid');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LOAD = reduce ? 600 : 2800;
  var OUT = reduce ? 300 : 700;
  var start = null;
  var done = false;

  var overlay = document.createElement('div');
  overlay.style.cssText = 'position:fixed;inset:0;background:#000;z-index:99998;opacity:1;pointer-events:none;transition:opacity 0.8s ease;';
  document.body.appendChild(overlay);
  document.body.style.overflow = 'hidden';

  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function finish() {
    if (done) return;
    done = true;
    splash.style.display = 'none';
    if (hero) hero.classList.add('hero-animate');
    if (heroGrid) heroGrid.classList.add('hero-animate');
    setTimeout(function() {
      overlay.style.opacity = '0';
      document.body.style.overflow = '';
      setTimeout(function() { overlay.remove(); }, 800);
    }, 100);
  }

  /* Sécurité : quoi qu'il arrive, le site s'ouvre au bout de 6 secondes */
  setTimeout(finish, 6000);
  if (!svg || !trail || !dot) { finish(); return; }

  function animateRoute(ts) {
    if (done) return;
    try {
      if (!start) start = ts;
      var ms = ts - start;
      var k = easeOut(seg(ms, 0, 500));
      var p = easeInOut(seg(ms, 150, LOAD));
      trail.setAttribute('stroke-dasharray', (p * 1000) + ' 1000');
      trail.style.opacity = 0.35 + 0.65 * p;
      dot.setAttribute('transform', 'rotate(' + (p * 360) + ' 150 150)');
      if (count) count.textContent = Math.round(p * 100) + ' %';
      if (flash) flash.style.opacity = Math.sin(seg(ms, LOAD - 120, LOAD + 250) * Math.PI) * 0.7;
      var o = easeInOut(seg(ms, LOAD + 150, LOAD + OUT));
      svg.style.opacity = 1 - o;
      if (count) count.style.opacity = 1 - o;
      if (logo) {
        logo.style.opacity = Math.min(k, 1 - o);
        logo.style.transform = 'scale(' + (0.9 + 0.1 * k + 0.15 * o) + ')';
      }
      if (ms < LOAD + OUT) { requestAnimationFrame(animateRoute); } else { finish(); }
    } catch (e) { finish(); }
  }

  requestAnimationFrame(animateRoute);
})();

(function () {

  var ROUTES = ['accueil', 'services', 'apropos', 'realisations', 'partenaires', 'contact', 'devis', 'mentions'];
  var DEFAULT_ROUTE = 'accueil';

  var views = {};
  ROUTES.forEach(function (r) {
    views[r] = document.getElementById('view-' + r);
  });

  function parseRoute() {
    var hash = window.location.hash.replace('#', '').trim();
    if (!hash) return DEFAULT_ROUTE;
    return ROUTES.indexOf(hash) !== -1 ? hash : DEFAULT_ROUTE;
  }

  function navigateTo(route) {
    if (ROUTES.indexOf(route) === -1) route = DEFAULT_ROUTE;
    renderRoute(route);
    window.location.hash = route;
  }

  window.addEventListener('hashchange', function () {
    renderRoute(parseRoute());
  });

  var prefersReducedMotionGlobal = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initRevealFor(viewEl) {
    if (!viewEl) return;
    var targets = viewEl.querySelectorAll(
      '.service-card, .why-item, .process-step, .manifest-row, .section-head, .contact-form, .contact-intro, .teaser-card, .real-card'
    );
    targets.forEach(function (el) { el.classList.add('reveal'); });
    if ('IntersectionObserver' in window && !prefersReducedMotionGlobal) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry, i) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var delay = (i % 4) * 60;
            setTimeout(function () { el.classList.add('is-visible'); }, delay);
            io.unobserve(el);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      targets.forEach(function (el) { io.observe(el); });
    } else {
      targets.forEach(function (el) { el.classList.add('is-visible'); });
    }
  }

  function routeTitle(route) {
    var titles = {
      accueil: 'ATH CI | Transitaire et dédouanement à Abidjan et San Pedro',
      services: 'Nos prestations | ATH CI, transitaire à Abidjan',
      apropos: 'Qui sommes-nous | ATH CI, transitaire à Abidjan',
      realisations: 'Réalisations | ATH CI',
      partenaires: 'Nos partenaires | ATH CI',
      contact: 'Contact | ATH CI, transitaire à Abidjan',
      devis: 'Demander un devis de transit | ATH CI',
      mentions: 'Mentions légales et confidentialité | ATH CI'
    };
    return titles[route] || titles[DEFAULT_ROUTE];
  }

  function initCustomSelects() {
    document.querySelectorAll('.custom-select').forEach(function(select) {
      if (select.dataset.bound) return;
      select.dataset.bound = 'true';
      var trigger = select.querySelector('.custom-select-trigger');
      var options = select.querySelectorAll('.custom-option');
      var input = select.querySelector('input[type="hidden"]');
      trigger.addEventListener('click', function(e) {
        e.stopPropagation();
        document.querySelectorAll('.custom-select.open').forEach(function(s) {
          if (s !== select) s.classList.remove('open');
        });
        select.classList.toggle('open');
      });
      options.forEach(function(option) {
        option.addEventListener('click', function(e) {
          e.stopPropagation();
          options.forEach(function(o) { o.classList.remove('selected'); });
          option.classList.add('selected');
          trigger.textContent = option.textContent;
          trigger.classList.remove('placeholder');
          input.value = option.getAttribute('data-value');
          select.classList.remove('open');
        });
      });
    });
  }

  function renderRoute(route, opts) {
    opts = opts || {};
    var navLinks = document.querySelectorAll('[data-route]');
    var mainNav = document.getElementById('main-nav');
    var navToggle = document.getElementById('nav-toggle');
    var body = document.body;

    Object.keys(views).forEach(function (key) {
      var el = views[key];
      if (!el) return;
      if (key === route) { el.classList.add('is-active'); }
      else { el.classList.remove('is-active'); }
    });

    navLinks.forEach(function (link) {
      var isMatch = link.getAttribute('data-route') === route;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) { link.setAttribute('aria-current', 'page'); }
      else { link.removeAttribute('aria-current'); }
    });

    document.title = routeTitle(route);
    if (!opts.skipScroll) { window.scrollTo({ top: 0, behavior: 'auto' }); }
    if (mainNav) mainNav.classList.remove('open');
    if (navToggle) { navToggle.classList.remove('open'); navToggle.setAttribute('aria-expanded', 'false'); }
    body.classList.remove('nav-open');
    initRevealFor(views[route]);

    setTimeout(function() {
      var pageHero = views[route] ? views[route].querySelector('.page-hero') : null;
      if (pageHero) {
        pageHero.classList.remove('hero-animate');
        void pageHero.offsetWidth;
        pageHero.classList.add('hero-animate');
      }
    }, 50);

    if (route === 'devis') {
      setTimeout(function() { initCustomSelects(); }, 100);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {

    var navToggle = document.getElementById('nav-toggle');
    var mainNav = document.getElementById('main-nav');
    var body = document.body;
    var touchHandled = false;

    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    if (!window.location.hash) { window.location.hash = 'accueil'; }
    renderRoute(parseRoute(), { skipScroll: true });

    /* ── BURGER MENU ── */
    function openNav() {
      mainNav.classList.add('open');
      navToggle.classList.add('open');
      navToggle.setAttribute('aria-expanded', 'true');
      body.classList.add('nav-open');
    }

    function closeNav() {
      mainNav.classList.remove('open');
      navToggle.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('nav-open');
    }

    if (navToggle && mainNav) {
      navToggle.addEventListener('touchstart', function(e) {
        e.preventDefault();
        e.stopPropagation();
        touchHandled = true;
        mainNav.classList.contains('open') ? closeNav() : openNav();
        setTimeout(function() { touchHandled = false; }, 500);
      }, { passive: false });

      navToggle.addEventListener('click', function(e) {
        if (touchHandled) return;
        e.stopPropagation();
        mainNav.classList.contains('open') ? closeNav() : openNav();
      });

      document.addEventListener('click', function(e) {
        if (touchHandled) return;
        if (body.classList.contains('nav-open') &&
            !mainNav.contains(e.target) &&
            !navToggle.contains(e.target)) {
          closeNav();
        }
      });

      window.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') closeNav();
      });
    }

    document.querySelectorAll('[data-route]').forEach(function(link) {
      link.addEventListener('click', function(e) {
        e.preventDefault();
        var route = this.getAttribute('data-route');
        if (this.closest('#main-nav')) closeNav();
        navigateTo(route);
      });
    });

    /* ── PACKETS ANIMATION ── */
    var routeIds = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7', 'r8', 'r9'];
    var packetsLayer = document.querySelector('.packets');
    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (packetsLayer && !prefersReducedMotion) {
      routeIds.forEach(function (id, idx) {
        var path = document.getElementById(id);
        if (!path) return;
        var len = path.getTotalLength();
        var dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        dot.setAttribute('r', '3');
        dot.setAttribute('fill', '#ffffff');
        dot.style.filter = 'drop-shadow(0 0 4px rgba(255,255,255,0.85))';
        packetsLayer.appendChild(dot);
        var tripDuration = 4000 + idx * 400;
        var pauseDuration = 2000;
        var fadeDuration = 400;
        var cycleDuration = (tripDuration + pauseDuration) * 2;
        var delay = idx * 700;
        var startTime = null;

        function frame(ts) {
          if (startTime === null) startTime = ts;
          var elapsed = ts - startTime - delay;
          if (elapsed < 0) { requestAnimationFrame(frame); return; }
          var cyclePos = elapsed % cycleDuration;
          var t = 0;
          var opacity = 1;
          if (cyclePos < tripDuration) {
            t = cyclePos / tripDuration;
            if (cyclePos < fadeDuration) { opacity = cyclePos / fadeDuration; }
            else if (cyclePos > tripDuration - fadeDuration) { opacity = (tripDuration - cyclePos) / fadeDuration; }
          } else if (cyclePos < tripDuration + pauseDuration) {
            t = 1; opacity = 0;
          } else if (cyclePos < tripDuration * 2 + pauseDuration) {
            var retourPos = cyclePos - tripDuration - pauseDuration;
            t = 1 - retourPos / tripDuration;
            if (retourPos < fadeDuration) { opacity = retourPos / fadeDuration; }
            else if (retourPos > tripDuration - fadeDuration) { opacity = (tripDuration - retourPos) / fadeDuration; }
          } else {
            t = 0; opacity = 0;
          }
          var point = path.getPointAtLength(t * len);
          dot.setAttribute('cx', point.x);
          dot.setAttribute('cy', point.y);
          dot.setAttribute('opacity', opacity);
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
    }

    /* ── FORMS ──
       Envoi réel des formulaires vers docs@athci-transit.com (service FormSubmit).
       En cas d'échec, le visiteur peut renvoyer sa demande sur WhatsApp. */
    var FORM_ENDPOINT = 'https://formsubmit.co/ajax/37f256ae5cb580a2a9ed375bf21631f3';
    var WA_NUMBER = '2250768141515';
    var FIELD_LABELS = { name: 'Nom', company: 'Société', email: 'E-mail', phone: 'Téléphone', type: "Type d'opération", corridor: 'Corridor', message: 'Message' };

    function bindForm(formId, noteId, subject) {
      var form = document.getElementById(formId);
      var note = document.getElementById(noteId);
      if (!form || !note) return;
      var sending = false;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (sending) return;
        var honey = form.querySelector('[name="_honey"]');
        if (honey && honey.value) return; // robot
        var data = {};
        Object.keys(FIELD_LABELS).forEach(function (k) {
          var f = form.querySelector('[name="' + k + '"]');
          if (f && f.value.trim()) data[FIELD_LABELS[k]] = f.value.trim();
        });
        var name = data['Nom'] || '';
        var email = data['E-mail'] || '';
        if (!name || !email) {
          note.style.color = '#C0392B';
          note.textContent = 'Merci de renseigner votre nom et votre e-mail.';
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
          note.style.color = '#C0392B';
          note.textContent = 'Merci de vérifier votre adresse e-mail.';
          return;
        }
        var submitBtn = form.querySelector('button[type="submit"] .btn-text');
        var originalText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) submitBtn.textContent = 'Envoi en cours...';
        sending = true;
        note.style.color = '';
        note.textContent = '';

        var payload = Object.assign({}, data, {
          _subject: subject + ' : ' + name,
          _replyto: email,
          _template: 'table',
          _captcha: 'false'
        });

        fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (res && (res.success === true || res.success === 'true')) {
              note.style.color = '';
              note.textContent = 'Merci ' + name.split(' ')[0] + ', votre demande a bien été envoyée. Notre équipe vous recontacte sous 24h.';
              form.reset();
              form.querySelectorAll('.custom-select-trigger').forEach(function (t) {
                t.textContent = 'Sélectionner...';
                t.classList.add('placeholder');
              });
              form.querySelectorAll('.custom-select input[type="hidden"]').forEach(function (h) { h.value = ''; });
            } else {
              throw new Error('envoi refusé');
            }
          })
          .catch(function () {
            var lines = Object.keys(data).map(function (k) { return k + ' : ' + data[k]; });
            var wa = 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent('Bonjour ATH CI,\n' + subject + '\n\n' + lines.join('\n'));
            note.style.color = '#C0392B';
            var link = document.createElement('a');
            link.href = wa;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.style.color = 'inherit';
            link.style.textDecoration = 'underline';
            link.textContent = 'envoyer votre demande sur WhatsApp';
            note.textContent = '';
            note.appendChild(document.createTextNode("L'envoi n'a pas abouti. Vous pouvez "));
            note.appendChild(link);
            note.appendChild(document.createTextNode(' ou nous écrire à docs@athci-transit.com.'));
          })
          .then(function () {
            sending = false;
            if (submitBtn) submitBtn.textContent = originalText;
          });
      });
    }

    bindForm('contact-form', 'form-note', 'Nouvelle demande de devis du site ATH CI');
    bindForm('contact-form-simple', 'form-note-simple', 'Nouveau message du site ATH CI');

    /* ── HEADER SHADOW ── */
    var header = document.querySelector('.site-header');
    if (header) {
      window.addEventListener('scroll', function () {
        header.style.boxShadow = window.scrollY > 8 ? '0 6px 24px rgba(16,19,26,0.06)' : 'none';
      }, { passive: true });
    }

    /* ── CUSTOM SELECT ── */
    initCustomSelects();
    document.addEventListener('click', function() {
      document.querySelectorAll('.custom-select.open').forEach(function(s) {
        s.classList.remove('open');
      });
    });

  });

  /* ── GALERIES LIGHTBOX ── */
  var galleries = {
    negoce: [
      { src: 'images/galerie/Entrepots-exterieur-Anyama.jpg', label: 'Entrepôts extérieur, Anyama' },
      { src: 'images/galerie/Entrepots-interieur-Anyama.jpg', label: 'Entrepôts intérieur, Anyama' },
      { src: 'images/galerie/Chargement-coque-de-palmiste.jpg', label: 'Chargement coque de palmiste' },
      { src: 'images/galerie/Chargement-coque-de-palmiste-2.jpg', label: 'Chargement coque de palmiste 2' },
      { src: 'images/galerie/TSR-10-en-vrac.jpg', label: 'TSR 10 en vrac' },
      { src: 'images/galerie/TSR10-sur-palettes.jpg', label: 'TSR 10 sur palettes' },
      { src: 'images/galerie/Pommes-et-Noix-de-cajou.jpg', label: 'Pommes et noix de cajou' },
      { src: 'images/galerie/Noix-de-cajou-sechees.jpg', label: 'Noix de cajou' },
      { src: 'images/galerie/Operation-Hinterland.jpg', label: 'Opération Hinterland' },
      { src: 'images/galerie/Operation-Hinterland-2.jpg', label: 'Opération Hinterland 2' },
      { src: 'images/galerie/Transport.jpg', label: 'Transport' }
    ],
    vehicules: [
      { src: 'images/galerie/Jetour-exterieur.jpg', label: 'Véhicule dédouané et immatriculé : Jetour X70 plus' },
      { src: 'images/galerie/Jetour-interieur.jpg', label: 'Jetour X70 plus, intérieur' },
      { src: 'images/galerie/Chery-Tiggo-3x.jpg', label: 'Chery Tiggo 3x' },
      { type: 'youtube', src: 'uiu85CyyJIc', label: 'Livraison d’un véhicule par ATH CI' },
      { type: 'youtube', src: 'tI7PA8BLjYI', label: 'Présentation d’un véhicule par ATH CI' }
    ]
  };

  var lbData = [];
  var lbCurrent = 0;
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbLabel = document.getElementById('lb-label');

  function openGallery(name, index) {
  lbData = galleries[name];
  lbCurrent = index || 0;
  showSlide();
  lb.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  document.body.style.position = 'fixed';
  document.body.style.width = '100%';
}

  function showSlide() {
    var item = lbData[lbCurrent];
    lbLabel.textContent = (lbCurrent + 1) + ' / ' + lbData.length + ' · ' + item.label;
    if (item.type === 'youtube') {
      lbImg.style.display = 'none';
      var existing = document.getElementById('lb-yt');
      if (existing) existing.remove();
      var iframe = document.createElement('iframe');
      iframe.id = 'lb-yt';
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + item.src + '?autoplay=1&rel=0&modestbranding=1&controls=1&showinfo=0&iv_load_policy=3&enablejsapi=1';
      iframe.allow = 'autoplay; fullscreen';
      iframe.style.cssText = 'width:90vw;max-width:900px;height:50vw;max-height:500px;border:none;border-radius:8px;';
      lbImg.parentNode.insertBefore(iframe, lbImg);
    } else {
      lbImg.style.display = 'block';
      var yt = document.getElementById('lb-yt');
      if (yt) yt.remove();
      lbImg.src = item.src;
      lbImg.alt = item.label;
    }
  }

  function closeLb() {
  lb.style.display = 'none';
  document.body.style.overflow = '';
  document.body.style.position = '';
  document.body.style.width = '';
  var yt = document.getElementById('lb-yt');
  if (yt) yt.remove();
}

  document.querySelectorAll('.real-gallery-card').forEach(function(el) {
    el.addEventListener('click', function() {
      openGallery(el.getAttribute('data-gallery'), 0);
    });
  });

  document.getElementById('lb-prev').addEventListener('click', function() {
    lbCurrent = (lbCurrent - 1 + lbData.length) % lbData.length;
    showSlide();
  });

  document.getElementById('lb-next').addEventListener('click', function() {
    lbCurrent = (lbCurrent + 1) % lbData.length;
    showSlide();
  });

  document.getElementById('lb-close').addEventListener('click', closeLb);

  lb.addEventListener('click', function(e) {
    if (e.target === lb) closeLb();
  });

  window.addEventListener('keydown', function(e) {
    if (!lb || lb.style.display === 'none') return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') { lbCurrent = (lbCurrent - 1 + lbData.length) % lbData.length; showSlide(); }
    if (e.key === 'ArrowRight') { lbCurrent = (lbCurrent + 1) % lbData.length; showSlide(); }
  });

  var touchX = 0;
  lb.addEventListener('touchstart', function(e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function(e) {
    var diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      lbCurrent = diff > 0 ? (lbCurrent + 1) % lbData.length : (lbCurrent - 1 + lbData.length) % lbData.length;
      showSlide();
    }
  }, { passive: true });

})();

/* ── CARTES DE L'ACCUEIL : inclinaison douce qui suit le curseur (ordinateur uniquement) ── */
(function () {
  var grid = document.querySelector('.teaser-grid');
  if (!grid || !window.matchMedia) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  grid.classList.add('tilt-on');

  Array.prototype.forEach.call(grid.querySelectorAll('.teaser-card'), function (card) {
    var cur = { rx: 0, ry: 0, lift: 0, px: 0, py: 0, zoom: 1.02 };
    var tgt = { rx: 0, ry: 0, lift: 0, px: 0, py: 0, zoom: 1.02 };
    var running = false;

    function loop() {
      var moving = false;
      for (var k in cur) {
        cur[k] += (tgt[k] - cur[k]) * 0.12;
        if (Math.abs(tgt[k] - cur[k]) > 0.001) moving = true; else cur[k] = tgt[k];
      }
      card.style.transform = 'perspective(900px) translate3d(0,' + (-cur.lift).toFixed(2) + 'px,0) rotateX(' + cur.rx.toFixed(2) + 'deg) rotateY(' + cur.ry.toFixed(2) + 'deg)';
      card.style.setProperty('--px', cur.px.toFixed(2) + 'px');
      card.style.setProperty('--py', cur.py.toFixed(2) + 'px');
      card.style.setProperty('--zoom', cur.zoom.toFixed(4));
      if (moving) { requestAnimationFrame(loop); } else { running = false; }
    }
    function kick() { if (!running) { running = true; requestAnimationFrame(loop); } }

    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tgt.ry = x * 8; tgt.rx = -y * 6; tgt.lift = 8;
      tgt.px = -x * 14; tgt.py = -y * 14; tgt.zoom = 1.09;
      kick();
    });
    card.addEventListener('mouseleave', function () {
      tgt.rx = 0; tgt.ry = 0; tgt.lift = 0; tgt.px = 0; tgt.py = 0; tgt.zoom = 1.02;
      kick();
    });
  });
})();
