/* Shared interactions for the four-page portfolio. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // Mobile navigation and active page.
  const menu = document.querySelector('.menu-btn');
  const nav = document.querySelector('.nav-links');
  if (menu && nav) {
    const close = () => {
      nav.classList.remove('open');
      menu.setAttribute('aria-expanded', 'false');
    };
    menu.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', String(isOpen));
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const active = a.getAttribute('href') === page;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });

  const printButton = document.getElementById('printResume');
  if (printButton) printButton.addEventListener('click', () => window.print());

  // Track scroll position. A lightweight requestAnimationFrame update
  // controls the progress bar and the sticky header's scrolled state.
  const header = document.querySelector('.site-header');
  const progress = document.getElementById('scrollProgress');
  let framePending = false;
  function updateScroll() {
    const scrolled = Math.max(0, window.scrollY || 0);
    const total = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = total ? Math.min(1, scrolled / total) : 0;
    if (progress) progress.style.transform = 'scaleX(' + ratio + ')';
    if (header) header.classList.toggle('is-scrolled', scrolled > 24);
    framePending = false;
  }
  function scheduleScroll() {
    if (!framePending) {
      framePending = true;
      window.requestAnimationFrame(updateScroll);
    }
  }
  window.addEventListener('scroll', scheduleScroll, {passive: true});
  window.addEventListener('resize', scheduleScroll);
  window.addEventListener('load', scheduleScroll);
  updateScroll();

  // Reveal each section once as it comes into the viewport.
  // Do not hide content in the absence of JS or IntersectionObserver.
  // Also respect the user's reduced-motion preference.
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.10, rootMargin: '0px 0px -28px 0px' });
    document.querySelectorAll('.reveal-on-scroll').forEach(section => observer.observe(section));
  }
  // jQuery: smooth scrolling to the top. CSS handles other internal anchors.
  if (window.jQuery && !reduceMotion) {
    jQuery(function ($) {
      $('#backToTop').on('click', function (e) {
        e.preventDefault();
        $('html, body').stop(true).animate({scrollTop: 0}, 500);
      });
    });
  }
})();
