/* scroll-animations.js — GSAP ScrollTrigger effects for Home and Services pages */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  /* ── BACKGROUND GLOW PARALLAX (applies to all pages that load this file) ── */
  const bgGlow  = document.querySelector('.bg-glow');
  const bgGlow2 = document.querySelector('.bg-glow2');

  if (bgGlow) {
    gsap.to(bgGlow, {
      y: -70,
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.8 }
    });
  }
  if (bgGlow2) {
    gsap.to(bgGlow2, {
      y: 70,
      ease: 'none',
      scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.8 }
    });
  }

  /* ══════════════════════════════════════════════════════════
     HOME PAGE
  ══════════════════════════════════════════════════════════ */
  if (!document.querySelector('.hero')) {
    /* Not the home page — skip home-only effects below */
  } else {

    /* Proof stat countup — fires alongside IntersectionObserver reveal */
    document.querySelectorAll('.proof-num').forEach(function (el) {
      var emEl = el.querySelector('em');
      if (!emEl) return;

      var firstNode = el.firstChild;
      if (!firstNode || firstNode.nodeType !== 3) return; /* Node.TEXT_NODE */

      var target = parseInt(firstNode.textContent.trim(), 10);
      if (isNaN(target) || target === 0) return;

      var suffixHTML = emEl.outerHTML;
      var hasRun = false;

      ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        once: true,
        onEnter: function () {
          if (hasRun) return;
          hasRun = true;
          var obj = { val: 0 };
          gsap.to(obj, {
            val: target,
            duration: 1.5,
            ease: 'power2.out',
            onUpdate: function () {
              el.innerHTML = Math.round(obj.val) + suffixHTML;
            }
          });
        }
      });
    });

    /* Quote section decorative glow — scale in as section enters */
    var quoteGlow = document.querySelector('.quote-glow');
    if (quoteGlow) {
      gsap.fromTo(quoteGlow,
        { scale: 0.55, opacity: 0 },
        {
          scale: 1, opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.quote-section',
            start: 'top 80%',
            end: 'center 40%',
            scrub: 1.2
          }
        }
      );
    }

    /* CTA decorative glow pulse in */
    var ctaGlow = document.querySelector('.cta-glow');
    if (ctaGlow) {
      gsap.fromTo(ctaGlow,
        { scale: 0.6, opacity: 0 },
        {
          scale: 1, opacity: 1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: '.cta-section',
            start: 'top 85%',
            end: 'center 40%',
            scrub: 1
          }
        }
      );
    }
  }

  /* ══════════════════════════════════════════════════════════
     SERVICES PAGE
  ══════════════════════════════════════════════════════════ */
  var isServices = !!document.querySelector('#services') && !document.querySelector('.hero');
  if (isServices) {

    /* Service list rows — staggered entrance */
    var svcRows = document.querySelectorAll('.svc-list .service-row');
    if (svcRows.length) {
      gsap.fromTo(svcRows,
        { y: 44, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 0.72,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.svc-list', start: 'top 78%' }
        }
      );
    }

    /* Process steps — staggered entrance (parent .reveal removed so GSAP controls) */
    var steps = document.querySelectorAll('.process-grid .p-step');
    if (steps.length) {
      gsap.fromTo(steps,
        { y: 38, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 0.68,
          stagger: { each: 0.13, from: 'start' },
          ease: 'power3.out',
          scrollTrigger: { trigger: '.process-grid', start: 'top 82%' }
        }
      );
    }

    /* CTA strip */
    var ctaStrip = document.querySelector('.cta-strip-inner');
    if (ctaStrip) {
      gsap.fromTo(ctaStrip,
        { y: 28, opacity: 0 },
        {
          y: 0, opacity: 1,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: { trigger: '.cta-strip', start: 'top 88%' }
        }
      );
    }
  }

}());
