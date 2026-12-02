(() => {
  'use strict';

  const body = document.body;
  const header = document.querySelector('[data-header]');
  const openButton = document.querySelector('[data-menu-open]');
  const closeButton = document.querySelector('[data-menu-close]');
  const menu = document.querySelector('[data-mobile-menu]');
  const backdrop = document.querySelector('[data-menu-backdrop]');
  let lastFocused = null;

  const isReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isOpen = () => menu?.classList.contains('is-open') ?? false;

  function setMenu(open, restoreFocus = true) {
    if (!menu || !openButton || !backdrop) return;
    if (open) {
      lastFocused = document.activeElement;
      menu.classList.add('is-open');
      menu.removeAttribute('inert');
      menu.setAttribute('aria-hidden', 'false');
      openButton.setAttribute('aria-expanded', 'true');
      backdrop.hidden = false;
      body.classList.add('menu-open');
      requestAnimationFrame(() => menu.querySelector('a')?.focus({ preventScroll: true }));
      return;
    }
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menu.setAttribute('inert', '');
    openButton.setAttribute('aria-expanded', 'false');
    body.classList.remove('menu-open');
    window.setTimeout(() => { if (!isOpen()) backdrop.hidden = true; }, 420);
    if (restoreFocus && lastFocused instanceof HTMLElement) lastFocused.focus({ preventScroll: true });
  }

  openButton?.addEventListener('click', () => setMenu(!isOpen()));
  closeButton?.addEventListener('click', () => setMenu(false));
  backdrop?.addEventListener('click', () => setMenu(false));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) setMenu(false);
    if (event.key !== 'Tab' || !isOpen() || !menu) return;
    const focusable = [...menu.querySelectorAll('a[href], button:not([disabled])')];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  menu?.querySelectorAll('a[href]').forEach((link) => link.addEventListener('click', () => setMenu(false)));

  function updateHeader() { header?.classList.toggle('is-scrolled', window.scrollY > 24); }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (event) => {
      const id = link.getAttribute('href')?.slice(1);
      const target = id ? document.getElementById(decodeURIComponent(id)) : null;
      if (!target) return;
      event.preventDefault();
      if (isOpen()) setMenu(false, false);
      target.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      history.replaceState?.(null, '', `#${id}`);
    });
  });

  const items = [...document.querySelectorAll('.story-item')];
  const screens = [...document.querySelectorAll('#story-screens img')];
  if (items.length && screens.length && 'IntersectionObserver' in window) {
    const activate = (index) => {
      items.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === index));
      screens.forEach((screen, screenIndex) => screen.classList.toggle('is-active', screenIndex === index));
    };
    const storyObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) activate(items.indexOf(entry.target)); });
    }, { rootMargin: '-40% 0px -48% 0px', threshold: 0 });
    items.forEach((item) => storyObserver.observe(item));
  }
})();
