(() => {
  'use strict';
  const root = document.documentElement;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, scope = document) => scope.querySelector(s);
  const $$ = (s, scope = document) => [...scope.querySelectorAll(s)];

  // JS-dependent reveal is enabled only after this file has executed; content stays visible if JS fails.
  root.classList.add('js-ready');
  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(el => revealObserver.observe(el));
  } else {
    revealItems.forEach(el => el.classList.add('in-view'));
  }

  // Header, reading progress and active section state.
  const header = $('.header');
  const progress = $('.reading-progress span');
  const updateScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const percent = Math.min(100, (window.scrollY / maxScroll) * 100);
    if (progress) progress.style.width = `${percent}%`;
    header?.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  const navLinks = $$('.nav a');
  const sections = navLinks.map(link => $(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window) {
    const activeObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(section => activeObserver.observe(section));
  }

  // Mobile navigation.
  const menuButton = $('.menu-button');
  const nav = $('.nav');
  menuButton?.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    nav?.classList.toggle('open', open);
  });
  navLinks.forEach(link => link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('open');
  }));

  // Theme switch, no persistence required.
  const themeButton = $('.theme-button');
  themeButton?.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const light = document.body.classList.contains('light-theme');
    themeButton.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    themeButton.textContent = light ? '☼' : '◐';
  });

  // Pointer spotlight and gentle magnetic response, only on precise pointers.
  if (finePointer && !prefersReduced) {
    const aura = $('.pointer-aura');
    window.addEventListener('pointermove', event => {
      if (aura) {
        aura.style.left = `${event.clientX}px`;
        aura.style.top = `${event.clientY}px`;
      }
    }, { passive: true });
    $$('.magnetic').forEach(button => {
      button.addEventListener('pointermove', event => {
        const rect = button.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) / rect.width;
        const y = (event.clientY - rect.top - rect.height / 2) / rect.height;
        button.style.transform = `translate(${x * 4}px, ${y * 3}px)`;
      });
      button.addEventListener('pointerleave', () => { button.style.transform = ''; });
    });
  }

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  // Intro curtain has a CSS fail-safe; add this class to accelerate exit after load.
  window.addEventListener('load', () => {
    const intro = $('.intro-screen');
    if (intro) intro.classList.add('loaded');
  }, { once: true });
})();
