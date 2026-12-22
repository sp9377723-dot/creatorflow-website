/* =========================================================
   CreatorFlow — landing page behaviour (vanilla JavaScript)
   ========================================================= */
(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Toast ---------- */
  var toastStack = $('#toastStack');
  function toast(message, type) {
    if (!toastStack) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' toast-error' : type === 'info' ? ' toast-info' : '');
    el.setAttribute('role', 'status');
    el.textContent = message;
    toastStack.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () { el.remove(); }, 220);
    }, 3800);
  }

  /* ---------- Gumroad purchase buttons ---------- */
  var COMING_SOON_MESSAGE = 'CreatorFlow is coming soon. The store is not open yet. Please check back shortly.';
  function openGumroad() {
    var url = typeof getGumroadUrl === 'function' ? getGumroadUrl() : '';
    if (!url) {
      toast(COMING_SOON_MESSAGE, 'info');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  $$('[data-gumroad]').forEach(function (btn) {
    btn.addEventListener('click', openGumroad);
  });

  /* ---------- Footer support email (shown only when configured in config.js) ---------- */
  (function () {
    var col = $('#supportCol');
    var link = $('#supportLink');
    var grid = $('#footerGrid');
    if (!col || !link || !grid) return;
    var email = typeof getSupportEmail === 'function' ? getSupportEmail() : '';
    if (!email) return;
    link.href = 'mailto:' + email;
    link.textContent = email;
    col.hidden = false;
    grid.classList.add('has-support');
  })();

  /* ---------- Header state on scroll ---------- */
  var header = $('#siteHeader');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var navToggle = $('#navToggle');
  var mobileMenu = $('#mobileMenu');
  function setMenu(open) {
    if (!navToggle || !mobileMenu) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.hidden = !open;
    header.classList.toggle('menu-open', open);
  }
  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setMenu(mobileMenu.hidden);
    });
    $$('#mobileMenu a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 860) setMenu(false);
    });
  }

  /* ---------- Live dashboard preview tabs ---------- */
  var tabs = $$('.pv-tab');
  var panels = $$('.pv-panel');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-pv');
      tabs.forEach(function (t) {
        var active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      panels.forEach(function (p) {
        p.classList.toggle('is-active', p.getAttribute('data-pv-panel') === target);
      });
      startCounters();
    });
  });

  /* ---------- Count-up numbers in the preview ---------- */
  function formatCount(value, compact) {
    if (compact) {
      if (value >= 1000000) return (value / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
      if (value >= 1000) return (value / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
      return String(Math.round(value));
    }
    return Math.round(value).toLocaleString('en-US');
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var compact = el.getAttribute('data-format') === 'compact';
    if (reducedMotion) {
      el.textContent = formatCount(target, compact);
      return;
    }
    var start = performance.now();
    var duration = 1000;
    function tick(now) {
      var p = Math.min(1, (now - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatCount(target * eased, compact);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = formatCount(target, compact);
    }
    requestAnimationFrame(tick);
  }

  var counterObserver = null;
  var doneCounters = typeof WeakSet !== 'undefined' ? new WeakSet() : null;
  function startCounters() {
    var els = $$('.pv-panel.is-active [data-count]');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { if (!doneCounters.has(el)) { doneCounters.add(el); animateCount(el); } });
      return;
    }
    if (!counterObserver) {
      counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !doneCounters.has(entry.target)) {
            doneCounters.add(entry.target);
            animateCount(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.3 });
    }
    els.forEach(function (el) {
      if (!doneCounters.has(el)) counterObserver.observe(el);
    });
  }
  startCounters();

  /* ---------- Reveal on scroll ---------- */
  var revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- FAQ: keep one answer open at a time ---------- */
  var faqItems = $$('.faq-item');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  /* ---------- Footer year ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
