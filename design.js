/* Design upgrade layer (2026-12-17): graph-network hero motif,
   gradient accent word, scroll progress, section numbers, reveal.
   Progressive enhancement only — content works without this file. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- Gradient-italic accent word in the H1 ---- */
  var ACCENTS = {
    'hire.html': 'Lecturer',
    'tutoring.html': 'needs it',
    'teaching.html': 'Equity',
    'research.html': 'Firecracker',
    'resources.html': 'Resources',
    'games.html': 'Games',
    'paradoxes.html': 'Magic',
    'abacus.html': 'Abacus',
    'about.html': 'Jeong'
  };
  var page = location.pathname.split('/').pop();
  var isHome = (page === 'index.html' || page === '');
  /* Home: keep the name uniform white; accent "Mathematics" in the tagline instead. */
  var h1 = isHome ? document.querySelector('.hero .tagline')
                  : document.querySelector('.hero h1, .page-band h1, h1');
  var word = isHome ? 'Mathematics' : ACCENTS[page];
  if (h1 && word && h1.textContent.indexOf(word) !== -1 && !h1.querySelector('.accent-word')) {
    var walker = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      var idx = node.nodeValue.indexOf(word);
      if (idx !== -1) {
        var span = document.createElement('span');
        span.className = 'accent-word';
        span.textContent = word;
        var after = node.splitText(idx);
        after.nodeValue = after.nodeValue.slice(word.length);
        node.parentNode.insertBefore(span, after);
        break;
      }
    }
  }

  /* ---- Scroll progress bar ---- */
  var bar = document.createElement('div');
  bar.id = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---- Section numbers ----
     Some pages number their own headings ("1 · ...", "2 · ..." on
     paradoxes.html and research.html). Auto-numbering those on top printed a
     second number in front (e.g. "05  3 · Riemann's Rearrangement"). If any
     heading on the page already starts with a digit, leave the whole page to
     its own numbering (and drop any data-num already present); otherwise
     number the sections 01, 02, ... as before. */
  var heads = document.querySelectorAll('main section > h2');
  var ownsNumber = function (h) { return /^\d/.test((h.textContent || '').trim()); };
  var selfNumbered = Array.prototype.some.call(heads, ownsNumber);
  heads.forEach(function (h, i) {
    if (selfNumbered || i >= 12 || ownsNumber(h)) {
      h.removeAttribute('data-num');
      return;
    }
    h.setAttribute('data-num', String(i + 1).padStart(2, '0'));
  });

  /* ---- Scroll reveal ---- */
  if (!reduced && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll(
      'main section, .entry-card, .card, .course-card, .feature'
    );
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -4% 0px' });
    targets.forEach(function (t) {
      var r = t.getBoundingClientRect();
      /* Never hide a section taller than the viewport: a long section
         (e.g. resources #study-guides) can never reach a visibility
         threshold, so it would stay invisible. Content first. */
      if (r.top > innerHeight * 0.92 && r.height < innerHeight * 1.2) {
        t.classList.add('reveal');
        io.observe(t);
      }
    });
    /* Safety net: nothing may stay hidden if the observer never fires. */
    setTimeout(function () {
      document.querySelectorAll('.reveal:not(.in)').forEach(function (t) {
        t.classList.add('in');
      });
    }, 4000);
  }

  /* ---- Animated graph-theory network in heroes ---- */
  var heroes = document.querySelectorAll('.hero, .page-band');
  heroes.forEach(function (hero) {
    var canvas = document.createElement('canvas');
    canvas.className = 'graph-net';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, nodes = [], raf = null, running = false;

    function resize() {
      var r = hero.getBoundingClientRect();
      var dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(14, Math.min(42, Math.round(W / 34)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        /* Bias nodes toward the right half so text stays clear */
        var x = W * (0.30 + 0.70 * Math.pow(Math.random(), 0.75));
        nodes.push({
          x: x, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          r: 1.4 + Math.random() * 2.1,
          gold: Math.random() < 0.22,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var link = Math.min(150, W * 0.16);
      for (var i = 0; i < nodes.length; i++) {
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i], b = nodes[j];
          var dx = a.x - b.x, dy = a.y - b.y;
          var d = Math.hypot(dx, dy);
          if (d < link) {
            ctx.strokeStyle = 'rgba(160, 205, 225,' + (0.20 * (1 - d / link)).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      nodes.forEach(function (n) {
        var pulse = reduced ? 1 : 1 + 0.35 * Math.sin(t / 1600 + n.phase);
        ctx.fillStyle = n.gold ? 'rgba(242, 177, 52, 0.85)' : 'rgba(190, 225, 240, 0.8)';
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2); ctx.fill();
      });
    }

    function step(t) {
      nodes.forEach(function (n) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < W * 0.22 || n.x > W + 10) n.vx *= -1;
        if (n.y < -10 || n.y > H + 10) n.vy *= -1;
        n.x = Math.max(W * 0.18, Math.min(W + 10, n.x));
        n.y = Math.max(-10, Math.min(H + 10, n.y));
      });
      draw(t);
      if (running) raf = requestAnimationFrame(step);
    }

    resize();
    if (reduced) {
      draw(0);
    } else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        var visible = entries[0].isIntersecting;
        if (visible && !running) { running = true; raf = requestAnimationFrame(step); }
        if (!visible && running) { running = false; cancelAnimationFrame(raf); }
      }).observe(hero);
    } else {
      running = true; raf = requestAnimationFrame(step);
    }
    var resizeTimer;
    addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { resize(); if (reduced) draw(0); }, 200);
    });
  });
})();
