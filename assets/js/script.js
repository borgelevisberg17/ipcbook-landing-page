(() => {
  'use strict';

  const body = document.body;
  const menuButton = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeButton = document.getElementById('mobileMenuClose');
  const overlay = document.getElementById('overlay');
  const header = document.querySelector('.header');
  let previousOverflow = '';
  let returnFocus = null;

  const isMenuOpen = () => mobileMenu?.classList.contains('active') ?? false;

  function openMenu() {
    if (!mobileMenu || !overlay || !menuButton) return;
    returnFocus = document.activeElement;
    previousOverflow = body.style.overflow;
    mobileMenu.classList.add('active');
    overlay.classList.add('active');
    mobileMenu.setAttribute('aria-hidden', 'false');
    overlay.setAttribute('aria-hidden', 'false');
    menuButton.setAttribute('aria-expanded', 'true');
    body.style.overflow = 'hidden';
    mobileMenu.querySelector('a[href]')?.focus({ preventScroll: true });
  }

  function closeMenu(restoreFocus = true) {
    if (!mobileMenu || !overlay || !menuButton) return;
    mobileMenu.classList.remove('active');
    overlay.classList.remove('active');
    mobileMenu.setAttribute('aria-hidden', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    menuButton.setAttribute('aria-expanded', 'false');
    body.style.overflow = previousOverflow;
    if (restoreFocus && returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true });
  }

  menuButton?.addEventListener('click', () => isMenuOpen() ? closeMenu() : openMenu());
  closeButton?.addEventListener('click', () => closeMenu());
  overlay?.addEventListener('click', () => closeMenu());

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isMenuOpen()) closeMenu();
    if (event.key === 'Tab' && isMenuOpen() && mobileMenu) {
      const focusable = [...mobileMenu.querySelectorAll('a[href], button:not([disabled])')];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  mobileMenu?.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => closeMenu(true));
  });

  // Header state is updated once on load and then on passive scroll.
  function updateHeader() {
    header?.classList.toggle('scrolled', window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Native scroll behavior + fixed-header offset via scroll-padding-top.
  document.querySelectorAll('a[href^="#"]:not([aria-disabled="true"])').forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.getElementById(decodeURIComponent(targetId.slice(1)));
      if (!target) return;
      event.preventDefault();
      if (isMenuOpen()) closeMenu(true);
      target.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
      });
      if (history.replaceState) history.replaceState(null, '', targetId);
    });
  });

  // Reveal key groups only; each group enters as one visual unit.
  const revealTargets = document.querySelectorAll(
    '.cta-title, .cta-subtitle, .app-buttons'
  );
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });

    revealTargets.forEach((element) => {
      element.classList.add('reveal');
      observer.observe(element);
    });
  }

  // Story: the phone screen follows the feature in the reading zone (opacity/transform only).
  const items = [...document.querySelectorAll('.story-item')];
  const screens = [...document.querySelectorAll('#storyScreens img')];
  if (items.length && 'IntersectionObserver' in window) {
    const setActive = (i) => {
      items.forEach((el, k) => el.classList.toggle('is-active', k === i));
      screens.forEach((el, k) => el.classList.toggle('is-active', k === i));
    };
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive(items.indexOf(e.target)); });
    }, { rootMargin: '-42% 0px -48% 0px' });
    items.forEach((el) => spy.observe(el));
  }
})();
