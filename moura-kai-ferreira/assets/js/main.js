/* Moura Kai & Ferreira Advocacia — interações e animações de rolagem (sem dependências) */
(function () {
  'use strict';

  var doc = document;
  var body = doc.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(Math.max(v, a), b); };

  body.classList.add('is-loading');

  /* ---------- divide títulos em palavras (preserva <em>) ---------- */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.textContent.split(/(\s+)/);
          var frag = doc.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(doc.createTextNode(' ')); return; }
            var w = doc.createElement('span'); w.className = 'w';
            var inner = doc.createElement('span'); inner.textContent = p;
            inner.style.setProperty('--i', i++);
            w.appendChild(inner); frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) {
          walk(child);
        }
      });
    })(el);
  }
  $$('[data-split]').forEach(splitWords);

  /* ---------- manifesto: palavras acendem conforme a rolagem ---------- */
  var scrub = $('[data-scrub]');
  var scrubWords = [];
  if (scrub) {
    var gold = /^(saída|caminhos|liberdade|missão|Sempre)/i;
    var words = scrub.textContent.trim().split(/\s+/);
    scrub.textContent = '';
    words.forEach(function (w, idx) {
      var s = doc.createElement('span');
      s.className = 'sw' + (gold.test(w) ? ' gold' : '');
      s.textContent = w;
      scrub.appendChild(s);
      if (idx < words.length - 1) scrub.appendChild(doc.createTextNode(' '));
      scrubWords.push(s);
    });
    if (reduce) scrubWords.forEach(function (s) { s.classList.add('on'); });
  }

  /* ---------- avaliações: duplica a faixa para loop contínuo ---------- */
  var track = $('.marquee__track');
  if (track && !reduce) {
    $$('.review', track).forEach(function (r) {
      var c = r.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c);
    });
  }

  /* ---------- abertura ---------- */
  var ready = false;
  function start() {
    if (ready) return; ready = true;
    body.classList.add('is-ready');
    setTimeout(function () { body.classList.remove('is-loading'); }, 600);
    var heroTitle = $('.hero__title');
    if (heroTitle) heroTitle.classList.add('is-in');
    var loader = $('.loader');
    setTimeout(function () { if (loader) loader.remove(); }, 1600);
  }
  if (reduce) start();
  else {
    window.addEventListener('load', function () { setTimeout(start, 900); });
    setTimeout(start, 2800); // segurança, caso alguma mídia demore
  }

  /* cortina das imagens com efeito de máscara */
  $$('[data-reveal="mask"]').forEach(function (el) {
    var c = doc.createElement('span'); c.className = 'mask-cover'; el.appendChild(c);
  });

  /* ---------- revelações ao entrar na tela ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      if (e.target.hasAttribute('data-count')) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
  $$('[data-reveal], [data-split]:not(.hero__title), [data-count]').forEach(function (el) { io.observe(el); });

  /* cascata automática em listas */
  $$('.checklist, .accordion, .contact__list').forEach(function (list) {
    $$('[data-reveal]', list).forEach(function (el, i) { el.style.setProperty('--d', (i * 0.08) + 's'); });
  });
  $$('.lawyer__body, .team__body').forEach(function (b) {
    $$(':scope > [data-reveal]', b).forEach(function (el, i) { el.style.setProperty('--d', (i * 0.07) + 's'); });
  });

  /* ---------- contadores ---------- */
  function countUp(el) {
    var end = parseInt(el.getAttribute('data-count'), 10);
    if (reduce) { el.textContent = end; return; }
    var t0 = null, dur = 1800;
    function step(t) {
      if (!t0) t0 = t;
      var p = clamp((t - t0) / dur, 0, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ---------- cabeçalho, progresso, parallax, horizontal ---------- */
  var header = $('.header');
  var bar = $('.progress span');
  var wa = $('.wa-float');
  var parallax = $$('[data-parallax]');
  var areas = $('.areas');
  var areasTrack = $('.areas__track');
  var navLinks = $$('.nav a');
  var sections = navLinks.map(function (a) { return $(a.getAttribute('href')); });
  var lastY = window.scrollY;
  var horizontal = false;

  function layout() {
    horizontal = !reduce && window.innerWidth > 860 && areas && areasTrack;
    if (horizontal) {
      var dist = areasTrack.scrollWidth - window.innerWidth;
      areas.style.height = (window.innerHeight + Math.max(dist, 0)) + 'px';
    } else if (areas) {
      areas.style.height = '';
      if (areasTrack) areasTrack.style.transform = '';
    }
  }

  function frame() {
    var y = window.scrollY;
    var vh = window.innerHeight;
    var max = doc.documentElement.scrollHeight - vh;

    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';

    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      var hide = y > 700 && y > lastY && !body.classList.contains('menu-open');
      header.classList.toggle('is-hidden', hide);
    }
    if (wa) wa.classList.toggle('is-in', y > vh * 0.6);
    lastY = y;

    if (!reduce) {
      parallax.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var f = parseFloat(el.getAttribute('data-parallax')) || 0;
        var off = (r.top + r.height / 2 - vh / 2) * f;
        el.style.translate = '0 ' + off.toFixed(1) + 'px';
      });
    }

    if (horizontal) {
      var ar = areas.getBoundingClientRect();
      var total = areas.offsetHeight - vh;
      var p = total > 0 ? clamp(-ar.top / total, 0, 1) : 0;
      var dist = areasTrack.scrollWidth - window.innerWidth;
      areasTrack.style.transform = 'translate3d(' + (-p * dist).toFixed(1) + 'px,0,0)';
    }

    if (scrubWords.length && !reduce) {
      var sr = scrub.getBoundingClientRect();
      var sp = clamp((vh * 0.85 - sr.top) / (sr.height + vh * 0.35), 0, 1);
      var on = Math.round(sp * scrubWords.length);
      scrubWords.forEach(function (s, i) { s.classList.toggle('on', i < on); });
    }

    var current = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.4) current = i; });
    navLinks.forEach(function (a, i) { a.classList.toggle('is-active', i === current); });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { frame(); ticking = false; });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { layout(); frame(); });
  window.addEventListener('load', function () { layout(); frame(); });
  layout(); frame();

  /* ---------- menu mobile ---------- */
  var burger = $('.burger');
  function toggleMenu(open) {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    $('.mobile-menu').setAttribute('aria-hidden', !open);
    body.style.overflow = open ? 'hidden' : '';
  }
  if (burger) {
    burger.addEventListener('click', function () { toggleMenu(!body.classList.contains('menu-open')); });
    $$('.mobile-menu a').forEach(function (a) { a.addEventListener('click', function () { toggleMenu(false); }); });
  }

  /* ---------- perguntas frequentes ---------- */
  $$('.acc').forEach(function (acc) {
    var q = $('.acc__q', acc);
    q.addEventListener('click', function () {
      var open = !acc.classList.contains('is-open');
      $$('.acc.is-open').forEach(function (o) { o.classList.remove('is-open'); $('.acc__q', o).setAttribute('aria-expanded', 'false'); });
      acc.classList.toggle('is-open', open);
      q.setAttribute('aria-expanded', open);
    });
  });

  /* ---------- ano no rodapé ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
