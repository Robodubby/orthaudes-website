(function () {
  'use strict';

  /* ── GLOBAL REDUCED-MOTION CHECK ── */
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── SAFETY NET: ensure page is always visible ── */
  setTimeout(function () {
    var pw = document.querySelector('.page-wrap');
    if (pw) { pw.style.opacity = '1'; pw.style.transform = 'none'; }
  }, 500);

  /* ── CUSTOM CURSOR ── */
  var cursor = document.getElementById('cursor');
  var ring   = document.getElementById('ring');
  var mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;

  if (cursor && ring) {
    if (reducedMotion) {
      cursor.style.display = 'none';
      ring.style.display   = 'none';
      document.body.style.cursor = '';
    } else {
      var rafId = null;
      var lastMove = 0;
      var IDLE_MS  = 150;

      function animateRing() {
        ringX += (mouseX - ringX) * 0.12;
        ringY += (mouseY - ringY) * 0.12;
        ring.style.left = ringX + 'px';
        ring.style.top  = ringY + 'px';
        if (Date.now() - lastMove > IDLE_MS &&
            Math.abs(mouseX - ringX) < 0.5 &&
            Math.abs(mouseY - ringY) < 0.5) {
          rafId = null;
          return;
        }
        rafId = requestAnimationFrame(animateRing);
      }

      document.addEventListener('mousemove', function (e) {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top  = mouseY + 'px';
        cursor.classList.add('visible');
        ring.classList.add('visible');
        lastMove = Date.now();
        if (!rafId) { rafId = requestAnimationFrame(animateRing); }
      });

      document.addEventListener('mouseleave', function () {
        cursor.classList.remove('visible');
        ring.classList.remove('visible');
      });

      /* ── CURSOR MORPHING — single delegated listeners ── */

      // Apply a named helper so both mouseover and mouseout share the same
      // reset path without duplication.
      function applyCursorDefault() {
        cursor.style.width = cursor.style.height = '8px';
        ring.style.width   = ring.style.height   = '32px';
        ring.style.borderRadius = '50%';
        ring.style.opacity = '';
        ring.classList.remove('cursor--select');
        ring.classList.remove('cursor--card');
      }

      var cursorRafPending = false;
      var cursorTarget = null;
      document.addEventListener('mouseover', function (e) {
        cursorTarget = e.target;
        if (cursorRafPending) return;
        cursorRafPending = true;
        requestAnimationFrame(function () {
          cursorRafPending = false;
          var t = cursorTarget;
          if (!t) return;

        if (t.closest('.value-card, .agent-tile, .p-step, .proof-item')) {
          // Card state — expand ring, reduce opacity
          cursor.style.width  = cursor.style.height = '8px';
          ring.style.width    = ring.style.height   = '56px';
          ring.style.borderRadius = '50%';
          ring.style.opacity  = '0.4';
          ring.classList.add('cursor--card');
          ring.classList.remove('cursor--select');
        } else if (t.matches('select') || t.closest('select')) {
          // Select/dropdown state — add indicator class (▾ rendered via CSS ::after)
          cursor.style.width = cursor.style.height = '12px';
          ring.style.width   = ring.style.height   = '44px';
          ring.style.borderRadius = '50%';
          ring.classList.add('cursor--select');
          ring.classList.remove('cursor--card');
        } else if (t.closest('a, button') && !t.closest('input, textarea, select')) {
          // Link/button state — shrink dot, grow ring
          cursor.style.width = cursor.style.height = '12px';
          ring.style.width   = ring.style.height   = '44px';
          ring.style.borderRadius = '50%';
          ring.style.opacity = '';
          ring.classList.remove('cursor--select');
          ring.classList.remove('cursor--card');
        } else if (
          t.matches('p, h1, h2, h3, h4') ||
          t.closest('input[type=text], input[type=email], textarea')
        ) {
          // Text/input state — wide flat oval ring
          cursor.style.width  = cursor.style.height = '8px';
          ring.style.width    = '48px';
          ring.style.height   = '28px';
          ring.style.borderRadius = '24px';
          ring.style.opacity  = '';
          ring.classList.remove('cursor--select');
          ring.classList.remove('cursor--card');
        } else {
          applyCursorDefault();
        }
        }); // end requestAnimationFrame
      });

      document.addEventListener('mouseout', function (e) {
        // Only reset when the pointer leaves the document entirely
        if (!e.relatedTarget || e.relatedTarget.nodeName === 'HTML') {
          applyCursorDefault();
        }
      });

      /* ── CURSOR CLICK PULSE ── */
      function spawnRipple(x, y, cls) {
        var r = document.createElement('div');
        r.className = 'cursor-ripple ' + cls;
        r.style.left = x + 'px';
        r.style.top  = y + 'px';
        document.body.appendChild(r);
        r.addEventListener('animationend', function () {
          if (r.parentNode) r.parentNode.removeChild(r);
        });
      }

      document.addEventListener('mousedown', function (e) {
        // Dot glow — safe box-shadow pulse, no transform conflict
        cursor.classList.remove('cursor--click-glow');
        void cursor.offsetWidth;
        cursor.classList.add('cursor--click-glow');
        cursor.addEventListener('animationend', function onEnd() {
          cursor.removeEventListener('animationend', onEnd);
          cursor.classList.remove('cursor--click-glow');
        });

        // Large ring immediately, smaller ring staggered via JS (no CSS delay = no flash)
        spawnRipple(e.clientX, e.clientY, 'cursor-ripple-a');
        setTimeout(function () { spawnRipple(e.clientX, e.clientY, 'cursor-ripple-b'); }, 46);
      });
    }
  }

  /* ── SCROLL REVEAL ── */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.08 });

  var revealEls = Array.prototype.slice.call(
    document.querySelectorAll('.reveal, .proof-item')
  );
  var ih    = window.innerHeight;
  var rects = revealEls.map(function (el) { return el.getBoundingClientRect(); });
  revealEls.forEach(function (el, i) {
    if (rects[i].top < ih) {
      el.style.transition = 'none';
      el.classList.add('visible');
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.style.transition = '';
        });
      });
    } else {
      io.observe(el);
    }
  });

  /* ── ACTIVE NAV LINK ── */
  var page = location.pathname.split('/').pop() || 'index.html';
  if (page === '') page = 'index.html';
  document.querySelectorAll('.nav-links a, .nav-mobile a').forEach(function (a) {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });

  /* ── PAGE TRANSITIONS (delegated — one listener for all links) ── */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 ||
        href.indexOf('http') === 0 || href.indexOf('//') === 0) return;
    e.preventDefault();
    document.body.classList.add('is-leaving');
    var dest = href;

    /* ── FEATURE 4: Sweep Line During Page Transitions ── */
    if (!reducedMotion) {
      var sweep = document.querySelector('.page-sweep');
      if (!sweep) {
        sweep = document.createElement('div');
        sweep.className = 'page-sweep';
        sweep.style.cssText = [
          'position:fixed',
          'top:0',
          'left:-100%',
          'width:100%',
          'height:100%',
          'background:linear-gradient(90deg,transparent,rgba(42,175,130,.06),transparent)',
          'z-index:8888',
          'pointer-events:none',
          'transition:left .22s cubic-bezier(.22,1,.36,1)'
        ].join(';');
        document.body.appendChild(sweep);
      }
      requestAnimationFrame(function () {
        sweep.style.left = '100%';
      });
      sweep.addEventListener('transitionend', function handler() {
        sweep.removeEventListener('transitionend', handler);
        if (sweep.parentNode) sweep.parentNode.removeChild(sweep);
      });
    }

    // 225ms — halfway between the 220ms pageLeave animation and the old
    // 230ms value; gives the animation time to complete with a small buffer.
    setTimeout(function () { location.href = dest; }, 225);
  });

  /* ── MOBILE NAV TOGGLE ── */
  var toggle    = document.getElementById('nav-toggle');
  var mobileNav = document.getElementById('nav-mobile');

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var open = toggle.classList.toggle('open');
      mobileNav.classList.toggle('open', open);
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mobileNav.setAttribute('aria-hidden', open ? 'false' : 'true');
      document.body.style.overflow = open ? 'hidden' : '';
    });

    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        toggle.classList.remove('open');
        mobileNav.classList.remove('open');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  /* ── FEATURE 1: Scroll Progress Indicator ── */
  (function () {
    var bar = document.createElement('div');
    bar.id  = 'scroll-progress';
    bar.style.cssText = [
      'position:fixed',
      'top:0',
      'left:0',
      'height:2px',
      'background:var(--signal)',
      'z-index:9999',
      'width:0%',
      'pointer-events:none'
    ].join(';');

    if (!reducedMotion) {
      bar.style.transition = 'width .1s linear';
    }

    document.body.appendChild(bar);

    function updateScrollProgress() {
      var scrollable = document.body.scrollHeight - window.innerHeight;
      var progress   = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      bar.style.width = progress + '%';
    }

    /* ── FEATURE 2: Parallax on Hero Headline ── */
    var parallaxEnabled = (function () {
      var path   = location.pathname;
      var tail   = path.split('/').pop();
      var isHome = path === '/' || path === '' || path.slice(-1) === '/' ||
                   tail === 'index.html' || tail === '';
      return isHome && !reducedMotion;
    })();

    var heroHeadline = parallaxEnabled ? document.querySelector('.hero-headline') : null;
    if (parallaxEnabled && !heroHeadline) parallaxEnabled = false;

    var parallaxTicking = false;
    var latestScrollY   = 0;

    function requestParallaxFrame() {
      if (!parallaxTicking) {
        requestAnimationFrame(updateParallax);
        parallaxTicking = true;
      }
    }

    function updateParallax() {
      var rect = heroHeadline.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        heroHeadline.style.transform = 'translateY(' + (latestScrollY * 0.18) + 'px)';
      }
      parallaxTicking = false;
    }

    /* ── CONSOLIDATED SCROLL HANDLER ── */
    window.addEventListener('scroll', function () {
      updateScrollProgress();
      if (parallaxEnabled) {
        latestScrollY = window.scrollY;
        requestParallaxFrame();
      }
    }, { passive: true });
  })();

  /* ── PAUSE HERO GEO ROTATION WHEN OFF-SCREEN ── */
  if (!reducedMotion) {
    var heroGeo = document.querySelector('.hero-geo');
    if (heroGeo) {
      var geoIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          heroGeo.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
        });
      }, { threshold: 0 });
      geoIO.observe(heroGeo);
    }
  }

  /* ── MARQUEE PAUSE ON HOVER ── */
  if (!reducedMotion) {
    var track = document.querySelector('.marquee-track');
    if (track) {
      track.addEventListener('mouseenter', function () {
        track.style.animationPlayState = 'paused';
      });
      track.addEventListener('mouseleave', function () {
        track.style.animationPlayState = 'running';
      });
    }
  }

  /* ── FAQ ACCORDION (index.html only) ── */
  (function () {
    var faqItems = document.querySelectorAll('.faq-q');
    if (!faqItems.length) return;
    faqItems.forEach(function (q) {
      var item   = q.closest('.faq-item');
      var answer = item.querySelector('.faq-a');

      q.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');

        document.querySelectorAll('.faq-item.open').forEach(function (el) {
          el.classList.remove('open');
          el.querySelector('.faq-a').style.maxHeight = null;
          el.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        });

        if (!isOpen) {
          item.classList.add('open');
          answer.style.maxHeight = answer.scrollHeight + 'px';
          q.setAttribute('aria-expanded', 'true');
        }
      });

      q.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          q.click();
        }
      });
    });
  }());

  /* ── CONTACT FORM SUBMIT (contact.html only) ── */
  (function () {
    var btn = document.getElementById('submit-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      this.textContent = 'Sent ✓';
      this.classList.add('btn--sent');
      this.disabled = true;
    });
  }());

})();
