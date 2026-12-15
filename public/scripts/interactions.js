// Phase 4 interactions: progressive enhancement only. Every feature here
// *adds* behavior to markup that is already complete and functional without
// it — nothing is hidden, removed, or made to depend on this file running.
// See research/MANISH-PORTFOLIO-PHASE-4-DESIGN-SPEC.md.
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Scroll-progress bar -------------------------------------------------
  var progress = document.getElementById('scroll-progress');
  if (progress) {
    var updateProgress = function () {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - doc.clientHeight;
      var pct = scrollable > 0 ? (doc.scrollTop / scrollable) * 100 : 0;
      progress.style.width = pct + '%';
    };
    document.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  // --- Active-section nav indicator -----------------------------------------
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="/#"]'));
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute('href').split('#')[1];
      var el = document.getElementById(id);
      return el ? { id: id, el: el, link: link } : null;
    })
    .filter(Boolean);

  if (sections.length && 'IntersectionObserver' in window) {
    var setActive = function (id) {
      sections.forEach(function (s) {
        if (s.id === id) {
          s.link.setAttribute('aria-current', 'true');
        } else {
          s.link.removeAttribute('aria-current');
        }
      });
    };
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );
    sections.forEach(function (s) {
      navObserver.observe(s.el);
    });
  }

  // --- Reveal-on-scroll -------------------------------------------------
  // The `.reveal` class is added here, by script, never present in the
  // server-rendered HTML — so a visitor whose JS fails to load or run sees
  // every section at full opacity immediately, not a hidden one.
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var revealables = Array.prototype.slice.call(document.querySelectorAll('main .section'));
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealables.forEach(function (el) {
      el.classList.add('reveal');
      revealObserver.observe(el);
    });
  }

  // --- Copy-to-clipboard for Contact links -------------------------------
  if (navigator.clipboard) {
    document.querySelectorAll('.contact-list a[href]').forEach(function (link) {
      var li = link.closest('li');
      if (!li || li.querySelector('.copy-button')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-button is-ready';
      btn.textContent = 'Copy link';
      btn.setAttribute('aria-label', 'Copy ' + link.textContent + ' link');
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(link.href).then(function () {
          var original = btn.textContent;
          btn.textContent = 'Copied';
          setTimeout(function () {
            btn.textContent = original;
          }, 1500);
        });
      });
      li.appendChild(btn);
    });
  }
})();
