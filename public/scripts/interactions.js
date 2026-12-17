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
    // Coalesced to one update per animation frame: a bare `scroll` listener
    // fires far more often than the screen repaints (a trackpad fling can
    // dispatch dozens of events per frame), and each call here forces a
    // layout read (scrollHeight/clientHeight/scrollTop) before its style
    // write — running that on every event is what produced the scroll
    // stutter noticed on long pages. The `ticking` flag drops every event
    // that arrives before the next frame instead of queuing them up.
    var progressTicking = false;
    document.addEventListener(
      'scroll',
      function () {
        if (!progressTicking) {
          window.requestAnimationFrame(function () {
            updateProgress();
            progressTicking = false;
          });
          progressTicking = true;
        }
      },
      { passive: true }
    );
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
  // threshold: 0 (not 0.1) deliberately: `isIntersecting` only flips true
  // once the configured fraction of the TARGET is visible, and that visible
  // fraction can never exceed one viewport's worth of a taller target — a
  // single `.section` taller than ~10x the viewport (the project page
  // template, once Phase 9 lengthened it) could never reach a 0.1 ratio, so
  // `.is-visible` would never arrive and the section would stay opacity:0
  // forever. 0 only requires *any* intersection, which every section reaches
  // the moment it starts entering the viewport, regardless of its height.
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
      { threshold: 0 }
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

  // --- Pipeline diagram play/pause (Phase 7 §7) ---------------------------
  // Purely decorative: toggles one class, nothing else. Stage selection
  // itself is plain CSS (radio inputs), so this button adds a loop, it
  // doesn't gate the diagram's actual usability. Starts paused always — the
  // button itself only exists in markup when prefers-reduced-motion allows
  // it (see PipelineDiagram.astro's own CSS gate), so there's nothing extra
  // to check here.
  document.querySelectorAll('[data-pipeline-play]').forEach(function (btn) {
    var diagram = btn.closest('.pipeline-diagram');
    var labelEl = btn.querySelector('[data-play-label]');
    if (!diagram || !labelEl) return;
    btn.addEventListener('click', function () {
      var playing = diagram.classList.toggle('is-playing');
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      labelEl.textContent = playing ? '⏸ Pause data flow' : '▶ Play data flow';
    });
  });

  // --- Copy-to-clipboard for code panels (Phase 6B) -----------------------
  if (navigator.clipboard) {
    document.querySelectorAll('[data-code-panel]').forEach(function (panel) {
      var strip = panel.querySelector('.code-panel__strip');
      var codeEl = panel.querySelector('code');
      if (!strip || !codeEl || strip.querySelector('.code-panel__copy-btn')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'code-panel__copy-btn';
      btn.textContent = 'Copy';
      btn.setAttribute('aria-label', 'Copy code');
      btn.addEventListener('click', function () {
        navigator.clipboard.writeText(codeEl.textContent || '').then(function () {
          var original = btn.textContent;
          btn.textContent = 'Copied';
          setTimeout(function () {
            btn.textContent = original;
          }, 1500);
        });
      });
      strip.appendChild(btn);
    });
  }

  // --- Gallery lightbox: keyboard + focus enhancement (Phase 9) -----------
  // The lightbox itself is plain CSS (anchor links + :target) and is fully
  // usable with JS disabled — open, close, Previous/Next all work via normal
  // keyboard Tab + Enter. This only adds two conveniences on top: Left/Right
  // arrow keys and Escape, and moving focus into the panel so a screen
  // reader announces it and Escape/arrows work without a prior Tab.
  var focusLightboxFromHash = function () {
    var id = window.location.hash.slice(1);
    if (!id) return;
    var box = document.getElementById(id);
    if (box && box.hasAttribute('data-lightbox')) box.focus();
  };
  window.addEventListener('hashchange', focusLightboxFromHash);
  document.addEventListener('keydown', function (e) {
    var id = window.location.hash.slice(1);
    if (!id) return;
    var box = document.getElementById(id);
    if (!box || !box.hasAttribute('data-lightbox')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      window.location.hash = '';
      var closeLink = box.querySelector('.lightbox__close');
      if (closeLink) closeLink.focus();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var navSelector = e.key === 'ArrowRight' ? '.lightbox__nav:last-of-type' : '.lightbox__nav:first-of-type';
      var nav = box.querySelector(navSelector);
      if (nav && nav.getAttribute('href') && nav.getAttribute('aria-disabled') !== 'true') {
        e.preventDefault();
        window.location.hash = nav.getAttribute('href').slice(1);
      }
    }
  });
})();
